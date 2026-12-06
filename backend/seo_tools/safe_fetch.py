"""
HTTP client for URLs supplied by visitors.
Only public addresses on ports 80/443 can be reached, including after a redirect.
"""
import ipaddress
import socket
from urllib.parse import urljoin, urlparse

import requests
from requests.adapters import HTTPAdapter
from urllib3.connection import HTTPConnection, HTTPSConnection
from urllib3.connectionpool import HTTPConnectionPool, HTTPSConnectionPool

MAX_REDIRECTS = 5
MAX_BYTES = 51 * 1024 * 1024  # a sitemap is limited to 50 MB


class UnsafeURL(requests.exceptions.RequestException):
    pass


def is_public_ip(value):
    ip = ipaddress.ip_address(value.split('%')[0])
    ip = getattr(ip, 'ipv4_mapped', None) or ip
    return ip.is_global and not ip.is_multicast


def check_url(url):
    try:
        parsed = urlparse(url)
        host, port = parsed.hostname, parsed.port
    except ValueError:
        raise UnsafeURL('Invalid URL')
    if parsed.scheme not in ('http', 'https') or not host or port not in (None, 80, 443):
        raise UnsafeURL('Only public http/https addresses are allowed')
    try:
        infos = socket.getaddrinfo(host, None, type=socket.SOCK_STREAM)
    except (OSError, UnicodeError):
        raise UnsafeURL('Domain not found')
    if not infos or not all(is_public_ip(info[4][0]) for info in infos):
        raise UnsafeURL('Only public http/https addresses are allowed')


class _CheckedConnection:
    """Check the address really connected to, as DNS may change after check_url()."""

    def _new_conn(self):
        sock = super()._new_conn()
        if not is_public_ip(sock.getpeername()[0]):
            sock.close()
            raise UnsafeURL('Only public http/https addresses are allowed')
        return sock


class _HTTPConn(_CheckedConnection, HTTPConnection):
    pass


class _HTTPSConn(_CheckedConnection, HTTPSConnection):
    pass


class _HTTPPool(HTTPConnectionPool):
    ConnectionCls = _HTTPConn


class _HTTPSPool(HTTPSConnectionPool):
    ConnectionCls = _HTTPSConn


class _SafeAdapter(HTTPAdapter):
    def init_poolmanager(self, *args, **kwargs):
        super().init_poolmanager(*args, **kwargs)
        self.poolmanager.pool_classes_by_scheme = {'http': _HTTPPool, 'https': _HTTPSPool}


def safe_request(method, url, timeout, headers=None):
    with requests.Session() as session:
        session.trust_env = False  # no proxy: the checked address must be the real one
        session.mount('http://', _SafeAdapter())
        session.mount('https://', _SafeAdapter())
        for _ in range(MAX_REDIRECTS + 1):
            check_url(url)
            response = session.request(method, url, timeout=timeout, headers=headers,
                                       allow_redirects=False, stream=True)
            if response.is_redirect:
                url = urljoin(url, response.headers['location'])
                response.close()
                continue
            body = bytearray()
            for chunk in response.iter_content(65536):
                body += chunk
                if len(body) > MAX_BYTES:
                    response.close()
                    raise UnsafeURL('File too large')
            response._content = bytes(body)
            return response
    raise UnsafeURL('Too many redirects')

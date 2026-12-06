'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getAppUrl } from '@/lib/config';
import {
  LayoutDashboard,
  Settings,
  LogOut,
  Mail,
  User,
  Server,
  Shield,
  Sparkles,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Search
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { AppShell } from '@/components/layout/Sidebar';

interface BlacklistResult {
  name: string;
  host: string;
  type: string;
  listed: boolean;
  checked: boolean;
  error?: string;
}

interface BlacklistCheckResult {
  domain?: string;
  ip?: string;
  results: BlacklistResult[];
  stats: {
    total_checked: number;
    listed_count: number;
    clean_count: number;
  };
  recommendation: string;
  checked_at: string;
}

export default function BlacklistCheckerPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [checkType, setCheckType] = useState<'domain' | 'ip'>('domain');
  const [domain, setDomain] = useState('');
  const [ipAddress, setIpAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BlacklistCheckResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/auth/signin');
      return;
    }

    setUser(JSON.parse(userData));
  }, [router]);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/emails/check-blacklist/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(
          checkType === 'domain' ? { domain } : { ip: ipAddress }
        ),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Blacklist check failed');
      }

      if (!data.total_checked) {
        throw new Error(data.recommendation || 'Blacklist check failed');
      }

      setResult({
        ...data,
        stats: {
          total_checked: data.total_checked,
          listed_count: data.listed_count,
          clean_count: data.clean_count,
        },
        results: data.results.map((r: { blacklist: string; host: string; type: string; is_listed: boolean }) => ({
          name: r.blacklist,
          host: r.host,
          type: r.type,
          listed: r.is_listed,
          checked: true,
        })),
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    router.push('/');
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sg-teal mx-auto"></div>
          <p className="mt-4 text-sg-muted">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <AppShell user={user} onLogout={handleLogout}>
      {/* Main Content */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.025em] text-sg-ink sm:text-[36px]">Blacklist Checker</h1>
            <p className="text-sg-muted mt-1">Check if your domain or IP is listed on spam blacklists</p>
          </div>

          <Card className="mb-6 bg-sg-teal-soft border-sg-line">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 text-sg-teal mt-0.5" />
                <div className="text-sm text-sg-ink">
                  <p className="font-medium mb-1">Free Tool - No Credits Required</p>
                  <p className="text-sg-teal">Being listed on blacklists can severely impact email deliverability. We check several blacklist providers, including Spamcop and Barracuda.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="mb-6 flex space-x-4">
            <button
              onClick={() => setCheckType('domain')}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                checkType === 'domain' ? 'bg-sg-teal text-white' : 'bg-white text-sg-body border border-sg-line hover:bg-sg-soft'
              }`}
            >
              Check Domain
            </button>
            <button
              onClick={() => setCheckType('ip')}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                checkType === 'ip' ? 'bg-sg-teal text-white' : 'bg-white text-sg-body border border-sg-line hover:bg-sg-soft'
              }`}
            >
              Check IP Address
            </button>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{checkType === 'domain' ? 'Enter Domain' : 'Enter IP Address'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCheck} className="space-y-4">
                {checkType === 'domain' ? (
                  <Input
                    label="Domain"
                    type="text"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    placeholder="example.com"
                    required
                  />
                ) : (
                  <Input
                    label="IP Address"
                    type="text"
                    value={ipAddress}
                    onChange={(e) => setIpAddress(e.target.value)}
                    placeholder="192.168.1.1"
                    required
                  />
                )}

                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                    {error}
                  </div>
                )}

                <Button type="submit" isLoading={loading} className="w-full">
                  <Search className="w-4 h-4 mr-2" />
                  Check Blacklists
                </Button>
              </form>
            </CardContent>
          </Card>

          {result && (
            <>
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Check Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-sg-soft rounded-lg">
                      <p className="text-sm text-sg-muted mb-1">Checked {checkType === 'domain' ? 'Domain' : 'IP Address'}</p>
                      <p className="text-lg font-semibold text-sg-ink">{result.domain || result.ip}</p>
                    </div>

                    <div className={`p-4 rounded-lg border-2 ${
                      result.stats.listed_count === 0
                        ? 'bg-green-50 border-green-200'
                        : 'bg-red-50 border-red-200'
                    }`}>
                      <div className="flex items-center space-x-3">
                        {result.stats.listed_count === 0 ? (
                          <CheckCircle className="w-6 h-6 text-green-600" />
                        ) : (
                          <XCircle className="w-6 h-6 text-red-600" />
                        )}
                        <div>
                          <p className={`font-semibold ${
                            result.stats.listed_count === 0 ? 'text-green-900' : 'text-red-900'
                          }`}>
                            {result.stats.listed_count === 0 ? 'Clean - Not Listed' : `Listed on ${result.stats.listed_count} Blacklist(s)`}
                          </p>
                          <p className={`text-sm ${
                            result.stats.listed_count === 0 ? 'text-green-700' : 'text-red-700'
                          }`}>
                            {result.recommendation}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="p-4 bg-sg-teal-soft rounded-lg text-center">
                        <p className="text-2xl font-bold text-sg-teal">{result.stats.total_checked}</p>
                        <p className="text-sm text-sg-muted">Checked</p>
                      </div>
                      <div className="p-4 bg-red-50 rounded-lg text-center">
                        <p className="text-2xl font-bold text-red-600">{result.stats.listed_count}</p>
                        <p className="text-sm text-sg-muted">Listed</p>
                      </div>
                      <div className="p-4 bg-green-50 rounded-lg text-center">
                        <p className="text-2xl font-bold text-green-600">{result.stats.clean_count}</p>
                        <p className="text-sm text-sg-muted">Clean</p>
                      </div>
                    </div>

                    <p className="text-xs text-sg-muted">
                      Checked at: {new Date(result.checked_at).toLocaleString()}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Blacklist Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-sg-line">
                          <th className="px-4 py-3 text-left text-sm font-semibold text-sg-ink">Blacklist</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-sg-ink">Type</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-sg-ink">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.results.map((bl, index) => (
                          <tr key={index} className="border-b border-sg-line hover:bg-sg-soft">
                            <td className="px-4 py-3 text-sm font-medium text-sg-ink">{bl.name}</td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 capitalize">
                                {bl.type}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              {bl.checked ? (
                                bl.listed ? (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                    <XCircle className="w-3 h-3 mr-1" />
                                    Listed
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    Clean
                                  </span>
                                )
                              ) : (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-sg-muted">
                                  Error
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {result.stats.listed_count > 0 && (
                    <div className="mt-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
                      <p className="text-sm font-medium text-orange-900 mb-2">
                        What to do if you&apos;re listed:
                      </p>
                      <ul className="space-y-1 text-sm text-orange-800">
                        <li>• Review your email sending practices</li>
                        <li>• Check for compromised accounts or systems</li>
                        <li>• Request delisting from each blacklist provider</li>
                        <li>• Implement proper email authentication (SPF, DKIM, DMARC)</li>
                        <li>• Monitor your sender reputation regularly</li>
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>
    </AppShell>
  );
}

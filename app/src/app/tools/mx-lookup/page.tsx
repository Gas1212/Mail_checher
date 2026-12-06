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
  CheckCircle2,
  XCircle,
  AlertCircle,
  Search,
  Shield,
  Sparkles,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { AppShell } from '@/components/layout/Sidebar';

interface MXRecord {
  priority: number;
  host: string;
  exchange: string;
}

interface MXLookupResult {
  domain: string;
  mx_records: MXRecord[];
  has_mx: boolean;
  mx_count: number;
  a_records?: string[];
  checked_at: string;
  error?: string;
}

export default function MXLookupPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [domain, setDomain] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MXLookupResult | null>(null);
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

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/emails/mx-lookup/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ domain }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'MX lookup failed');
      }

      setResult(data);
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
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.025em] text-sg-ink sm:text-[36px]">MX Record Lookup</h1>
            <p className="text-sg-muted mt-1">Check mail exchange records for any domain</p>
          </div>

          {/* Info Card */}
          <Card className="mb-6 bg-sg-teal-soft border-sg-line">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-sg-teal mt-0.5" />
                <div className="text-sm text-sg-ink">
                  <p className="font-medium mb-1">Free Tool - No Credits Required</p>
                  <p className="text-sg-teal">MX records determine where emails for a domain should be delivered. Lower priority numbers indicate higher priority servers.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lookup Form */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Enter Domain Name</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLookup} className="space-y-4">
                <Input
                  label="Domain"
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="example.com"
                  required
                />

                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                    {error}
                  </div>
                )}

                <Button type="submit" isLoading={loading} className="w-full">
                  <Search className="w-4 h-4 mr-2" />
                  Lookup MX Records
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Results */}
          {result && (
            <>
              {/* Summary Card */}
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Lookup Results</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Domain */}
                  <div className="p-4 bg-sg-soft rounded-lg">
                    <p className="text-sm text-sg-muted mb-1">Domain</p>
                    <p className="text-lg font-semibold text-sg-ink">{result.domain}</p>
                  </div>

                  {/* Status */}
                  <div className={`p-4 rounded-lg border-2 ${
                    result.has_mx
                      ? 'bg-green-50 border-green-200'
                      : 'bg-red-50 border-red-200'
                  }`}>
                    <div className="flex items-center space-x-3">
                      {result.has_mx ? (
                        <CheckCircle2 className="w-6 h-6 text-green-600" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-600" />
                      )}
                      <div>
                        <p className={`font-semibold ${
                          result.has_mx ? 'text-green-900' : 'text-red-900'
                        }`}>
                          {result.has_mx ? `${result.mx_count} MX Record(s) Found` : 'No MX Records Found'}
                        </p>
                        <p className={`text-sm ${
                          result.has_mx ? 'text-green-700' : 'text-red-700'
                        }`}>
                          {result.has_mx
                            ? 'This domain is configured to receive emails'
                            : 'This domain cannot receive emails'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Checked At */}
                  <div className="text-xs text-sg-muted">
                    Checked at: {new Date(result.checked_at).toLocaleString()}
                  </div>
                </CardContent>
              </Card>

              {/* MX Records Table */}
              {result.mx_records && result.mx_records.length > 0 && (
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle>MX Records Details</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-sg-line">
                            <th className="px-4 py-3 text-left text-sm font-semibold text-sg-ink">Priority</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-sg-ink">Mail Server</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.mx_records.map((record, index) => (
                            <tr key={index} className="border-b border-sg-line hover:bg-sg-soft">
                              <td className="px-4 py-3">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-sg-teal-soft text-sg-ink">
                                  {record.priority}
                                </span>
                              </td>
                              <td className="px-4 py-3 font-mono text-sm text-sg-ink">
                                {record.host}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="mt-4 p-4 bg-sg-soft rounded-lg">
                      <p className="text-xs text-sg-muted">
                        <strong>Note:</strong> Lower priority numbers indicate higher priority.
                        Email servers will attempt delivery to the lowest priority number first.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* A Records */}
              {result.a_records && result.a_records.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>A Records (IP Addresses)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {result.a_records.map((ip, index) => (
                        <div key={index} className="p-3 bg-sg-soft rounded-lg font-mono text-sm">
                          {ip}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </main>
    </AppShell>
  );
}

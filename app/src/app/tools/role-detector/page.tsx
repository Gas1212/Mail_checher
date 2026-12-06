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
  Shield,
  Search,
  Sparkles,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { AppShell } from '@/components/layout/Sidebar';

interface RoleDetectionResult {
  email: string;
  is_role_account: boolean;
  confidence: number;
  detected_role: string | null;
  type: string;
  error?: string;
}

interface BulkRoleDetectionResult {
  results: RoleDetectionResult[];
  stats: {
    total: number;
    role_accounts: number;
    personal_accounts: number;
  };
}

export default function RoleDetectorPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [emails, setEmails] = useState('');
  const [mode, setMode] = useState<'single' | 'bulk'>('single');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RoleDetectionResult | null>(null);
  const [bulkResult, setBulkResult] = useState<BulkRoleDetectionResult | null>(null);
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

  const handleDetect = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    setBulkResult(null);

    try {
      const body = mode === 'single'
        ? { email }
        : { emails: emails.split('\n').filter(e => e.trim()) };

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/emails/detect-role-account/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Detection failed');
      }

      if (mode === 'single') {
        setResult(data);
      } else {
        setBulkResult(data);
      }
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
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.025em] text-sg-ink sm:text-[36px]">Role Account Detector</h1>
            <p className="text-sg-muted mt-1">Identify generic role-based email addresses</p>
          </div>

          <Card className="mb-6 bg-sg-teal-soft border-sg-line">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-sg-teal mt-0.5" />
                <div className="text-sm text-sg-ink">
                  <p className="font-medium mb-1">Free Tool - No Credits Required</p>
                  <p className="text-sg-teal">Role accounts (info@, support@, admin@) are generic emails typically managed by teams, not individuals. Filter these out to improve your marketing targeting.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Mode Selector */}
          <div className="mb-6 flex space-x-4">
            <button
              onClick={() => setMode('single')}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                mode === 'single' ? 'bg-sg-teal text-white' : 'bg-white text-sg-body border border-sg-line hover:bg-sg-soft'
              }`}
            >
              Single Email
            </button>
            <button
              onClick={() => setMode('bulk')}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                mode === 'bulk' ? 'bg-sg-teal text-white' : 'bg-white text-sg-body border border-sg-line hover:bg-sg-soft'
              }`}
            >
              Bulk Detection
            </button>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{mode === 'single' ? 'Enter Email Address' : 'Enter Email Addresses'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleDetect} className="space-y-4">
                {mode === 'single' ? (
                  <Input
                    label="Email Address"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="info@example.com"
                    required
                  />
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-sg-body mb-2">
                      Email Addresses (one per line)
                    </label>
                    <textarea
                      value={emails}
                      onChange={(e) => setEmails(e.target.value)}
                      placeholder="info@example.com&#10;support@example.com&#10;john@example.com"
                      rows={8}
                      className="w-full px-4 py-2.5 border border-sg-line rounded-lg focus:ring-2 focus:ring-sg-teal focus:border-transparent"
                      required
                    />
                  </div>
                )}

                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                    {error}
                  </div>
                )}

                <Button type="submit" isLoading={loading} className="w-full">
                  <Search className="w-4 h-4 mr-2" />
                  Detect Role Accounts
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Single Result */}
          {result && (
            <Card>
              <CardHeader>
                <CardTitle>Detection Result</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-sg-soft rounded-lg">
                  <p className="text-sm text-sg-muted mb-1">Email Address</p>
                  <p className="text-lg font-semibold text-sg-ink">{result.email}</p>
                </div>

                <div className={`p-4 rounded-lg border-2 ${
                  result.is_role_account ? 'bg-orange-50 border-orange-200' : 'bg-green-50 border-green-200'
                }`}>
                  <div className="flex items-center space-x-3">
                    {result.is_role_account ? (
                      <AlertCircle className="w-6 h-6 text-orange-600" />
                    ) : (
                      <CheckCircle2 className="w-6 h-6 text-green-600" />
                    )}
                    <div>
                      <p className={`font-semibold ${
                        result.is_role_account ? 'text-orange-900' : 'text-green-900'
                      }`}>
                        {result.is_role_account ? 'Role Account Detected' : 'Personal Account'}
                      </p>
                      <p className={`text-sm ${
                        result.is_role_account ? 'text-orange-700' : 'text-green-700'
                      }`}>
                        {result.is_role_account
                          ? `Generic role: ${result.detected_role} (${result.confidence}% confidence)`
                          : 'This appears to be a personal email address'}
                      </p>
                    </div>
                  </div>
                </div>

                {result.is_role_account && (
                  <div className="p-4 bg-sg-soft rounded-lg">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-sg-muted">Detected Role</p>
                        <p className="font-medium text-sg-ink">{result.detected_role}</p>
                      </div>
                      <div>
                        <p className="text-sm text-sg-muted">Type</p>
                        <p className="font-medium text-sg-ink capitalize">{result.type.replace('_', ' ')}</p>
                      </div>
                      <div>
                        <p className="text-sm text-sg-muted">Confidence</p>
                        <p className="font-medium text-sg-ink">{result.confidence}%</p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Bulk Results */}
          {bulkResult && (
            <>
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Detection Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-sg-soft rounded-lg text-center">
                      <p className="text-2xl font-bold text-sg-ink">{bulkResult.stats.total}</p>
                      <p className="text-sm text-sg-muted">Total Emails</p>
                    </div>
                    <div className="p-4 bg-orange-50 rounded-lg text-center">
                      <p className="text-2xl font-bold text-orange-600">{bulkResult.stats.role_accounts}</p>
                      <p className="text-sm text-sg-muted">Role Accounts</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg text-center">
                      <p className="text-2xl font-bold text-green-600">{bulkResult.stats.personal_accounts}</p>
                      <p className="text-sm text-sg-muted">Personal Accounts</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Detailed Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-sg-line">
                          <th className="px-4 py-3 text-left text-sm font-semibold text-sg-ink">Email</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-sg-ink">Type</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-sg-ink">Role</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-sg-ink">Confidence</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bulkResult.results.map((r, index) => (
                          <tr key={index} className="border-b border-sg-line hover:bg-sg-soft">
                            <td className="px-4 py-3 text-sm font-mono">{r.email}</td>
                            <td className="px-4 py-3">
                              {r.is_role_account ? (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                  Role Account
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  Personal
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-sm">{r.detected_role || '-'}</td>
                            <td className="px-4 py-3 text-sm">{r.confidence > 0 ? `${r.confidence}%` : '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>
    </AppShell>
  );
}

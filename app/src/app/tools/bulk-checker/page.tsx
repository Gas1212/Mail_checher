'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getAppUrl } from '@/lib/config';
import {
  Upload,
  FileText,
  Download,
  CheckCircle,
  XCircle,
  CreditCard,
  ArrowLeft,
  AlertCircle,
  Trash2,
  LayoutDashboard,
  Settings,
  LogOut,
  Mail,
  User,
  Server,
  Shield,
  Sparkles,
  AlertTriangle,
  Search
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { AppShell } from '@/components/layout/Sidebar';

interface ValidationResult {
  email: string;
  is_valid: boolean;
  is_valid_syntax: boolean;
  is_valid_dns: boolean;
  is_valid_smtp: boolean;
  is_disposable: boolean;
  domain: string;
  error?: string;
}

export default function BulkCheckerPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [user, setUser] = useState<any>(null);
  const [credits, setCredits] = useState<number>(0);
  const [emails, setEmails] = useState<string>('');
  const [file, setFile] = useState<File | null>(null);
  const [results, setResults] = useState<ValidationResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadMethod, setUploadMethod] = useState<'file' | 'paste'>('file');

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/auth/signin');
      return;
    }

    setUser(JSON.parse(userData));
    fetchUserProfile(token);
  }, [router]);

  const fetchUserProfile = async (token: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/me/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch profile');

      const data = await response.json();
      setCredits(data.profile?.credits_remaining || 0);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const allowedTypes = ['text/plain', 'text/csv', 'application/vnd.ms-excel'];
    if (!allowedTypes.includes(selectedFile.type) && !selectedFile.name.endsWith('.txt') && !selectedFile.name.endsWith('.csv')) {
      setError('Please upload a .txt or .csv file');
      return;
    }

    setFile(selectedFile);
    setError('');

    // Read file content
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setEmails(content);
    };
    reader.readAsText(selectedFile);
  };

  const handleBulkValidation = async () => {
    setError('');
    setResults([]);

    // Parse emails
    const emailList = emails
      .split(/[\n,;]/)
      .map(e => e.trim())
      .filter(e => e.length > 0);

    if (emailList.length === 0) {
      setError('Please provide at least one email address');
      return;
    }

    // Limit to 330 emails
    if (emailList.length > 330) {
      setError('Maximum 330 emails allowed per verification. Please reduce the number of emails.');
      return;
    }

    // Check if user has enough credits (10 credits per bulk verification)
    const requiredCredits = 10;
    if (credits < requiredCredits) {
      setError(`Not enough credits. Bulk verification requires ${requiredCredits} credits but you only have ${credits} remaining.`);
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('access_token');
      const validationResults: ValidationResult[] = [];

      // Validate each email (without saving to database)
      for (const email of emailList) {
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/emails/bulk-validate/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ email }),
          });

          const data = await response.json();

          if (response.ok) {
            validationResults.push({
              email,
              is_valid: data.is_valid,
              is_valid_syntax: data.is_valid_syntax,
              is_valid_dns: data.is_valid_dns,
              is_valid_smtp: data.is_valid_smtp,
              is_disposable: data.is_disposable,
              domain: data.domain,
            });
          } else {
            validationResults.push({
              email,
              is_valid: false,
              is_valid_syntax: false,
              is_valid_dns: false,
              is_valid_smtp: false,
              is_disposable: false,
              domain: '',
              error: data.error || 'Validation failed',
            });
          }
        } catch (err) {
          validationResults.push({
            email,
            is_valid: false,
            is_valid_syntax: false,
            is_valid_dns: false,
            is_valid_smtp: false,
            is_disposable: false,
            domain: '',
            error: 'Network error',
          });
        }
      }

      setResults(validationResults);

      // Refresh credits
      await fetchUserProfile(token!);
    } catch (err: any) {
      setError(err.message || 'Bulk validation failed');
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    if (results.length === 0) return;

    const csvContent = [
      ['Email', 'Valid', 'Syntax', 'DNS', 'SMTP', 'Disposable', 'Domain', 'Error'].join(','),
      ...results.map(r => [
        r.email,
        r.is_valid ? 'Yes' : 'No',
        r.is_valid_syntax ? 'Yes' : 'No',
        r.is_valid_dns ? 'Yes' : 'No',
        r.is_valid_smtp ? 'Yes' : 'No',
        r.is_disposable ? 'Yes' : 'No',
        r.domain,
        r.error || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bulk-validation-${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const clearAll = () => {
    setEmails('');
    setFile(null);
    setResults([]);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validCount = results.filter(r => r.is_valid).length;
  const invalidCount = results.length - validCount;

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    router.push('/');
  };

  return (
    <AppShell user={user} onLogout={handleLogout}>
      {/* Main Content */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.025em] text-sg-ink sm:text-[36px]">Bulk Email Checker</h1>
                <p className="text-sg-muted mt-1">
                  Upload CSV/TXT file or paste emails to validate in bulk
                </p>
              </div>
              <div className="bg-white rounded-lg border border-sg-line px-6 py-3">
                <div className="flex items-center space-x-2">
                  <CreditCard className="w-5 h-5 text-sg-teal" />
                  <div>
                    <p className="text-xs text-sg-muted">Available Credits</p>
                    <p className="text-2xl font-bold text-sg-ink">{credits}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Info Banner */}
          <div className="mb-6 p-4 bg-sg-teal-soft border border-sg-line rounded-lg flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-sg-teal mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm text-sg-ink">
                <strong>Note:</strong> Each bulk verification costs <strong>10 credits</strong> and allows you to validate up to <strong>330 emails</strong> at once.
              </p>
            </div>
          </div>

        {/* Upload Method Selector */}
        <div className="mb-6">
          <div className="flex space-x-4">
            <button
              onClick={() => setUploadMethod('file')}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                uploadMethod === 'file'
                  ? 'bg-sg-teal text-white'
                  : 'bg-white text-sg-body border border-sg-line hover:bg-sg-soft'
              }`}
            >
              <Upload className="w-5 h-5 inline-block mr-2" />
              Upload File
            </button>
            <button
              onClick={() => setUploadMethod('paste')}
              className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                uploadMethod === 'paste'
                  ? 'bg-sg-teal text-white'
                  : 'bg-white text-sg-body border border-sg-line hover:bg-sg-soft'
              }`}
            >
              <FileText className="w-5 h-5 inline-block mr-2" />
              Paste Emails
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Upload Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>
              {uploadMethod === 'file' ? 'Upload Email List' : 'Paste Email Addresses'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {uploadMethod === 'file' ? (
              <div>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-sg-line rounded-lg p-12 text-center hover:border-sg-teal hover:bg-sg-teal-soft transition-all cursor-pointer"
                >
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-sg-body font-medium mb-2">
                    {file ? file.name : 'Click to upload or drag and drop'}
                  </p>
                  <p className="text-sm text-sg-muted">
                    CSV or TXT file (one email per line)
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            ) : (
              <div>
                <textarea
                  value={emails}
                  onChange={(e) => setEmails(e.target.value)}
                  placeholder="Enter email addresses (one per line or comma-separated)&#10;&#10;Example:&#10;user1@example.com&#10;user2@example.com&#10;user3@example.com"
                  className="w-full h-64 px-4 py-3 border border-sg-line rounded-lg focus:ring-2 focus:ring-sg-teal focus:border-transparent resize-none font-mono text-sm"
                />
                <p className="text-sm text-sg-muted mt-2">
                  {emails.split(/[\n,;]/).filter(e => e.trim().length > 0).length} email(s) detected
                </p>
              </div>
            )}

            <div className="flex space-x-3 mt-6">
              <Button
                onClick={handleBulkValidation}
                isLoading={loading}
                disabled={!emails.trim() || loading}
                className="flex-1"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Validate Emails
              </Button>
              <Button
                onClick={clearAll}
                variant="outline"
                disabled={loading}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results Section */}
        {results.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Validation Results</CardTitle>
                <Button onClick={downloadCSV} variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {/* Summary */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-sg-soft rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-sg-ink">{results.length}</p>
                  <p className="text-sm text-sg-muted">Total Checked</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-green-600">{validCount}</p>
                  <p className="text-sm text-sg-muted">Valid Emails</p>
                </div>
                <div className="bg-red-50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-red-600">{invalidCount}</p>
                  <p className="text-sm text-sg-muted">Invalid Emails</p>
                </div>
              </div>

              {/* Results Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-sg-line">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-sg-body">Email</th>
                      <th className="text-center py-3 px-4 text-sm font-semibold text-sg-body">Status</th>
                      <th className="text-center py-3 px-4 text-sm font-semibold text-sg-body">Syntax</th>
                      <th className="text-center py-3 px-4 text-sm font-semibold text-sg-body">DNS</th>
                      <th className="text-center py-3 px-4 text-sm font-semibold text-sg-body">SMTP</th>
                      <th className="text-center py-3 px-4 text-sm font-semibold text-sg-body">Disposable</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((result, index) => (
                      <tr key={index} className="border-b border-sg-line hover:bg-sg-soft">
                        <td className="py-3 px-4 text-sm font-mono">{result.email}</td>
                        <td className="py-3 px-4 text-center">
                          {result.is_valid ? (
                            <CheckCircle className="w-5 h-5 text-green-600 inline-block" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-600 inline-block" />
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {result.is_valid_syntax ? '✓' : '✗'}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {result.is_valid_dns ? '✓' : '✗'}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {result.is_valid_smtp ? '✓' : '✗'}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {result.is_disposable ? (
                            <span className="text-red-600">Yes</span>
                          ) : (
                            <span className="text-green-600">No</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Info Card */}
        {results.length === 0 && (
          <Card>
            <CardHeader>
              <CardTitle>How it works</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-sg-teal-soft rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-sg-teal font-semibold">1</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-sg-ink">Upload or Paste</h3>
                    <p className="text-sm text-sg-muted">
                      Upload a CSV/TXT file or paste email addresses directly
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-sg-teal-soft rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-sg-teal font-semibold">2</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-sg-ink">Validate</h3>
                    <p className="text-sm text-sg-muted">
                      Each email is validated for syntax, DNS, SMTP, and disposable detection
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-sg-teal-soft rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-sg-teal font-semibold">3</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-sg-ink">Export Results</h3>
                    <p className="text-sm text-sg-muted">
                      Download your results as a CSV file for further processing
                    </p>
                  </div>
                </div>
                <div className="mt-6 p-4 bg-sg-teal-soft rounded-lg border border-sg-line">
                  <div className="space-y-2">
                    <p className="text-sm text-sg-ink">
                      <strong>💡 Pricing:</strong> Each bulk verification costs 10 credits (up to 330 emails per verification).
                    </p>
                    <p className="text-sm text-sg-ink">
                      New users get 100 free credits to start!
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  </AppShell>
);
}

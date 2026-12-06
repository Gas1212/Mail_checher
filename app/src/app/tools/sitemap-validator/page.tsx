'use client';

import { useState } from 'react';
import Link from 'next/link';
import { getAppUrl } from '@/lib/config';
import {
  LayoutDashboard,
  Settings,
  LogOut,
  Mail,
  Server,
  Shield,
  Sparkles,
  AlertTriangle,
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle,
  Globe,
  Search
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { AppShell } from '@/components/layout/Sidebar';

interface URLInfo {
  loc: string;
  lastmod?: string;
  changefreq?: string;
  priority?: number;
}

interface ValidationResult {
  is_valid: boolean;
  score: number;
  errors: string[];
  warnings: string[];
  url_count: number;
  urls: URLInfo[];
  total_size_kb: number;
  total_size_mb: number;
  response_time: number;
  metadata_coverage: {
    lastmod: number;
    priority: number;
    changefreq: number;
  };
  validated_at: string;
  recommendations: string[];
}

export default function SitemapValidator() {
  const [inputType, setInputType] = useState<'url' | 'content'>('url');
  const [sitemapUrl, setSitemapUrl] = useState('');
  const [sitemapContent, setSitemapContent] = useState('');
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleValidate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const body = inputType === 'url'
        ? { sitemap_url: sitemapUrl }
        : { sitemap_content: sitemapContent };

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/seo/validate-sitemap/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to validate sitemap');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred while validating sitemap');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      {/* Main Content */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.025em] text-sg-ink sm:text-[36px] mb-2">Sitemap Validator</h1>
            <p className="text-sg-muted">Validate your XML sitemap for errors and best practices</p>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Validate Sitemap</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleValidate} className="space-y-6">
                <div>
                  <div className="flex gap-4 mb-4">
                    <button
                      type="button"
                      onClick={() => setInputType('url')}
                      className={`px-4 py-2 rounded-lg font-medium ${
                        inputType === 'url'
                          ? 'bg-sg-teal text-white'
                          : 'bg-gray-100 text-sg-body hover:bg-gray-200'
                      }`}
                    >
                      <Globe className="w-4 h-4 inline mr-2" />
                      Sitemap URL
                    </button>
                    <button
                      type="button"
                      onClick={() => setInputType('content')}
                      className={`px-4 py-2 rounded-lg font-medium ${
                        inputType === 'content'
                          ? 'bg-sg-teal text-white'
                          : 'bg-gray-100 text-sg-body hover:bg-gray-200'
                      }`}
                    >
                      <FileText className="w-4 h-4 inline mr-2" />
                      XML Content
                    </button>
                  </div>

                  {inputType === 'url' ? (
                    <div>
                      <label className="block text-sm font-medium text-sg-body mb-2">
                        Sitemap URL
                      </label>
                      <Input
                        type="url"
                        value={sitemapUrl}
                        onChange={(e) => setSitemapUrl(e.target.value)}
                        placeholder="https://example.com/sitemap.xml"
                        required
                        className="w-full"
                      />
                      <p className="mt-2 text-xs text-sg-muted">
                        Enter the full URL to your sitemap.xml file
                      </p>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-sm font-medium text-sg-body mb-2">
                        Sitemap XML Content
                      </label>
                      <textarea
                        value={sitemapContent}
                        onChange={(e) => setSitemapContent(e.target.value)}
                        placeholder="<?xml version=&quot;1.0&quot; encoding=&quot;UTF-8&quot;?>&#10;<urlset xmlns=&quot;http://www.sitemaps.org/schemas/sitemap/0.9&quot;>&#10;  <url>&#10;    <loc>https://example.com/</loc>&#10;  </url>&#10;</urlset>"
                        required
                        rows={10}
                        className="w-full px-3 py-2 border border-sg-line rounded-lg focus:ring-2 focus:ring-sg-teal focus:border-transparent font-mono text-sm"
                      />
                      <p className="mt-2 text-xs text-sg-muted">
                        Paste your sitemap XML content here
                      </p>
                    </div>
                  )}
                </div>

                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}

                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? 'Validating...' : 'Validate Sitemap'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {result && (
            <>
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center">
                      {result.is_valid ? (
                        <>
                          <CheckCircle className="w-6 h-6 text-green-600 mr-2" />
                          <span className="text-green-900">Valid</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-6 h-6 text-red-600 mr-2" />
                          <span className="text-red-900">Invalid</span>
                        </>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-sg-teal">{result.score}/100</div>
                      <div className="text-xs text-sg-muted">Score</div>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {/* Overview Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                    <div className="text-center p-4 bg-sg-soft rounded-lg">
                      <p className="text-2xl font-bold text-sg-ink">{result.url_count.toLocaleString()}</p>
                      <p className="text-xs text-sg-muted">URLs</p>
                    </div>
                    <div className="text-center p-4 bg-sg-soft rounded-lg">
                      <p className="text-2xl font-bold text-sg-ink">{result.total_size_kb.toLocaleString()}</p>
                      <p className="text-xs text-sg-muted">File Size (KB)</p>
                    </div>
                    <div className="text-center p-4 bg-sg-soft rounded-lg">
                      <p className="text-2xl font-bold text-sg-ink">{result.response_time}</p>
                      <p className="text-xs text-sg-muted">Response Time (ms)</p>
                    </div>
                    <div className="text-center p-4 bg-red-50 rounded-lg">
                      <p className="text-2xl font-bold text-red-600">{result.errors.length}</p>
                      <p className="text-xs text-red-600">Critical Errors</p>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <p className="text-2xl font-bold text-orange-600">{result.warnings.length}</p>
                      <p className="text-xs text-orange-600">Warnings</p>
                    </div>
                  </div>

                  {/* Metadata Coverage */}
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold text-sg-body mb-3">Metadata Coverage</h3>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-sg-muted">Last Modified</span>
                          <span className="font-medium text-sg-ink">{result.metadata_coverage.lastmod}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-sg-teal h-2 rounded-full"
                            style={{ width: `${result.metadata_coverage.lastmod}%` }}
                          ></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-sg-muted">Priority</span>
                          <span className="font-medium text-sg-ink">{result.metadata_coverage.priority}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-green-600 h-2 rounded-full"
                            style={{ width: `${result.metadata_coverage.priority}%` }}
                          ></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-sg-muted">Change Frequency</span>
                          <span className="font-medium text-sg-ink">{result.metadata_coverage.changefreq}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-sg-teal h-2 rounded-full"
                            style={{ width: `${result.metadata_coverage.changefreq}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 text-xs text-sg-muted">
                    Validated: {new Date(result.validated_at).toLocaleString()}
                  </div>
                </CardContent>
              </Card>

              {result.errors.length > 0 && (
                <Card className="mb-6 border-red-200 bg-red-50">
                  <CardHeader>
                    <CardTitle className="flex items-center text-red-900">
                      <XCircle className="w-5 h-5 mr-2" />
                      Errors ({result.errors.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {result.errors.map((err, index) => (
                        <li key={index} className="text-sm text-red-800 flex items-start">
                          <span className="mr-2">•</span>
                          <span>{err}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {result.warnings.length > 0 && (
                <Card className="mb-6 border-orange-200 bg-orange-50">
                  <CardHeader>
                    <CardTitle className="flex items-center text-orange-900">
                      <AlertCircle className="w-5 h-5 mr-2" />
                      Warnings ({result.warnings.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {result.warnings.map((warning, index) => (
                        <li key={index} className="text-sm text-orange-800 flex items-start">
                          <span className="mr-2">•</span>
                          <span>{warning}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {result.urls.length > 0 && (
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle>URL Preview (first 100)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-sg-soft">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-sg-muted uppercase">
                              URL
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-sg-muted uppercase">
                              Priority
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-sg-muted uppercase">
                              Change Freq
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-sg-muted uppercase">
                              Last Modified
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {result.urls.map((url, index) => (
                            <tr key={index}>
                              <td className="px-6 py-4 text-sm text-sg-ink max-w-md truncate">
                                {url.loc}
                              </td>
                              <td className="px-6 py-4 text-sm text-sg-muted">
                                {url.priority || '-'}
                              </td>
                              <td className="px-6 py-4 text-sm text-sg-muted">
                                {url.changefreq || '-'}
                              </td>
                              <td className="px-6 py-4 text-sm text-sg-muted">
                                {url.lastmod || '-'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle>Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {result.recommendations.map((rec, index) => (
                      <li key={index} className="text-sm text-sg-muted flex items-start">
                        <span className="mr-2">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>
    </AppShell>
  );
}

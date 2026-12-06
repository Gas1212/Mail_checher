'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Settings,
  LogOut,
  Mail,
  TrendingUp,
  CreditCard,
  User,
  Server,
  Shield,
  Sparkles,
  AlertTriangle,
  FileText,
  CheckCircle,
  Search,
  Menu,
  X
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import PlanCard from '@/components/billing/PlanCard';
import { AppShell } from '@/components/layout/Sidebar';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('access_token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/auth/signin');
      return;
    }

    setUser(JSON.parse(userData));

    // Fetch user profile
    fetchUserProfile(token);
  }, [router]);

  const fetchUserProfile = async (token: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/me/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch profile');
      }

      const data = await response.json();
      setProfile(data.profile);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Stable, so the plan card can poll after a payment without re-running its effect
  const refreshProfile = useCallback(() => {
    const token = localStorage.getItem('access_token');
    if (token) fetchUserProfile(token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    router.push('/');
  };

  if (loading) {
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
    <AppShell user={user} profile={profile} onLogout={handleLogout}>
      {/* Main Content */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-4 sm:mb-6 md:mb-8">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-sg-ink">
              Welcome back, {user?.first_name || 'User'}!
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-sg-muted mt-0.5 sm:mt-1">Here&apos;s what&apos;s happening with your account</p>
          </div>

          <PlanCard profile={profile} onRefresh={refreshProfile} />

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6 mb-4 sm:mb-6 md:mb-8">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xs sm:text-sm font-medium text-sg-muted">
                    Credits Remaining
                  </CardTitle>
                  <CreditCard className="w-4 h-4 sm:w-5 sm:h-5 text-sg-teal" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-2xl sm:text-3xl font-bold text-sg-ink">
                  {profile?.credits_remaining || 0}
                </p>
                <p className="text-xs sm:text-sm text-sg-muted mt-0.5 sm:mt-1">
                  {profile?.credits_used || 0} used this month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xs sm:text-sm font-medium text-sg-muted">
                    Total Checks
                  </CardTitle>
                  <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-2xl sm:text-3xl font-bold text-sg-ink">
                  {profile?.total_checks || 0}
                </p>
                <p className="text-xs sm:text-sm text-sg-muted mt-0.5 sm:mt-1">All time</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xs sm:text-sm font-medium text-sg-muted">
                    This Month
                  </CardTitle>
                  <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-sg-teal" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-2xl sm:text-3xl font-bold text-sg-ink">
                  {profile?.checks_this_month || 0}
                </p>
                <p className="text-xs sm:text-sm text-sg-muted mt-0.5 sm:mt-1">Email validations</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg md:text-xl">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3 md:gap-4">
                <Link
                  href="/tools/email-checker"
                  className="p-3 sm:p-4 border-2 border-sg-line rounded-lg hover:border-sg-line hover:bg-sg-teal-soft transition-all"
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <Mail className="w-6 h-6 sm:w-8 sm:h-8 text-sg-teal mb-2" />
                  <h3 className="text-sm sm:text-base font-semibold text-sg-ink mb-1">Single Email Checker</h3>
                  <p className="text-xs sm:text-sm text-sg-muted">Validate individual email addresses</p>
                </Link>

                <Link
                  href="/tools/bulk-checker"
                  className="p-3 sm:p-4 border-2 border-sg-line rounded-lg hover:border-sg-line hover:bg-sg-teal-soft transition-all"
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <Mail className="w-6 h-6 sm:w-8 sm:h-8 text-sg-teal mb-2" />
                  <h3 className="text-sm sm:text-base font-semibold text-sg-ink mb-1">Bulk Email Checker</h3>
                  <p className="text-xs sm:text-sm text-sg-muted">Validate multiple emails at once</p>
                </Link>

                <Link
                  href="/tools/mx-lookup"
                  className="p-3 sm:p-4 border-2 border-sg-line rounded-lg hover:border-green-300 hover:bg-green-50 transition-all"
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <Server className="w-6 h-6 sm:w-8 sm:h-8 text-green-600 mb-2" />
                  <h3 className="text-sm sm:text-base font-semibold text-sg-ink mb-1">MX Lookup</h3>
                  <p className="text-xs sm:text-sm text-sg-muted">Check mail exchange records</p>
                </Link>

                <Link
                  href="/tools/role-detector"
                  className="p-3 sm:p-4 border-2 border-sg-line rounded-lg hover:border-orange-300 hover:bg-orange-50 transition-all"
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <Shield className="w-6 h-6 sm:w-8 sm:h-8 text-orange-600 mb-2" />
                  <h3 className="text-sm sm:text-base font-semibold text-sg-ink mb-1">Role Detector</h3>
                  <p className="text-xs sm:text-sm text-sg-muted">Identify generic role accounts</p>
                </Link>

                <Link
                  href="/tools/list-cleaner"
                  className="p-3 sm:p-4 border-2 border-sg-line rounded-lg hover:border-sg-line hover:bg-sg-teal-soft transition-all"
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-sg-teal mb-2" />
                  <h3 className="text-sm sm:text-base font-semibold text-sg-ink mb-1">List Cleaner</h3>
                  <p className="text-xs sm:text-sm text-sg-muted">Remove duplicates and invalid emails</p>
                </Link>

                <Link
                  href="/tools/content-generator"
                  className="p-3 sm:p-4 border-2 border-sg-line rounded-lg hover:border-sg-line hover:bg-sg-teal-soft transition-all"
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-sg-teal mb-2" />
                  <h3 className="text-sm sm:text-base font-semibold text-sg-ink mb-1">AI Content Generator</h3>
                  <p className="text-xs sm:text-sm text-sg-muted">Generate marketing content with AI</p>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </AppShell>
  );
}

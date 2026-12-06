'use client';

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Settings,
  LogOut,
  Mail,
  Mails,
  User,
  Server,
  Shield,
  ShieldCheck,
  Sparkles,
  PenLine,
  AlertTriangle,
  CheckCircle,
  Search,
  Menu,
  X,
  ExternalLink,
  Wrench,
  FileCheck,
  MailCheck,
  Globe,
  FileText,
  FileSearch,
  Fish,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Logo from '@/components/ui/Logo';
import { getMainUrl } from '@/lib/config';

export type NavItem = { href: string; label: string; icon: LucideIcon; description?: string };

/** Every tool of the app, by group. Also used by the /tools page. */
export const GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Email Validation',
    items: [
      { href: '/tools/email-checker', label: 'Single Checker', icon: Mail, description: 'Validate one email address with syntax, DNS and SMTP checks.' },
      { href: '/tools/bulk-checker', label: 'Bulk Checker', icon: Mails, description: 'Validate a whole list at once and export the results.' },
      { href: '/tools/mx-lookup', label: 'MX Lookup', icon: Server, description: 'See the mail servers of any domain.' },
      { href: '/tools/role-detector', label: 'Role Detector', icon: Shield, description: 'Spot generic addresses like info@ or support@.' },
      { href: '/tools/list-cleaner', label: 'List Cleaner', icon: Sparkles, description: 'Remove duplicates and invalid lines from a list.' },
    ],
  },
  {
    title: 'Email Security',
    items: [
      { href: '/tools/spf-generator', label: 'SPF Generator', icon: ShieldCheck, description: 'Build an SPF record for your domain.' },
      { href: '/tools/spf-checker', label: 'SPF Checker', icon: FileCheck, description: 'Check the SPF record of a domain.' },
      { href: '/tools/dmarc-checker', label: 'DMARC Checker', icon: MailCheck, description: 'Check the DMARC policy of a domain.' },
      { href: '/tools/dns-checker', label: 'DNS Lookup', icon: Globe, description: 'See the A, MX, NS and TXT records of a domain.' },
      { href: '/tools/txt-checker', label: 'TXT Records', icon: FileText, description: 'List the TXT records of a domain.' },
      { href: '/tools/header-analyzer', label: 'Header Analyzer', icon: FileSearch, description: 'Read the headers of an email to trace where it came from.' },
      { href: '/tools/phishing-checker', label: 'Phishing Checker', icon: Fish, description: 'Check a link for signs of phishing.' },
      { href: '/tools/blacklist-checker', label: 'Blacklist Checker', icon: AlertTriangle, description: 'See if a domain or IP is on spam blacklists.' },
    ],
  },
  {
    title: 'SEO Tools',
    items: [
      { href: '/tools/sitemap-validator', label: 'Sitemap Validator', icon: CheckCircle, description: 'Find errors in an XML sitemap.' },
      { href: '/tools/sitemap-finder', label: 'Sitemap Finder', icon: Search, description: 'Find the sitemaps of any website.' },
    ],
  },
  {
    title: 'Marketing',
    items: [{ href: '/tools/content-generator', label: 'AI Content Generator', icon: PenLine, description: 'Write product, social and email content with AI.' }],
  },
];

interface SidebarProps {
  user?: any;
  profile?: any;
  onLogout?: () => void;
}

function useAccount(user?: any, onLogout?: () => void) {
  const router = useRouter();
  const [stored, setStored] = useState<any>(null);
  useEffect(() => {
    if (user) return;
    try {
      const raw = localStorage.getItem('user');
      if (raw) setStored(JSON.parse(raw));
    } catch {
      /* ignore a broken value */
    }
  }, [user]);
  const logout =
    onLogout ||
    (() => {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      router.push('/auth/signin');
    });
  return { account: user || stored, logout };
}

function NavLink({ item, active, onNavigate }: { item: NavItem; active: boolean; onNavigate?: () => void }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={`flex min-h-[36px] items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-150 ${
        active ? 'bg-sg-teal-soft text-sg-teal-dark' : 'text-sg-ink hover:bg-sg-chip'
      }`}
    >
      <Icon className={`h-[18px] w-[18px] flex-none ${active ? 'text-sg-teal' : 'text-sg-muted'}`} aria-hidden="true" />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

/** Sidebar content: account, tools, settings and log out. */
export default function Sidebar({ user, profile, onLogout, onNavigate }: SidebarProps & { onNavigate?: () => void }) {
  const pathname = usePathname() || '';
  const { account, logout } = useAccount(user, onLogout);
  const plan = String(profile?.plan_type || 'free');

  return (
    <div className="flex h-full flex-col">
      <div className="hidden h-16 flex-none items-center border-b border-sg-line px-5 lg:flex">
        <Link href="/dashboard" aria-label="Sugesto dashboard" className="rounded-lg">
          <Logo size="md" showText />
        </Link>
      </div>

      <div className="flex flex-none items-center gap-3 border-b border-sg-line px-5 py-3">
        <div className="flex h-9 w-9 flex-none items-center justify-center rounded-full border border-sg-line bg-sg-soft">
          <User className="h-[18px] w-[18px] text-sg-muted" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-sg-ink">{account?.first_name || account?.email || 'My account'}</p>
          {profile && (
            <p className="font-mono text-xs font-medium text-sg-muted">
              {plan.charAt(0).toUpperCase() + plan.slice(1)} plan
              {profile.credits_remaining !== undefined && ` · ${profile.credits_remaining} credits`}
            </p>
          )}
        </div>
      </div>

      <nav aria-label="App" className="min-h-0 flex-1 space-y-4 overflow-y-auto px-3 py-3">
        <div className="space-y-0.5">
          <NavLink item={{ href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }} active={pathname === '/dashboard'} onNavigate={onNavigate} />
          <NavLink item={{ href: '/tools', label: 'All tools', icon: Wrench }} active={pathname === '/tools'} onNavigate={onNavigate} />
        </div>
        {GROUPS.map((g) => (
          <div key={g.title}>
            <p className="px-3 pb-1.5 font-mono text-[11px] font-medium uppercase tracking-wide text-sg-muted">{g.title}</p>
            <div className="space-y-0.5">
              {g.items.map((it) => (
                <NavLink key={it.href} item={it} active={pathname === it.href} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        ))}
        <div className="space-y-0.5 border-t border-sg-line pt-3">
          <NavLink item={{ href: '/dashboard/settings', label: 'Settings', icon: Settings }} active={pathname === '/dashboard/settings'} onNavigate={onNavigate} />
          <a
            href={getMainUrl('/tools')}
            className="flex min-h-[36px] items-center gap-3 rounded-lg px-3 text-sm font-medium text-sg-ink transition-colors duration-150 hover:bg-sg-chip"
          >
            <ExternalLink className="h-[18px] w-[18px] flex-none text-sg-muted" aria-hidden="true" />
            All tools on sugesto.xyz
          </a>
        </div>
      </nav>

      <div className="flex-none border-t border-sg-line p-3">
        <button
          type="button"
          onClick={logout}
          className="flex min-h-[40px] w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-[#B42318] transition-colors duration-150 hover:bg-[#FDECEC]"
        >
          <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
          Log out
        </button>
      </div>
    </div>
  );
}

/** Page frame of the signed-in app: sidebar on wide screens, top bar and drawer on phones. */
export function AppShell({ user, profile, onLogout, children }: SidebarProps & { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <div className="min-h-screen bg-sg-bg lg:flex">
      {/* Phone top bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-sg-line bg-sg-bg px-4 lg:hidden">
        <Link href="/dashboard" aria-label="Sugesto dashboard" className="rounded-lg">
          <Logo size="md" showText />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="app-sidebar"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-sg-ink hover:bg-sg-chip"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {open && <div className="fixed inset-0 top-14 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" />}

      <aside
        id="app-sidebar"
        className={`fixed bottom-0 left-0 top-14 z-40 w-72 border-r border-sg-line bg-sg-bg transition-transform duration-200 ease-out-quad lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:flex-none lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Sidebar user={user} profile={profile} onLogout={onLogout} onNavigate={() => setOpen(false)} />
      </aside>

      {children}
    </div>
  );
}

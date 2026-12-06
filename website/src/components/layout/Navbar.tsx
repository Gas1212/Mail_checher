'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, Search, X } from 'lucide-react';
import Logo from '@/components/ui/Logo';
import { getAppUrl } from '@/lib/config';
import { POPULAR_TOOLS, TOOL_CATEGORIES, TOOL_COUNT, type CatalogTool } from '@/lib/toolsCatalog';
import { cn } from '@/lib/utils';

const navItem =
  'inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 text-[15px] font-medium text-sg-ink ' +
  'transition-colors duration-150 ease-out-quad hover:bg-sg-chip';

function ToolMarks({ tool }: { tool: CatalogTool }) {
  return (
    <>
      {tool.ai && (
        <span className="rounded-[5px] bg-sg-ai-soft px-1.5 font-mono text-[11px] font-medium text-sg-ai-text">AI</span>
      )}
      {tool.browser && (
        <span className="h-[7px] w-[7px] rounded-full bg-sg-browser" title="Runs in your browser" aria-label="Runs in your browser" />
      )}
      {tool.pro && <span className="font-mono text-[11px] font-medium text-sg-muted">Pro</span>}
    </>
  );
}

export default function Navbar() {
  const pathname = usePathname() || '/';
  const [toolsOpen, setToolsOpen] = useState(false);
  const [catIndex, setCatIndex] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileCat, setMobileCat] = useState<number | null>(null);
  const toolsButton = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedAt = useRef(0);

  const onTools = pathname.startsWith('/tools');
  const onPricing = pathname.startsWith('/pricing');
  const onBlog = pathname.startsWith('/blog');
  const cat = TOOL_CATEGORIES[catIndex];

  const openTools = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setToolsOpen((was) => {
      if (!was) openedAt.current = Date.now();
      return true;
    });
  }, []);
  // Hover opens the menu just before the click: that click must not close it again
  const clickTools = useCallback(() => {
    if (toolsOpen && Date.now() - openedAt.current > 400) setToolsOpen(false);
    else openTools();
  }, [toolsOpen, openTools]);
  // Small delay so the menu does not close while the pointer travels to it
  const closeToolsSoon = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setToolsOpen(false), 120);
  }, []);

  // Close menus when the page changes
  useEffect(() => {
    setToolsOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  // Esc closes the open menu and gives focus back to its button
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (toolsOpen) {
        setToolsOpen(false);
        toolsButton.current?.focus();
      }
      if (mobileOpen) setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toolsOpen, mobileOpen]);

  // No page scroll behind the mobile menu
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-sg-line bg-sg-bg">
      <div className="relative" onMouseLeave={closeToolsSoon} onMouseEnter={() => toolsOpen && openTools()}>
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-5 px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="Sugesto home" className="mr-3 flex items-center rounded-lg">
            <Logo size="md" showText />
          </Link>

          {/* Desktop navigation */}
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            <button
              ref={toolsButton}
              type="button"
              className={cn(navItem, (toolsOpen || onTools) && 'bg-sg-chip font-semibold')}
              aria-expanded={toolsOpen}
              aria-controls="tools-menu"
              onClick={clickTools}
              onMouseEnter={openTools}
            >
              Tools
              <ChevronDown className={cn('h-4 w-4 transition-transform duration-150', toolsOpen && 'rotate-180')} aria-hidden="true" />
            </button>
            <Link href="/pricing" className={cn(navItem, onPricing && 'bg-sg-chip font-semibold')} aria-current={onPricing ? 'page' : undefined}>
              Pricing
            </Link>
            <Link href="/blog" className={cn(navItem, onBlog && 'bg-sg-chip font-semibold')} aria-current={onBlog ? 'page' : undefined}>
              Blog
            </Link>
          </nav>

          <div className="ml-auto hidden items-center gap-2 md:flex">
            <Link
              href="/tools#search"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-sg-line bg-white px-3 font-mono text-[13px] font-medium text-sg-muted transition-colors duration-150 hover:border-sg-ink hover:text-sg-ink"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              Search tools
            </Link>
            <a href={getAppUrl('/auth/signin')} className={navItem}>
              Sign in
            </a>
            <a
              href={getAppUrl('/auth/signup')}
              className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-sg-teal px-[18px] text-[15px] font-semibold text-white transition-colors duration-150 ease-out-quad hover:bg-sg-teal-dark active:translate-y-px"
            >
              Get started
            </a>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            className="ml-auto inline-flex h-11 w-11 items-center justify-center rounded-lg text-sg-ink transition-colors hover:bg-sg-chip md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>

        {/* Desktop Tools menu */}
        {toolsOpen && (
          <div id="tools-menu" className="absolute inset-x-0 top-full hidden border-b border-sg-line bg-white shadow-menu md:block">
            <div className="mx-auto grid max-w-[1200px] grid-cols-[280px_minmax(0,1fr)] gap-7 px-4 pt-5 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-0.5 border-r border-sg-hair pb-5 pr-5">
                <div className="px-3 pb-2 pt-1 font-mono text-[11px] font-medium text-sg-muted">CATEGORIES</div>
                {TOOL_CATEGORIES.map((c, i) => (
                  <button
                    key={c.id}
                    type="button"
                    onMouseEnter={() => setCatIndex(i)}
                    onFocus={() => setCatIndex(i)}
                    onClick={() => setCatIndex(i)}
                    aria-pressed={i === catIndex}
                    className={cn(
                      'flex min-h-[44px] w-full items-center gap-2.5 rounded-[10px] px-3 text-left text-[15px] font-medium text-sg-ink transition-colors duration-150',
                      i === catIndex ? 'bg-sg-bg' : 'hover:bg-sg-soft'
                    )}
                  >
                    <span className="h-[7px] w-[7px] flex-none rounded-full" style={{ background: c.led }} aria-hidden="true" />
                    <span className="flex-1">{c.name}</span>
                    <span className="font-mono text-xs font-medium text-sg-muted">{c.tools.length}</span>
                  </button>
                ))}
              </div>
              <div className="pb-5">
                <div className="flex items-baseline justify-between px-3 pb-2.5 pt-1">
                  <span className="text-lg font-semibold">{cat.name}</span>
                  <Link href={`/tools#${cat.id}`} className="text-sm font-medium text-sg-teal hover:text-sg-teal-dark">
                    See all {cat.tools.length} in the index →
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
                  {cat.tools.map((t) => (
                    <Link key={t.href} href={t.href} className="block rounded-[10px] px-3 py-2.5 text-sg-ink transition-colors duration-150 hover:bg-sg-bg">
                      <span className="flex items-center gap-2 text-[15px] font-semibold">
                        {t.name}
                        <ToolMarks tool={t} />
                      </span>
                      <span className="mt-0.5 block text-sm text-sg-muted">{t.description}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            <div className="border-t border-sg-hair bg-sg-soft">
              <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-5 px-4 py-3 text-sm sm:px-6 lg:px-8">
                <Link href="/tools" className="font-semibold text-sg-teal hover:text-sg-teal-dark">
                  Open the full index · {TOOL_COUNT} tools →
                </Link>
                <span className="text-sg-muted">Popular:</span>
                {POPULAR_TOOLS.map((t) => (
                  <Link key={t.href} href={t.href} className="text-sg-ink hover:text-sg-teal">
                    {t.name}
                  </Link>
                ))}
                <span className="ml-auto font-mono text-xs font-medium text-sg-muted">Esc to close</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile menu: full sheet under the bar */}
      {mobileOpen && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto bg-sg-bg md:hidden">
          <div className="px-5 pb-8 pt-4">
            <Link
              href="/tools"
              className="flex min-h-[50px] items-center gap-2.5 rounded-xl border border-sg-line bg-white px-4 text-[16px] text-sg-muted"
            >
              <Search className="h-[18px] w-[18px]" aria-hidden="true" />
              Search {TOOL_COUNT} tools
            </Link>

            <div className="mt-5 font-mono text-[11px] font-medium text-sg-muted">TOOLS</div>
            <div className="mt-2 overflow-hidden rounded-xl border border-sg-line bg-white">
              {TOOL_CATEGORIES.map((c, i) => {
                const open = mobileCat === i;
                return (
                  <div key={c.id} className={cn(i > 0 && 'border-t border-sg-hair')}>
                    <button
                      type="button"
                      onClick={() => setMobileCat(open ? null : i)}
                      aria-expanded={open}
                      className="flex min-h-[52px] w-full items-center gap-2.5 px-4 text-left text-[16px] font-medium text-sg-ink"
                    >
                      <span className="h-[7px] w-[7px] flex-none rounded-full" style={{ background: c.led }} aria-hidden="true" />
                      <span className="flex-1">{c.name}</span>
                      <span className="font-mono text-xs text-sg-muted">{c.tools.length}</span>
                      <ChevronDown className={cn('h-[18px] w-[18px] text-sg-muted transition-transform duration-150', open && 'rotate-180')} aria-hidden="true" />
                    </button>
                    {open && (
                      <div className="pb-2">
                        {c.tools.map((t) => (
                          <Link key={t.href} href={t.href} className="flex min-h-[44px] items-center gap-2 px-4 pl-[34px] text-[15px] text-sg-ink active:bg-sg-bg">
                            {t.name}
                            <ToolMarks tool={t} />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <Link href="/tools" className="mt-3 inline-block py-2 text-[15px] font-semibold text-sg-teal">
              Open the full index →
            </Link>

            <div className="mt-4 overflow-hidden rounded-xl border border-sg-line bg-white">
              <Link href="/pricing" className="flex min-h-[50px] items-center px-4 text-[16px] text-sg-ink">
                Pricing
              </Link>
              <Link href="/blog" className="flex min-h-[50px] items-center border-t border-sg-hair px-4 text-[16px] text-sg-ink">
                Blog
              </Link>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <a
                href={getAppUrl('/auth/signup')}
                className="flex min-h-[48px] items-center justify-center rounded-[10px] bg-sg-teal text-[16px] font-semibold text-white active:translate-y-px"
              >
                Get started
              </a>
              <a
                href={getAppUrl('/auth/signin')}
                className="flex min-h-[48px] items-center justify-center rounded-[10px] border border-[#C9CDC5] bg-white text-[16px] font-semibold text-sg-ink"
              >
                Sign in
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

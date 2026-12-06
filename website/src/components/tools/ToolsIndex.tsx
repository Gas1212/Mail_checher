'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { Search, X } from 'lucide-react'
import { TOOL_CATEGORIES, TOOL_COUNT, isFreeTool, type CatalogTool } from '@/lib/toolsCatalog'
import { toolIcon } from '@/lib/toolIcons'
import { ToolBadges } from '@/components/tools/ToolHero'

type Filter = 'all' | 'free' | 'ai' | 'browser'

const FILTERS: { id: Filter; label: string; test: (t: CatalogTool) => boolean }[] = [
  { id: 'all', label: 'All', test: () => true },
  { id: 'free', label: 'Free', test: isFreeTool },
  { id: 'ai', label: 'AI', test: (t) => !!t.ai },
  { id: 'browser', label: 'Runs in your browser', test: (t) => !!t.browser },
]

function ToolCard({ tool }: { tool: CatalogTool }) {
  const Icon = toolIcon(tool.href)
  return (
    <Link
      href={tool.href}
      className="group flex h-full flex-col gap-3 rounded-mod border border-sg-line bg-white p-5 transition-colors duration-150 ease-out-quad hover:border-sg-ink"
    >
      <div className="flex items-start gap-3.5">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[10px] border border-sg-line bg-sg-soft">
          <Icon className="h-5 w-5 text-sg-teal" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h3 className="font-semibold leading-snug text-sg-ink">{tool.name}</h3>
          <p className="mt-1 text-sm leading-relaxed text-sg-muted">{tool.description}</p>
        </div>
      </div>
      <div className="mt-auto pl-[54px]">
        <ToolBadges tool={tool} />
      </div>
    </Link>
  )
}

export default function ToolsIndex() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const inputRef = useRef<HTMLInputElement>(null)

  // The "Search tools" link of the header opens /tools#search: put the cursor in the box.
  useEffect(() => {
    const focusIfSearch = () => {
      if (window.location.hash === '#search') inputRef.current?.focus()
    }
    focusIfSearch()
    window.addEventListener('hashchange', focusIfSearch)
    return () => window.removeEventListener('hashchange', focusIfSearch)
  }, [])

  const categories = useMemo(() => {
    const q = query.trim().toLowerCase()
    const test = FILTERS.find((f) => f.id === filter)!.test
    return TOOL_CATEGORIES.map((c) => ({
      ...c,
      tools: c.tools.filter(
        (t) => test(t) && (!q || `${t.name} ${t.description} ${c.name}`.toLowerCase().includes(q)),
      ),
    })).filter((c) => c.tools.length > 0)
  }, [query, filter])

  const shown = categories.reduce((n, c) => n + c.tools.length, 0)
  const filtering = query.trim() !== '' || filter !== 'all'

  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
      {/* Search and filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative block flex-1 sm:max-w-[420px]">
          <span className="sr-only">Search tools</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sg-muted" aria-hidden="true" />
          <input
            id="search"
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${TOOL_COUNT} tools`}
            className="h-11 w-full rounded-[10px] border border-[#C9CDC5] bg-white pl-10 pr-10 text-base text-sg-ink placeholder:text-sg-muted focus:border-sg-teal focus:outline-none focus:ring-2 focus:ring-sg-teal/25"
          />
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(''); inputRef.current?.focus() }}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-sg-muted hover:bg-sg-chip hover:text-sg-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </label>
        <div role="group" aria-label="Filter tools" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={filter === f.id}
              className={`h-9 rounded-full border px-3.5 text-sm font-medium transition-colors duration-150 ease-out-quad ${
                filter === f.id
                  ? 'border-sg-ink bg-sg-ink text-white'
                  : 'border-sg-line bg-white text-sg-ink hover:border-sg-ink'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 font-mono text-xs font-medium text-sg-muted" aria-live="polite">
        {filtering ? `${shown} of ${TOOL_COUNT} tools` : `${TOOL_COUNT} tools in ${TOOL_CATEGORIES.length} categories`}
      </p>

      <div className="mt-6 grid gap-10 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-12">
        {/* Category index (wide screens) */}
        <nav aria-label="Categories" className="hidden lg:block">
          <ul className="sticky top-24 flex flex-col gap-1">
            {TOOL_CATEGORIES.map((c) => (
              <li key={c.id}>
                <a
                  href={`#${c.id}`}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-sg-ink hover:bg-sg-chip"
                >
                  <span className="h-2 w-2 flex-none rounded-full" style={{ background: c.led }} aria-hidden="true" />
                  <span className="flex-1">{c.name}</span>
                  <span className="font-mono text-xs text-sg-muted">{c.tools.length}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-12">
          {categories.map((c) => (
            <section key={c.id} id={c.id} aria-labelledby={`${c.id}-title`} className="scroll-mt-24">
              <div className="mb-4 flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full" style={{ background: c.led }} aria-hidden="true" />
                <h2 id={`${c.id}-title`} className="text-xl font-semibold tracking-[-0.01em] text-sg-ink sm:text-2xl">
                  {c.name}
                </h2>
                <span className="font-mono text-xs font-medium text-sg-muted">{c.tools.length}</span>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {c.tools.map((t) => <ToolCard key={t.href} tool={t} />)}
              </div>
            </section>
          ))}

          {shown === 0 && (
            <div className="rounded-mod border border-sg-line bg-white p-8 text-center">
              <p className="font-semibold text-sg-ink">No tool matches “{query.trim()}”.</p>
              <button
                type="button"
                onClick={() => { setQuery(''); setFilter('all') }}
                className="mt-3 text-sm font-medium text-sg-teal hover:text-sg-teal-dark"
              >
                Show all tools
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

'use client'

// Blog guides shown on a tool page. Each tool's layout (a server component) computes the list from
// the articles and passes it down through this context; ToolContent renders it.
import { createContext, useContext } from 'react'
import Link from 'next/link'
import { BookOpen } from 'lucide-react'
import type { GuideLink } from '@/lib/blogLinks'

const ToolGuidesContext = createContext<GuideLink[]>([])

export function ToolGuidesProvider({ guides, children }: { guides: GuideLink[]; children: React.ReactNode }) {
  return <ToolGuidesContext.Provider value={guides}>{children}</ToolGuidesContext.Provider>
}

export function useToolGuides() {
  return useContext(ToolGuidesContext)
}

// Short list for the side menu.
export function GuideList({ guides }: { guides: GuideLink[] }) {
  return (
    <ul className="space-y-1">
      {guides.map((g) => (
        <li key={g.slug}>
          <Link
            href={`/blog/${g.slug}`}
            className="group flex min-h-[44px] items-start gap-3 rounded-lg px-2 py-2 text-sm font-medium text-sg-ink transition-colors duration-150 hover:bg-sg-chip"
          >
            <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg border border-sg-line bg-white">
              <BookOpen className="h-4 w-4 text-sg-teal" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1 leading-snug">{g.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

// Cards under the FAQ.
export function GuideCards({ guides, heading }: { guides: GuideLink[]; heading: string }) {
  return (
    <div className="pt-4">
      <h2 className="mb-4 text-[22px] font-semibold leading-tight tracking-[-0.015em] text-sg-ink sm:text-[26px]">{heading}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {guides.map((g) => (
          <Link
            key={g.slug}
            href={`/blog/${g.slug}`}
            className="group overflow-hidden rounded-xl border border-sg-line bg-white transition-shadow hover:shadow-mod"
          >
            {g.cover && (
              <div className="aspect-video overflow-hidden">
                <img
                  src={g.cover}
                  alt={g.coverAlt}
                  width={1600}
                  height={900}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            )}
            <div className="p-4">
              <span className={`mb-2 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${g.categoryColor}`}>{g.category}</span>
              <h3 className="text-base font-semibold leading-snug text-sg-ink group-hover:text-sg-teal-dark">{g.title}</h3>
              <p className="mt-1 text-xs text-sg-muted">{g.readTime} min read</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Badge from '@/components/ui/Badge'
import { AI_CREDITS_PER_USE, TOOL_CATEGORIES, isFreeTool, type CatalogTool } from '@/lib/toolsCatalog'

/** Finds the current tool and its category in the catalog from the page address. */
export function useCurrentTool() {
  const pathname = usePathname() || ''
  for (const category of TOOL_CATEGORIES) {
    const tool = category.tools.find((t) => pathname === t.href || pathname.startsWith(t.href + '/'))
    if (tool) return { tool, category }
  }
  return { tool: undefined, category: undefined }
}

/** The product badges of a tool: AI, Runs in your browser, Free, plus credits or Pro notes. */
export function ToolBadges({ tool }: { tool: CatalogTool }) {
  const paidAi = tool.ai && !tool.free
  return (
    <div className="flex flex-wrap items-center gap-2">
      {tool.ai && <Badge variant="ai">AI</Badge>}
      {tool.browser && <Badge variant="browser">Runs in your browser</Badge>}
      {isFreeTool(tool) && <Badge variant="free">Free</Badge>}
      {paidAi && (
        <span className="font-mono text-xs font-medium text-sg-muted">
          {tool.trial ? `3 free tries, then ${AI_CREDITS_PER_USE} credits per use` : `${AI_CREDITS_PER_USE} credits per use`}
        </span>
      )}
      {tool.pro && <span className="font-mono text-xs font-medium text-sg-muted">Pro plan</span>}
    </div>
  )
}

interface ToolHeroProps {
  icon?: ReactNode
  title: string
  subtitle?: ReactNode
  /** Inside a page that already has its own container: no width or side padding. */
  bare?: boolean
  /** Shown under the badges, e.g. a free-tries counter. */
  children?: ReactNode
}

/** Top of every tool page: breadcrumb, icon, title, subtitle and badges (direction E). */
export default function ToolHero({ icon, title, subtitle, bare = false, children }: ToolHeroProps) {
  const { tool, category } = useCurrentTool()
  return (
    <div className={bare ? 'mb-8 text-left' : 'mx-auto max-w-[1040px] px-5 pt-7 sm:px-8'}>
      <nav aria-label="Breadcrumb" className="font-mono text-xs font-medium text-sg-muted">
        <Link href="/tools" className="hover:text-sg-ink">Tools</Link>
        {category && (
          <>
            {' / '}
            <Link href={`/tools#${category.id}`} className="hover:text-sg-ink">{category.name}</Link>
          </>
        )}
        {' / '}
        <span className="text-sg-ink" aria-current="page">{tool?.name || title}</span>
      </nav>
      <div className="mt-5 flex items-start gap-4 sm:gap-[18px]">
        {icon && (
          <div className="flex h-11 w-11 flex-none items-center justify-center rounded-xl border border-sg-line bg-white sm:h-14 sm:w-14 sm:rounded-[14px] [&_svg]:!h-6 [&_svg]:!w-6 [&_svg]:!text-sg-teal sm:[&_svg]:!h-7 sm:[&_svg]:!w-7">
            {icon}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="text-[30px] font-semibold leading-[1.08] tracking-[-0.025em] text-sg-ink sm:text-[44px] sm:leading-[1.05]">
            {title}
          </h1>
          {subtitle && <p className="mb-3 mt-2 max-w-[680px] text-base text-sg-muted sm:text-lg">{subtitle}</p>}
          {tool && <ToolBadges tool={tool} />}
          {children && <div className="mt-3">{children}</div>}
        </div>
      </div>
    </div>
  )
}

/** The white module that holds the tool itself. */
export function ToolWorkspace({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className="mx-auto max-w-[1040px] px-5 pt-6 sm:px-8 sm:pt-7">
      <div className={`rounded-2xl border border-sg-line bg-white p-4 shadow-mod sm:rounded-mod sm:p-6 ${className}`}>{children}</div>
    </div>
  )
}

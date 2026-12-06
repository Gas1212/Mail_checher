import Link from 'next/link';
import { LucideIcon, ArrowRight } from 'lucide-react';

interface RelatedTool {
  name: string;
  description: string;
  href: string;
  icon: LucideIcon;
  /** Kept for compatibility with existing pages; not used by the new design. */
  color?: string;
}

interface RelatedToolsProps {
  tools: RelatedTool[];
  title?: string;
}

export default function RelatedTools({ tools, title = 'Related tools' }: RelatedToolsProps) {
  return (
    <section className="py-12">
      <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
        <h2 className="mb-5 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">{title}</h2>
        <div className={`grid grid-cols-1 gap-3 ${tools.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.name}
                href={tool.href}
                className="group flex h-full items-start gap-3.5 rounded-mod border border-sg-line bg-white p-5 transition-colors duration-150 ease-out-quad hover:border-sg-ink"
              >
                <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[10px] border border-sg-line bg-sg-soft">
                  <Icon className="h-5 w-5 text-sg-teal" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 font-semibold text-sg-ink">
                    {tool.name}
                    <ArrowRight className="h-4 w-4 text-sg-muted transition-transform duration-150 ease-out-quad group-hover:translate-x-0.5" aria-hidden="true" />
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-sg-muted">{tool.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

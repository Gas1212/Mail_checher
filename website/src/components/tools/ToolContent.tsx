'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

interface FAQ {
  q: string
  a: string
}

interface Section {
  h2: string
  content: string  // supports \n\n for paragraph breaks
}

interface ToolContentProps {
  sections: Section[]
  faqs: FAQ[]
  schemaId?: string
}

function FAQItem({ faq }: { faq: FAQ }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="overflow-hidden rounded-xl border border-sg-line bg-white">
      <button
        onClick={() => setOpen(!open)}
        className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-150 ease-out-quad hover:bg-sg-soft"
        aria-expanded={open}
      >
        <span className="text-base font-semibold text-sg-ink">{faq.q}</span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-sg-muted transition-transform duration-150 ease-out-quad ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div className="border-t border-sg-hair px-5 pb-5 pt-4">
          <p className="text-base leading-relaxed text-sg-body">{faq.a}</p>
        </div>
      )}
    </div>
  )
}

export default function ToolContent({ sections, faqs, schemaId = 'faq-schema' }: ToolContentProps) {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
      },
    })),
  }

  return (
    <>
      <script
        id={schemaId}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <section className="pb-16 pt-12 sm:pt-16">
        <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
          <div className="max-w-[720px] space-y-12">
            {sections.map((section, i) => (
              <div key={i}>
                <h2 className="mb-4 text-2xl font-semibold leading-tight tracking-[-0.015em] text-sg-ink sm:text-[28px]">
                  {section.h2}
                </h2>
                <div className="space-y-4">
                  {section.content.split('\n\n').map((para, j) => (
                    <p key={j} className="text-base leading-[1.7] text-sg-body sm:text-[17px]">
                      {para}
                    </p>
                  ))}
                </div>
              </div>
            ))}

            {faqs.length > 0 && (
              <div>
                <h2 className="mb-5 text-2xl font-semibold leading-tight tracking-[-0.015em] text-sg-ink sm:text-[28px]">
                  Frequently asked questions
                </h2>
                <div className="space-y-2.5">
                  {faqs.map((faq, i) => (
                    <FAQItem key={i} faq={faq} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}

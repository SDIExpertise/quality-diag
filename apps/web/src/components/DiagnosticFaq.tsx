'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'

type FaqEntry = { question: string; answer: string }

function FaqItem({ question, answer, num }: FaqEntry & { num: string }) {
  const [open, setOpen] = useState(false)
  return (
    <li className="border-b border-[var(--color-border)]">
      <button
        className="w-full py-5 lg:py-6 flex items-start gap-5 text-left"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[var(--color-brand-red)] tabular-nums mt-1 shrink-0">
          {num}
        </span>
        <span className="flex-1 font-[family-name:var(--font-space-grotesk)] text-base lg:text-lg font-medium text-[var(--color-brand-blue)]">
          {question}
        </span>
        <span
          className={`shrink-0 mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full border transition-transform duration-300 ${
            open
              ? 'rotate-45 border-[var(--color-brand-red)] text-[var(--color-brand-red)]'
              : 'border-[var(--color-brand-blue)] text-[var(--color-brand-blue)]'
          }`}
          aria-hidden
        >
          <Plus className="h-3.5 w-3.5" />
        </span>
      </button>
      <div
        className="grid overflow-hidden transition-[grid-template-rows] duration-300"
        style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
      >
        <div className="min-h-0">
          <p className="pb-5 pl-10 pr-10 text-[15px] leading-relaxed text-[var(--color-ink-muted)] max-w-2xl">
            {answer}
          </p>
        </div>
      </div>
    </li>
  )
}

export function DiagnosticFaq({ faqs }: { faqs: FaqEntry[] }) {
  if (!faqs.length) return null
  return (
    <ul className="border-t border-[var(--color-brand-blue)]">
      {faqs.map((faq, i) => (
        <FaqItem key={faq.question} question={faq.question} answer={faq.answer} num={String(i + 1).padStart(2, '0')} />
      ))}
    </ul>
  )
}

'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

type FaqEntry = { question: string; answer: string }

function FaqItem({ question, answer }: FaqEntry) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b border-gray-200 last:border-0">
      <button
        className="w-full flex items-center justify-between gap-4 py-5 text-left"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span
          className="font-medium text-[#10243A]"
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        >
          {question}
        </span>
        <ChevronDown
          className={`h-5 w-5 text-[#1769AA] shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div className="pb-5 text-sm leading-relaxed text-gray-600">{answer}</div>
      )}
    </div>
  )
}

export function DiagnosticFaq({ faqs }: { faqs: FaqEntry[] }) {
  if (!faqs.length) return null
  return (
    <div>
      <h2
        className="text-2xl font-bold text-[#10243A] mb-5"
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
      >
        Questions fréquentes
      </h2>
      <div className="rounded-xl border border-gray-100 bg-white px-5 shadow-sm">
        {faqs.map((faq) => (
          <FaqItem key={faq.question} question={faq.question} answer={faq.answer} />
        ))}
      </div>
    </div>
  )
}

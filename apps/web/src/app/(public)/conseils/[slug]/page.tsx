import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { conseils, findConseil } from '@/data/conseils'
import { getConseilContent } from '@/lib/conseils-content'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { MonoMarquee } from '@/components/architectural/MonoMarquee'
import { JsonLd, article as articleLd, breadcrumb } from '@/lib/jsonld'
import { ArticleShareButtons } from './ArticleShareButtons'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return conseils.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const a = findConseil(slug)
  if (!a) return { title: 'Conseil' }
  return {
    title: a.titre,
    description: a.extrait,
    openGraph: {
      title: a.titre,
      description: a.extrait,
      type: 'article',
      publishedTime: a.dateIso,
      ...(a.image && {
        images: [{ url: a.image, alt: a.altImage ?? `Illustration ${a.categorie} — ${a.titre}` }],
      }),
    },
  }
}

function slugifyHeading(text: string) {
  return text
    .toLowerCase()
    .replace(/[éèêë]/g, 'e')
    .replace(/[àâä]/g, 'a')
    .replace(/[ùûü]/g, 'u')
    .replace(/[îï]/g, 'i')
    .replace(/[ôö]/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function extractHeadings(md: string) {
  return [...md.matchAll(/^#{2}\s+(.+)$/gm)].map((m, i) => {
    const text = m[1].trim()
    return { text, id: slugifyHeading(text), num: String(i + 1).padStart(2, '0') }
  })
}

const categoriesTicker = [
  'Assainissement', 'DPE', 'Amiante', 'Plomb', 'Électricité',
  'Gaz', 'Carrez', 'Termites', 'ERP', 'Audit énergétique', 'Loi Boutin',
]

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const article = findConseil(slug)
  if (!article) notFound()

  const content = getConseilContent(article.slug)
  const headings = extractHeadings(content)
  const related = conseils.filter((c) => c.slug !== article.slug).slice(0, 2)
  const articleUrl = `https://qualitydiag.fr/conseils/${article.slug}`

  return (
    <div className="bg-[var(--color-paper)]">
      <JsonLd data={articleLd(article)} />
      <JsonLd
        data={breadcrumb([
          { name: 'Accueil', url: '/' },
          { name: 'Conseils', url: '/conseils' },
          { name: article.titre, url: `/conseils/${article.slug}` },
        ])}
      />

      {/* ── HEADER ─────────────────────────────────────────────── */}
      <section className="border-b border-[var(--color-border)]">
        <div className="qd-container pt-8 pb-12 lg:pb-16">
          <nav
            aria-label="Fil d'Ariane"
            className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]"
          >
            <Link href="/" className="hover:text-[var(--color-brand-blue)] transition-colors">Accueil</Link>
            <ChevronRight className="h-3 w-3 opacity-50" />
            <Link href="/conseils" className="hover:text-[var(--color-brand-blue)] transition-colors">Conseils</Link>
            <ChevronRight className="h-3 w-3 opacity-50" />
            <span className="text-[var(--color-brand-blue)] truncate max-w-xs">{article.titre}</span>
          </nav>

          <div className="mt-8 max-w-2xl">
            <div className="flex items-center gap-3 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.2em]">
              <span className="text-[var(--color-brand-red)] font-semibold">{article.categorie}</span>
              <span className="h-[1px] w-5 bg-[var(--color-border)]" />
              <time dateTime={article.dateIso} className="text-[var(--color-ink-muted)]">{article.date}</time>
              <span className="h-[1px] w-5 bg-[var(--color-border)]" />
              <span className="text-[var(--color-ink-muted)]">{article.tempsLecture} de lecture</span>
            </div>

            <h1 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-[clamp(2rem,4.5vw,3.25rem)] font-semibold text-[var(--color-brand-blue)] leading-[1.08] tracking-tight">
              {article.titre}
            </h1>

            <p className="mt-5 text-[18px] leading-relaxed text-[var(--color-ink-muted)] max-w-xl">
              {article.extrait}
            </p>
          </div>
        </div>
      </section>

      {/* ── TWO-COLUMN LAYOUT ───────────────────────────────────── */}
      <div className="qd-container">
        <div className="lg:grid lg:grid-cols-[320px_1fr] lg:gap-0 lg:divide-x lg:divide-[var(--color-border)]">

          {/* LEFT SIDEBAR */}
          <aside className="hidden lg:block py-12 pr-10">
            <div className="sticky top-24 space-y-8">

              {/* Image */}
              {article.image && (
                <div className="aspect-[4/3] relative overflow-hidden">
                  <Image
                    src={article.image}
                    alt={article.altImage ?? `Illustration ${article.categorie} — ${article.titre}`}
                    fill
                    className="object-cover"
                    sizes="320px"
                  />
                </div>
              )}

              {/* Table des matières */}
              {headings.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[var(--color-ink-muted)]">
                      Table des matières
                    </span>
                    <span className="font-[family-name:var(--font-plex-mono)] text-[11px] text-[var(--color-ink-muted)] opacity-60">
                      [{headings.length}]
                    </span>
                  </div>
                  <nav aria-label="Sommaire de l'article">
                    <ul className="space-y-0">
                      {headings.map((h) => (
                        <li key={h.id} className="border-t border-[var(--color-border)] first:border-t-0">
                          <a
                            href={`#${h.id}`}
                            className="group flex items-center gap-3 py-3 text-[13px] text-[var(--color-ink-muted)] hover:text-[var(--color-brand-blue)] transition-colors"
                          >
                            <span className="font-[family-name:var(--font-plex-mono)] text-[10px] text-[var(--color-brand-red)] shrink-0 opacity-80">
                              [{h.num}]
                            </span>
                            <span className="leading-snug">{h.text}</span>
                            <span className="ml-auto shrink-0 h-[6px] w-[6px] bg-[var(--color-brand-red)] opacity-0 group-hover:opacity-100 transition-opacity" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              )}

              {/* Share */}
              <div>
                <p className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[var(--color-ink-muted)] mb-4">
                  Partager
                </p>
                <ArticleShareButtons url={articleUrl} title={article.titre} />
              </div>
            </div>
          </aside>

          {/* ARTICLE BODY */}
          <article className="py-12 lg:pl-10 min-w-0">
            <div className="max-w-[680px] space-y-6">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  p: ({ children }) => (
                    <p className="text-[17px] leading-[1.75] text-[var(--color-ink)]">{children}</p>
                  ),
                  h2: ({ children }) => {
                    const text = String(children)
                    const id = slugifyHeading(text)
                    return (
                      <h2
                        id={id}
                        className="font-[family-name:var(--font-space-grotesk)] font-bold text-[1.375rem] text-[var(--color-brand-blue)] mt-10 mb-3 scroll-mt-28"
                      >
                        {children}
                      </h2>
                    )
                  },
                  h3: ({ children }) => (
                    <h3 className="font-[family-name:var(--font-space-grotesk)] font-semibold text-[1.125rem] text-[var(--color-brand-blue)] mt-7 mb-2">
                      {children}
                    </h3>
                  ),
                  ul: ({ children }) => (
                    <ul className="list-disc list-outside pl-5 space-y-2 text-[var(--color-ink)]">{children}</ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="list-decimal list-outside pl-5 space-y-2 text-[var(--color-ink)]">{children}</ol>
                  ),
                  li: ({ children }) => (
                    <li className="text-[17px] leading-[1.75]">{children}</li>
                  ),
                  strong: ({ children }) => (
                    <strong className="font-semibold text-[var(--color-ink)]">{children}</strong>
                  ),
                  a: ({ href, children }) => (
                    <a href={href} className="text-[var(--color-brand-blue)] underline underline-offset-2 hover:no-underline">
                      {children}
                    </a>
                  ),
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-2 border-[var(--color-brand-red)] pl-5 italic text-[var(--color-ink-muted)]">
                      {children}
                    </blockquote>
                  ),
                }}
              >
                {content}
              </ReactMarkdown>

              {/* Disclaimer + CTAs */}
              <div className="mt-14 pt-8 border-t border-[var(--color-border)]">
                <p className="text-[13px] text-[var(--color-ink-muted)] leading-relaxed max-w-lg">
                  Cet article est à vocation pédagogique et ne remplace pas l'analyse réglementaire d'un
                  diagnostiqueur certifié. Pour une situation précise, le cabinet reste à votre disposition.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/devis"
                    className="inline-flex items-center gap-2 bg-[var(--color-brand-red)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)] transition-colors"
                  >
                    Demander un devis
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 border border-[var(--color-brand-blue)] px-6 py-3 text-sm font-medium text-[var(--color-brand-blue)] hover:bg-[var(--color-brand-blue)] hover:text-white transition-colors"
                  >
                    Poser une question
                  </Link>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>

      {/* ── RELATED ARTICLES ────────────────────────────────────── */}
      {related.length > 0 && (
        <section className="border-t border-[var(--color-border)]">
          <div className="qd-container py-14">
            <SectionLabel number="SUI">Pour aller plus loin</SectionLabel>
            <ul className="mt-8 grid lg:grid-cols-2 gap-10">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link
                    href={`/conseils/${r.slug}`}
                    className="group block border-t border-[var(--color-brand-blue)] pt-6"
                  >
                    <div className="flex items-center gap-3 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.2em]">
                      <span className="text-[var(--color-brand-red)]">{r.categorie}</span>
                      <span className="h-[1px] w-4 bg-[var(--color-border)]" />
                      <time className="text-[var(--color-ink-muted)]">{r.date}</time>
                    </div>
                    <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-xl font-medium text-[var(--color-brand-blue)] leading-snug">
                      {r.titre}
                    </h3>
                    <span className="mt-4 inline-flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-brand-red)] group-hover:gap-3 transition-all">
                      Lire l'article
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── CATEGORY TICKER ─────────────────────────────────────── */}
      <div className="border-t border-[var(--color-border)] bg-[var(--color-brand-blue)] py-3">
        <MonoMarquee
          items={categoriesTicker}
          speed={35}
          className="text-[11px] uppercase tracking-[0.2em] text-white/60"
        />
      </div>
    </div>
  )
}

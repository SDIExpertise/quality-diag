import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { conseils, findConseil } from '@/data/conseils'
import { getConseilContent } from '@/lib/conseils-content'
import { SectionLabel } from '@/components/architectural/SectionLabel'
import { JsonLd, article as articleLd, breadcrumb } from '@/lib/jsonld'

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

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const article = findConseil(slug)
  if (!article) notFound()

  const content = getConseilContent(article.slug)

  const related = conseils.filter((c) => c.slug !== article.slug).slice(0, 2)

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
      <section className="relative overflow-hidden qd-bg-paper border-b border-[var(--color-border)]">
        <div className="qd-blueprint-grid absolute inset-0 opacity-40 pointer-events-none" aria-hidden />
        <div className="qd-container relative pt-10 pb-16 lg:pb-20">
          <nav
            aria-label="Fil d'Ariane"
            className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]"
          >
            <Link href="/" className="hover:text-[var(--color-brand-blue)]">
              Accueil
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/conseils" className="hover:text-[var(--color-brand-blue)]">
              Conseils
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[var(--color-brand-blue)] truncate max-w-md">{article.titre}</span>
          </nav>

          <div className="max-w-3xl mt-10">
            <div className="flex items-center gap-3 text-[11px] font-[family-name:var(--font-plex-mono)] uppercase tracking-[0.2em]">
              <span className="text-[var(--color-brand-red)]">{article.categorie}</span>
              <span className="h-[1px] w-4 bg-[var(--color-border)]" />
              <time dateTime={article.dateIso} className="text-[var(--color-ink-muted)]">
                {article.date}
              </time>
              <span className="h-[1px] w-4 bg-[var(--color-border)]" />
              <span className="text-[var(--color-ink-muted)]">{article.tempsLecture} de lecture</span>
            </div>
            <h1 className="mt-6 font-[family-name:var(--font-space-grotesk)] text-4xl lg:text-5xl xl:text-6xl font-semibold text-[var(--color-brand-blue)] leading-[1.05] tracking-tight">
              {article.titre}
            </h1>
            <p className="mt-6 text-xl leading-relaxed text-[var(--color-ink-muted)] max-w-2xl">
              {article.extrait}
            </p>
          </div>
        </div>
      </section>

      <section className="qd-bg-paper">
        <div className="qd-container py-16 lg:py-20">
          <div className="grid lg:grid-cols-12 gap-12">
            <article className="lg:col-span-8 lg:col-start-3 space-y-6">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  p: ({ children }) => (
                    <p className="text-[18px] leading-[1.7] text-[var(--color-ink)]">{children}</p>
                  ),
                  h2: ({ children }) => (
                    <h2 className="font-[family-name:var(--font-space-grotesk)] font-bold text-2xl text-[var(--color-brand-blue)] mt-8 mb-2">{children}</h2>
                  ),
                  h3: ({ children }) => (
                    <h3 className="font-[family-name:var(--font-space-grotesk)] font-semibold text-xl text-[var(--color-brand-blue)] mt-6 mb-2">{children}</h3>
                  ),
                  ul: ({ children }) => (
                    <ul className="list-disc list-outside pl-6 space-y-2 text-[var(--color-ink)]">{children}</ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="list-decimal list-outside pl-6 space-y-2 text-[var(--color-ink)]">{children}</ol>
                  ),
                  li: ({ children }) => (
                    <li className="text-[18px] leading-[1.7]">{children}</li>
                  ),
                  strong: ({ children }) => (
                    <strong className="font-semibold text-[var(--color-ink)]">{children}</strong>
                  ),
                  a: ({ href, children }) => (
                    <a href={href} className="text-[var(--color-brand-blue)] underline hover:no-underline">{children}</a>
                  ),
                }}
              >
                {content}
              </ReactMarkdown>

              <div className="mt-12 pt-8 border-t border-[var(--color-border)]">
                <p className="text-sm text-[var(--color-ink-muted)] max-w-xl">
                  Cet article est à vocation pédagogique et ne remplace pas l’analyse réglementaire d’un
                  diagnostiqueur certifié. Pour une situation précise, le cabinet reste à votre disposition.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/devis"
                    className="inline-flex items-center gap-2 rounded-md bg-[var(--color-brand-red)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--color-brand-red-hover)]"
                  >
                    Demander un devis
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-md border border-[var(--color-brand-blue)] px-6 py-3 text-sm font-medium text-[var(--color-brand-blue)] hover:bg-[var(--color-brand-blue)] hover:text-white"
                  >
                    Poser une question
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="qd-bg-paper border-t border-[var(--color-border)]">
          <div className="qd-container py-16">
            <SectionLabel number="SUI">Pour aller plus loin</SectionLabel>
            <ul className="mt-8 grid lg:grid-cols-2 gap-10">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link
                    href={`/conseils/${r.slug}`}
                    className="group block border-t border-[var(--color-brand-blue)] pt-6"
                  >
                    <div className="flex items-center gap-3 text-[11px] font-[family-name:var(--font-plex-mono)] uppercase tracking-[0.2em]">
                      <span className="text-[var(--color-brand-red)]">{r.categorie}</span>
                      <span className="h-[1px] w-4 bg-[var(--color-border)]" />
                      <time className="text-[var(--color-ink-muted)]">{r.date}</time>
                    </div>
                    <h3 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-xl font-medium text-[var(--color-brand-blue)]">
                      {r.titre}
                    </h3>
                    <span className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-[var(--color-brand-red)] group-hover:gap-3 transition-all">
                      Lire l’article
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  )
}

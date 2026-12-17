import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { conseils, findConseil } from "@/data/conseils";
import { getConseilContent } from "@/lib/conseils-content";
import { MonoMarquee } from "@/components/architectural/MonoMarquee";
import { JsonLd, article as articleLd, breadcrumb } from "@/lib/jsonld";
import { ArticleShareButtons } from "./ArticleShareButtons";
import { ArticleToc } from "./ArticleToc";
import { ArticleVote } from "./ArticleVote";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return conseils.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = findConseil(slug);
  if (!a) return { title: "Conseil" };
  return {
    title: a.titre,
    description: a.extrait,
    openGraph: {
      title: a.titre,
      description: a.extrait,
      type: "article",
      publishedTime: a.dateIso,
      ...(a.image && {
        images: [
          {
            url: a.image,
            alt: a.altImage ?? `Illustration ${a.categorie} — ${a.titre}`,
          },
        ],
      }),
    },
  };
}

function slugifyHeading(text: string) {
  return text
    .toLowerCase()
    .replace(/[éèêë]/g, "e")
    .replace(/[àâä]/g, "a")
    .replace(/[ùûü]/g, "u")
    .replace(/[îï]/g, "i")
    .replace(/[ôö]/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function extractHeadings(md: string) {
  return [...md.matchAll(/^#{2}\s+(.+)$/gm)].map((m, i) => {
    const text = m[1].trim();
    return { text, id: slugifyHeading(text), num: String(i + 1).padStart(2, "0") };
  });
}

function splitAtMidHeading(md: string): [string, string] {
  const matches = [...md.matchAll(/^#{2}\s/gm)];
  if (matches.length < 3) return [md, ""];
  const midIdx = Math.floor(matches.length / 2);
  const pos = matches[midIdx].index!;
  return [md.slice(0, pos).trimEnd(), md.slice(pos)];
}

const categoriesTicker = [
  "Assainissement", "DPE", "Amiante", "Plomb", "Électricité",
  "Gaz", "Carrez", "Termites", "ERP", "Audit énergétique", "Loi Boutin",
];

const mdComponents = {
  p: ({ children }: { children?: React.ReactNode }) => (
    <p className="text-[17px] leading-[1.78] text-[#1A1A1A]/75">{children}</p>
  ),
  h2: ({ children }: { children?: React.ReactNode }) => {
    const text = String(children);
    const id = slugifyHeading(text);
    return (
      <h2
        id={id}
        className="font-[family-name:var(--font-space-grotesk)] font-bold text-[1.375rem] text-[#173B68] mt-10 mb-3 scroll-mt-32 pb-3 border-b border-[#1A1A1A]/10"
      >
        {children}
      </h2>
    );
  },
  h3: ({ children }: { children?: React.ReactNode }) => (
    <h3 className="font-[family-name:var(--font-space-grotesk)] font-semibold text-[1.125rem] text-[#173B68] mt-7 mb-2">
      {children}
    </h3>
  ),
  ul: ({ children }: { children?: React.ReactNode }) => (
    <ul className="list-disc list-outside pl-5 space-y-2 text-[#1A1A1A]/75">{children}</ul>
  ),
  ol: ({ children }: { children?: React.ReactNode }) => (
    <ol className="list-decimal list-outside pl-5 space-y-2 text-[#1A1A1A]/75">{children}</ol>
  ),
  li: ({ children }: { children?: React.ReactNode }) => (
    <li className="text-[17px] leading-[1.78]">{children}</li>
  ),
  strong: ({ children }: { children?: React.ReactNode }) => (
    <strong className="font-semibold text-[#1A1A1A]">{children}</strong>
  ),
  a: ({ href, children }: { href?: string; children?: React.ReactNode }) => (
    <a
      href={href}
      className="text-[#173B68] underline underline-offset-2 hover:no-underline"
    >
      {children}
    </a>
  ),
  blockquote: ({ children }: { children?: React.ReactNode }) => (
    <blockquote className="border-l-2 border-[#E63900] pl-5 italic text-[#1A1A1A]/60">
      {children}
    </blockquote>
  ),
};

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = findConseil(slug);
  if (!article) notFound();

  const content = getConseilContent(article.slug);
  const headings = extractHeadings(content);
  const [firstHalf, secondHalf] = splitAtMidHeading(content);
  const articleUrl = `https://qualitydiag.fr/conseils/${article.slug}`;

  const related = [
    ...conseils.filter(
      (c) => c.slug !== article.slug && c.categorie === article.categorie,
    ),
    ...conseils.filter(
      (c) => c.slug !== article.slug && c.categorie !== article.categorie,
    ),
  ].slice(0, 3);

  const titleShort =
    article.titre.length > 48
      ? article.titre.slice(0, 48).trimEnd() + "…"
      : article.titre;

  return (
    <div className="bg-[#F4F3EF] min-h-screen">
      <JsonLd data={articleLd(article)} />
      <JsonLd
        data={breadcrumb([
          { name: "Accueil", url: "/" },
          { name: "Conseils", url: "/conseils" },
          { name: article.titre, url: `/conseils/${article.slug}` },
        ])}
      />

      {/* ── HEADER ÉDITORIAL ENCADRÉ ─────────────────────────── */}
      <section className="border-b border-[#1A1A1A]">
        <div className="qd-container py-0">

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 px-0 py-3 border-b border-[#1A1A1A]">
            <nav
              aria-label="Fil d'Ariane"
              className="flex items-center gap-1.5 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[#1A1A1A]/40"
            >
              <Link
                href="/"
                className="hover:text-[#173B68] transition-colors"
              >
                Accueil
              </Link>
              <ChevronRight className="h-3 w-3 opacity-40" />
              <Link
                href="/conseils"
                className="hover:text-[#173B68] transition-colors"
              >
                Conseils
              </Link>
              <ChevronRight className="h-3 w-3 opacity-40" />
              <span className="text-[#1A1A1A]/60 max-w-[200px] truncate">
                {titleShort}
              </span>
            </nav>
            <span className="hidden sm:block h-3 w-px bg-[#1A1A1A]/15" />
            <time
              dateTime={article.dateIso}
              className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[#1A1A1A]/40"
            >
              {article.date}
            </time>
            <span className="hidden sm:block h-3 w-px bg-[#1A1A1A]/15" />
            <span className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[#E63900] font-semibold">
              {article.categorie}
            </span>
            <span className="hidden sm:block h-3 w-px bg-[#1A1A1A]/15" />
            <span className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[#1A1A1A]/40">
              {article.tempsLecture} de lecture
            </span>
          </div>

          {/* 2 zones : image 25% | titre+chapô 75% */}
          <div className="lg:grid lg:grid-cols-[25%_75%]">
            {article.image ? (
              <div className="relative aspect-[4/3] overflow-hidden border-b border-[#1A1A1A] lg:border-b-0 lg:border-r lg:border-[#1A1A1A]">
                <Image
                  src={article.image}
                  alt={
                    article.altImage ??
                    `Illustration ${article.categorie} — ${article.titre}`
                  }
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 25vw"
                  priority
                />
              </div>
            ) : (
              <div className="hidden lg:block border-r border-[#1A1A1A] bg-[#173B68]/6 relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[#173B68]/30">
                    {article.categorie}
                  </span>
                </div>
              </div>
            )}

            <div className="flex flex-col justify-center px-8 py-10 lg:px-14 lg:py-14">
              <h1 className="font-[family-name:var(--font-space-grotesk)] text-[clamp(1.75rem,3.5vw,3rem)] font-bold text-[#1A1A1A] leading-[1.07] tracking-tight">
                {article.titre}
              </h1>
              <p className="mt-5 text-[18px] leading-relaxed text-[#1A1A1A]/55 max-w-2xl">
                {article.extrait}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CORPS 2 COLONNES ─────────────────────────────────── */}
      <div className="qd-container py-0">
        <div className="lg:grid lg:grid-cols-[28%_72%] border-t-0">

          {/* SIDEBAR GAUCHE */}
          <aside className="hidden lg:block border-r border-[#1A1A1A]">
            <div className="sticky top-28 p-8 space-y-10">

              {/* Sommaire */}
              {headings.length > 0 && <ArticleToc headings={headings} />}

              {/* Partager */}
              <div>
                <p className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[#1A1A1A]/40 mb-4">
                  PARTAGER
                </p>
                <ArticleShareButtons url={articleUrl} title={article.titre} />
              </div>

              {/* Mini CTA */}
              <div className="border border-[#1A1A1A] p-5">
                <p className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[#1A1A1A]/50 mb-2">
                  Un projet dans le 77 ?
                </p>
                <p className="text-[13px] text-[#1A1A1A]/60 leading-relaxed mb-5">
                  Diagnostic immobilier en Seine-et-Marne, disponible sous 24h.
                </p>
                <Link
                  href="/devis"
                  className="flex items-center justify-center gap-2 bg-[#E63900] text-[#F4F3EF] px-4 py-3 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] hover:bg-[#c23000] transition-colors w-full"
                >
                  OBTENIR MON DEVIS →
                </Link>
              </div>
            </div>
          </aside>

          {/* CONTENU PRINCIPAL */}
          <article className="py-12 px-6 lg:px-12 min-w-0">

            {/* Première moitié */}
            <div className="max-w-[68ch] space-y-5">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={mdComponents}
              >
                {firstHalf}
              </ReactMarkdown>
            </div>

            {/* Encart CTA contextuel mid-article */}
            <div className="border border-[#1A1A1A] bg-[#173B68] my-12 p-8 lg:p-10">
              <p className="font-[family-name:var(--font-space-grotesk)] font-bold text-[1.25rem] text-[#F4F3EF] leading-snug mb-3">
                Votre logement est classé F ou G ?
              </p>
              <p className="text-[15px] text-[#F4F3EF]/70 leading-relaxed mb-7 max-w-lg">
                Obtenez votre DPE ou Audit énergétique sous 24h en
                Seine-et-Marne. Diagnostiqueurs certifiés COFRAC, intervention
                rapide dans le 77.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/devis"
                  className="inline-flex items-center gap-2 bg-[#E63900] text-[#F4F3EF] px-6 py-3 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] hover:bg-[#c23000] transition-colors"
                >
                  DEMANDER UN DEVIS →
                </Link>
                <a
                  href="tel:0160434829"
                  className="font-[family-name:var(--font-plex-mono)] text-[13px] text-[#F4F3EF]/60 hover:text-[#F4F3EF] transition-colors tracking-wide"
                >
                  01 60 43 48 29
                </a>
              </div>
            </div>

            {/* Deuxième moitié */}
            {secondHalf && (
              <div className="max-w-[68ch] space-y-5">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={mdComponents}
                >
                  {secondHalf}
                </ReactMarkdown>
              </div>
            )}

            {/* Avertissement légal */}
            <div className="mt-14 max-w-[68ch] border-l-2 border-[#173B68] bg-[#173B68]/5 px-5 py-4">
              <p className="text-[13px] text-[#1A1A1A]/55 leading-relaxed">
                Cet article est à vocation pédagogique et ne remplace pas
                l&apos;analyse réglementaire d&apos;un diagnostiqueur certifié.
                Pour une situation précise, le cabinet reste à votre
                disposition.
              </p>
            </div>
          </article>
        </div>
      </div>

      {/* ── VOTE + AUTEUR ─────────────────────────────────────── */}
      <section className="border-t border-[#1A1A1A]">
        <div className="qd-container py-0">
          <div className="lg:grid lg:grid-cols-[28%_72%]">
            <div className="hidden lg:block border-r border-[#1A1A1A]" />
            <div className="py-12 px-6 lg:px-12 space-y-10">

              <ArticleVote />

              {/* Fiche auteur */}
              <div className="border border-[#1A1A1A] flex flex-col sm:flex-row gap-0">
                <div className="sm:w-28 shrink-0 border-b border-[#1A1A1A] sm:border-b-0 sm:border-r flex items-center justify-center p-6 bg-[#1A1A1A]/3">
                  <div className="relative w-16 h-16 overflow-hidden grayscale hover:grayscale-0 transition-all duration-500">
                    <Image
                      src="/brand-qualitydiag-logo-sm.png"
                      alt="Quality'Diag — Diagnostiqueurs certifiés"
                      fill
                      className="object-contain"
                    />
                  </div>
                </div>
                <div className="p-6 flex flex-col gap-2">
                  <p className="font-[family-name:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.25em] text-[#1A1A1A]/35">
                    AUTEUR
                  </p>
                  <p className="font-[family-name:var(--font-space-grotesk)] font-bold text-[#1A1A1A] text-[1rem]">
                    L&apos;équipe Quality&apos;Diag
                  </p>
                  <p className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[#E63900]">
                    Diagnostiqueurs certifiés COFRAC
                  </p>
                  <p className="mt-1 text-[14px] text-[#1A1A1A]/55 leading-relaxed max-w-lg">
                    Experts en diagnostic immobilier en Seine-et-Marne (77),
                    nos diagnostiqueurs accompagnent vendeurs, bailleurs et
                    propriétaires dans toutes leurs obligations réglementaires —
                    DPE, amiante, plomb, électricité, gaz, Carrez et bien plus.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── ARTICLES LIÉS ─────────────────────────────────────── */}
      {related.length > 0 && (
        <section className="border-t border-[#1A1A1A]">
          <div className="qd-container py-0">

            {/* En-tête section */}
            <div className="flex items-center justify-between py-5 border-b border-[#1A1A1A]">
              <h2 className="font-[family-name:var(--font-space-grotesk)] font-bold text-[#1A1A1A] text-xl uppercase tracking-tight">
                Articles liés
              </h2>
              <Link
                href="/conseils"
                className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[#1A1A1A]/40 hover:text-[#1A1A1A] transition-colors flex items-center gap-1.5"
              >
                TOUS LES ARTICLES →
              </Link>
            </div>

            {/* Grille jointive */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y divide-[#1A1A1A] sm:divide-y-0 sm:divide-x sm:divide-[#1A1A1A]">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/conseils/${r.slug}`}
                  className="group flex flex-col border-b border-[#1A1A1A] last:border-b-0 sm:last:border-b sm:border-b lg:last:border-b-0"
                >
                  {/* Image */}
                  <div className="relative aspect-[16/9] overflow-hidden border-b border-[#1A1A1A] bg-[#173B68]/8">
                    {r.image ? (
                      <Image
                        src={r.image}
                        alt={
                          r.altImage ??
                          `Illustration ${r.categorie} — ${r.titre}`
                        }
                        fill
                        className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[#173B68]/30">
                          {r.categorie}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Contenu */}
                  <div className="flex flex-col gap-3 p-6 grow">
                    <div className="flex items-center gap-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em]">
                      <span className="text-[#E63900]">{r.categorie}</span>
                      <span className="text-[#1A1A1A]/25">•</span>
                      <time className="text-[#1A1A1A]/40">{r.date}</time>
                    </div>
                    <h3 className="font-[family-name:var(--font-space-grotesk)] font-bold text-[#1A1A1A] text-[1.0625rem] leading-snug">
                      {r.titre}
                    </h3>
                    <p className="text-[13px] text-[#1A1A1A]/55 leading-relaxed line-clamp-2">
                      {r.extrait}
                    </p>
                    <span className="mt-auto pt-2 font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[#E63900] flex items-center gap-1 group-hover:gap-2.5 transition-all duration-200">
                      LIRE L&apos;ARTICLE ↗
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── TICKER ───────────────────────────────────────────── */}
      <div className="border-t border-[#1A1A1A] bg-[#173B68] py-3">
        <MonoMarquee
          items={categoriesTicker}
          speed={35}
          className="text-[11px] uppercase tracking-[0.2em] text-white/60"
        />
      </div>
    </div>
  );
}

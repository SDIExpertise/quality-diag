interface Partner {
  name: string;
  subtitle?: string;
}

interface PartnersStripProps {
  label?: string;
  partners?: Partner[];
  footnote?: string;
  className?: string;
}

const DEFAULT_PARTNERS: Partner[] = [
  { name: 'COFRAC', subtitle: 'Accréditation' },
  { name: 'BUREAU VERITAS', subtitle: 'Certification' },
  { name: 'GALIAN', subtitle: 'Assurance RCP' },
  { name: 'SDI EXPERTISE', subtitle: 'Groupe' },
  { name: 'CDI-FNAIM', subtitle: 'Chambre' },
];

export function PartnersStrip({
  label = 'Partenaires & Certifications',
  partners = DEFAULT_PARTNERS,
  footnote = 'Diagnostics réalisés conformément à la réglementation française, avec certification de personnes obligatoire (COFRAC), assurance Responsabilité Civile Professionnelle et affiliation au groupe SDI Expertise.',
  className = '',
}: PartnersStripProps) {
  return (
    <section className={`qd-bg-paper border-t border-[var(--color-border)] ${className}`}>
      <div className="qd-container py-10 lg:py-14">
        <div className="flex flex-col lg:flex-row lg:items-stretch gap-6 lg:gap-0">
          <div className="lg:pr-8 lg:border-r lg:border-dashed lg:border-[var(--color-border)] lg:min-w-[160px] flex items-center">
            <span className="qd-nav-item opacity-70">{label}</span>
          </div>

          <ul className="flex-1 flex flex-wrap items-stretch gap-x-0 gap-y-6 lg:flex-nowrap lg:justify-between lg:gap-0">
            {partners.map((p, i) => (
              <li
                key={p.name}
                className={`flex-1 min-w-[140px] flex flex-col items-center justify-center text-center px-4 lg:px-6 ${
                  i > 0 ? 'lg:border-l lg:border-dashed lg:border-[var(--color-border)]' : ''
                }`}
              >
                <span className="font-[family-name:var(--font-space-grotesk)] text-base lg:text-lg font-semibold tracking-tight text-[var(--color-brand-blue)]">
                  {p.name}
                </span>
                {p.subtitle && (
                  <span className="qd-nav-item mt-2 opacity-60 text-[10px]">
                    {p.subtitle}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {footnote && (
          <p className="mt-8 pt-6 border-t border-dashed border-[var(--color-border)] font-[family-name:var(--font-plex-mono)] text-[11px] uppercase tracking-[0.1em] leading-relaxed text-[var(--color-ink-muted)] max-w-4xl">
            {footnote}
          </p>
        )}
      </div>
    </section>
  );
}

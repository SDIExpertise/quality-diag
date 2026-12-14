type Props = {
  className?: string
}

/**
 * Coupe architecturale d'une maison avec annotations techniques et
 * marqueurs de diagnostic. Palette : bleu ardoise pour la structure,
 * rouge terre pour les points de contrôle, violet pour les détails
 * secondaires. Rendu en SVG pour rester scalable et lisible.
 */
export function BuildingIllustration({ className = '' }: Props) {
  const blue = '#24496A'
  const red = '#C65358'
  const purple = '#78658F'
  const muted = '#686C72'
  const paper = '#F3F1EC'

  return (
    <svg
      viewBox="0 0 520 540"
      role="img"
      aria-label="Coupe architecturale d'une maison avec repères techniques"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Grille blueprint */}
      <defs>
        <pattern id="bp-grid" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke={blue} strokeOpacity="0.07" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="520" height="540" fill="url(#bp-grid)" />

      {/* Cadre de référence — passe-partout architecte */}
      <g stroke={muted} strokeOpacity="0.35" strokeWidth="0.75" fill="none">
        <rect x="24" y="24" width="472" height="492" />
        <rect x="32" y="32" width="456" height="476" strokeDasharray="2 3" />
      </g>

      {/* Cartouche technique */}
      <g fontFamily="var(--font-plex-mono), monospace" fontSize="9" fill={muted} letterSpacing="1.5">
        <text x="40" y="56" fontWeight="500">COUPE AA · ÉCH. 1:100</text>
        <text x="40" y="500" fill={muted} opacity="0.7">N°</text>
        <text x="58" y="500" fill={red} fontWeight="500">001</text>
        <text x="408" y="500" textAnchor="start">QUALITYDIAG · 2026</text>
      </g>

      {/* Sol */}
      <line x1="40" y1="440" x2="480" y2="440" stroke={blue} strokeWidth="1.5" />
      <g stroke={blue} strokeWidth="0.75" strokeOpacity="0.5">
        {Array.from({ length: 22 }).map((_, i) => (
          <line key={i} x1={50 + i * 20} y1="440" x2={42 + i * 20} y2="452" />
        ))}
      </g>

      {/* Façade de la maison */}
      <g fill="none" stroke={blue} strokeWidth="1.5">
        {/* Volume principal */}
        <path d="M 120 440 L 120 260 L 260 170 L 400 260 L 400 440 Z" />
        {/* Ligne de plancher */}
        <line x1="120" y1="340" x2="400" y2="340" />
        {/* Mur intérieur */}
        <line x1="260" y1="440" x2="260" y2="340" strokeOpacity="0.5" strokeDasharray="3 3" />
        {/* Toiture — faîtage */}
        <line x1="120" y1="260" x2="400" y2="260" strokeOpacity="0.4" strokeDasharray="2 2" />
      </g>

      {/* Toiture — tuiles */}
      <g stroke={blue} strokeWidth="0.6" strokeOpacity="0.4">
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={`r${i}`} x1={130 + i * 16} y1={440 - (440 - (260 - 90 + i * 11))} x2="" y2="" />
        ))}
      </g>

      {/* Fenêtres */}
      <g fill="none" stroke={blue} strokeWidth="1.25">
        <rect x="150" y="365" width="45" height="55" />
        <line x1="172.5" y1="365" x2="172.5" y2="420" />
        <line x1="150" y1="392.5" x2="195" y2="392.5" />

        <rect x="325" y="365" width="45" height="55" />
        <line x1="347.5" y1="365" x2="347.5" y2="420" />
        <line x1="325" y1="392.5" x2="370" y2="392.5" />

        <rect x="150" y="285" width="45" height="40" />
        <line x1="172.5" y1="285" x2="172.5" y2="325" />

        <rect x="325" y="285" width="45" height="40" />
        <line x1="347.5" y1="285" x2="347.5" y2="325" />
      </g>

      {/* Porte */}
      <g fill="none" stroke={blue} strokeWidth="1.25">
        <rect x="240" y="370" width="40" height="70" />
        <line x1="260" y1="370" x2="260" y2="440" strokeOpacity="0.5" strokeDasharray="2 2" />
      </g>

      {/* Cheminée */}
      <g fill="none" stroke={blue} strokeWidth="1.25">
        <rect x="325" y="195" width="18" height="40" />
      </g>

      {/* ───── Marqueurs de diagnostic ───── */}

      {/* DPE — enveloppe thermique */}
      <g>
        <circle cx="400" cy="300" r="7" fill={paper} stroke={red} strokeWidth="1.5" />
        <circle cx="400" cy="300" r="2.5" fill={red} />
        <line x1="407" y1="300" x2="456" y2="300" stroke={red} strokeWidth="0.75" />
        <text x="460" y="297" fontFamily="var(--font-plex-mono), monospace" fontSize="9" fill={red} letterSpacing="1">
          DPE
        </text>
        <text x="460" y="309" fontFamily="var(--font-plex-mono), monospace" fontSize="8" fill={muted} letterSpacing="0.5">
          Enveloppe
        </text>
      </g>

      {/* Électricité */}
      <g>
        <circle cx="347.5" cy="305" r="7" fill={paper} stroke={red} strokeWidth="1.5" />
        <circle cx="347.5" cy="305" r="2.5" fill={red} />
        <line x1="347.5" y1="298" x2="347.5" y2="245" stroke={red} strokeWidth="0.75" />
        <text x="332" y="240" fontFamily="var(--font-plex-mono), monospace" fontSize="9" fill={red} letterSpacing="1">
          ÉLECTRICITÉ
        </text>
      </g>

      {/* Gaz / chaudière */}
      <g>
        <circle cx="200" cy="395" r="7" fill={paper} stroke={red} strokeWidth="1.5" />
        <circle cx="200" cy="395" r="2.5" fill={red} />
        <line x1="193" y1="395" x2="80" y2="395" stroke={red} strokeWidth="0.75" />
        <text x="40" y="390" fontFamily="var(--font-plex-mono), monospace" fontSize="9" fill={red} letterSpacing="1">
          GAZ
        </text>
        <text x="40" y="402" fontFamily="var(--font-plex-mono), monospace" fontSize="8" fill={muted} letterSpacing="0.5">
          Installation
        </text>
      </g>

      {/* Amiante — combles */}
      <g>
        <circle cx="260" cy="220" r="7" fill={paper} stroke={red} strokeWidth="1.5" />
        <circle cx="260" cy="220" r="2.5" fill={red} />
        <line x1="260" y1="213" x2="260" y2="145" stroke={red} strokeWidth="0.75" />
        <text x="235" y="138" fontFamily="var(--font-plex-mono), monospace" fontSize="9" fill={red} letterSpacing="1">
          AMIANTE
        </text>
      </g>

      {/* Surface — loi Carrez */}
      <g>
        <circle cx="260" cy="390" r="7" fill={paper} stroke={purple} strokeWidth="1.5" />
        <circle cx="260" cy="390" r="2.5" fill={purple} />
        <line x1="267" y1="390" x2="300" y2="480" stroke={purple} strokeWidth="0.75" />
        <text x="302" y="485" fontFamily="var(--font-plex-mono), monospace" fontSize="9" fill={purple} letterSpacing="1">
          CARREZ
        </text>
      </g>

      {/* Cotations latérales */}
      <g stroke={muted} strokeOpacity="0.55" strokeWidth="0.75" fill="none">
        <line x1="70" y1="440" x2="70" y2="170" />
        <line x1="66" y1="440" x2="74" y2="440" />
        <line x1="66" y1="170" x2="74" y2="170" />
        <line x1="66" y1="260" x2="74" y2="260" />
      </g>
      <g fontFamily="var(--font-plex-mono), monospace" fontSize="9" fill={muted} letterSpacing="1">
        <text x="48" y="220" transform="rotate(-90 48 220)">R+1</text>
        <text x="48" y="400" transform="rotate(-90 48 400)">RDC</text>
      </g>

      {/* Base cotation horizontale */}
      <g stroke={muted} strokeOpacity="0.55" strokeWidth="0.75" fill="none">
        <line x1="120" y1="462" x2="400" y2="462" />
        <line x1="120" y1="458" x2="120" y2="466" />
        <line x1="400" y1="458" x2="400" y2="466" />
      </g>
      <text
        x="260"
        y="477"
        textAnchor="middle"
        fontFamily="var(--font-plex-mono), monospace"
        fontSize="9"
        fill={muted}
        letterSpacing="1"
      >
        9,80 m
      </text>
    </svg>
  )
}

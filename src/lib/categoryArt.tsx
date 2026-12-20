import type { ReactNode } from "react";

/** Dessins au trait (couverture des catégories). Cadre 200×118, traits crème sur le dégradé de la tuile. */
const P = {
  fill: "rgba(255,255,255,.17)",
  stroke: "rgba(255,255,255,.92)",
  strokeWidth: 2.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
const L = { ...P, fill: "none" };

const ART: Record<string, ReactNode> = {
  // Entrées : petits bols de mezze + olives
  entrees: (
    <g>
      <path {...P} d="M40 62H98C98 80 86 88 69 88C52 88 40 80 40 62Z" />
      <ellipse {...L} cx="69" cy="62" rx="29" ry="5.5" />
      <path {...L} d="M52 56Q69 44 86 56" />
      <path {...P} d="M108 70H152C152 83 143 90 130 90C117 90 108 83 108 70Z" />
      <ellipse {...L} cx="130" cy="70" rx="22" ry="4.5" />
      <circle {...P} cx="121" cy="58" r="5" />
      <circle {...P} cx="134" cy="54" r="5" />
      <circle {...P} cx="146" cy="60" r="5" />
      <path {...L} d="M68 32q-4 6 0 10M80 28q-4 6 0 10" />
    </g>
  ),
  // Plats : assiette, fourchette, couteau
  plats: (
    <g>
      <circle {...P} cx="100" cy="60" r="35" />
      <circle {...L} cx="100" cy="60" r="23" />
      <path {...L} d="M47 28v24M53 28v24M59 28v24M47 52q6 9 12 0M53 52V92" />
      <path {...P} d="M153 28C163 40 163 56 153 66V92M153 28V66" />
      <path {...L} d="M90 56q10-10 20 0" />
    </g>
  ),
  // Pains & pâtisseries : miche + épi
  "pains-patisseries": (
    <g>
      <path {...P} d="M42 76C38 48 70 32 100 32C130 32 162 48 158 76Q158 90 144 90H56Q42 90 42 76Z" />
      <path {...L} d="M74 46l10 26M98 40l10 30M122 46l10 26" />
      <path {...L} d="M168 30V70" />
      <path {...P} d="M168 38q-9-3-9-11 8 1 9 11zM168 38q9-3 9-11-8 1-9 11zM168 52q-9-3-9-11 8 1 9 11zM168 52q9-3 9-11-8 1-9 11z" />
    </g>
  ),
  // Sauces : bouteille + bol avec cuillère
  sauces: (
    <g>
      <path {...P} d="M40 92V60Q40 52 49 48V32H67V48Q76 52 76 60V92Z" />
      <rect {...L} x="46" y="62" width="24" height="16" rx="3" />
      <path {...P} d="M100 72H158C158 90 144 98 129 98C114 98 100 90 100 72Z" />
      <ellipse {...L} cx="129" cy="72" rx="29" ry="5.5" />
      <path {...L} d="M124 44L146 70" />
      <ellipse {...P} cx="121" cy="41" rx="8" ry="5" transform="rotate(48 121 41)" />
      <path {...P} d="M117 56q0 9-5 11-5-2-5-8c0-6 5-7 10-3z" />
    </g>
  ),
  // Quotidien : casserole fumante + soleil
  quotidien: (
    <g>
      <circle {...P} cx="152" cy="36" r="13" />
      <path {...L} d="M152 12v6M152 54v6M128 36h6M170 36h6M135 19l4 4M165 49l4 4M169 19l-4 4M139 49l-4 4" />
      <path {...P} d="M50 62H128V90Q128 98 120 98H58Q50 98 50 90Z" />
      <path {...L} d="M50 70H38M128 70H140" />
      <path {...P} d="M54 62Q89 40 124 62" />
      <circle {...P} cx="89" cy="46" r="4" />
      <path {...L} d="M72 36q-5 6 0 12M104 36q-5 6 0 12" />
    </g>
  ),
  // Boissons : verre, paille, citron
  boissons: (
    <g>
      <path {...P} d="M68 34H128L120 94Q119 99 113 99H83Q77 99 76 94Z" />
      <path {...L} d="M72 54H124" />
      <path {...L} d="M108 18L118 66" />
      <circle {...P} cx="140" cy="40" r="15" />
      <circle {...L} cx="140" cy="40" r="9" />
      <path {...L} d="M140 31v18M131 40h18M134 34l12 12M146 34L134 46" />
      <circle {...L} cx="92" cy="72" r="3" />
      <circle {...L} cx="104" cy="82" r="3" />
    </g>
  ),
  // Française : tour Eiffel
  francaise: (
    <g>
      <path {...P} d="M100 14L93 54L78 100H91L100 84L109 100H122L107 54Z" />
      <path {...L} d="M94 46H106M90 62H110M85 78H115M100 6V14" />
      <path {...L} d="M91 100Q100 76 109 100" />
      <path {...L} d="M40 100H160" />
    </g>
  ),
  // Séfarade : tajine
  sefarade: (
    <g>
      <path {...P} d="M44 88H156L146 100H54Z" />
      <path {...P} d="M58 88C58 62 86 54 100 30C114 54 142 62 142 88Z" />
      <circle {...P} cx="100" cy="24" r="6" />
      <path {...L} d="M78 74q22-8 44 0" />
      <path {...L} d="M164 40q-6 8 0 16M176 34q-6 8 0 16" />
    </g>
  ),
  // Ashkénaze : 'hallah tressée
  ashkenaze: (
    <g>
      <path {...P} d="M40 70C40 48 68 38 100 38C132 38 160 48 160 70C160 86 132 94 100 94C68 94 40 86 40 70Z" />
      <path {...L} d="M66 44C78 58 78 72 68 90M88 40C100 56 100 74 90 94M110 40C122 56 122 74 112 94M132 44C142 58 142 72 134 90" />
      <path {...L} d="M60 66h.1M122 62h.1M146 70h.1M82 78h.1M104 52h.1" strokeWidth="4" />
    </g>
  ),
  // Moyen-Orient : houmous, pois chiches, pita
  "moyen-orient": (
    <g>
      <path {...P} d="M52 64C52 88 74 98 100 98C126 98 148 88 148 64Z" />
      <ellipse {...P} cx="100" cy="64" rx="48" ry="14" />
      <path {...L} d="M64 64Q100 52 136 64" />
      <circle {...L} cx="88" cy="62" r="3.5" />
      <circle {...L} cx="106" cy="66" r="3.5" />
      <circle {...L} cx="120" cy="61" r="3.5" />
      <path {...P} d="M142 52Q166 24 178 46Q170 62 142 52Z" />
      <path {...L} d="M22 52Q34 28 52 46" />
    </g>
  ),
  // Asiatique : bol de nouilles + baguettes
  asiatique: (
    <g>
      <path {...P} d="M46 66H154C154 88 132 98 100 98C68 98 46 88 46 66Z" />
      <path {...L} d="M58 66Q68 52 80 66T104 66T128 66T146 66" />
      <path {...L} d="M112 14L152 64M126 12L162 54" />
      <path {...L} d="M78 40q-5 6 0 12M94 34q-5 6 0 12" />
    </g>
  ),
  // Professionnelle : toque de chef
  professionnelle: (
    <g>
      <path {...P} d="M62 72C44 72 40 48 60 44C62 28 88 22 100 34C112 22 138 28 140 44C160 48 156 72 138 72Z" />
      <path {...P} d="M64 72V96H136V72" />
      <path {...L} d="M84 72V96M116 72V96" />
    </g>
  ),
  // Autre : fouet
  autre: (
    <g>
      <ellipse {...P} cx="100" cy="46" rx="22" ry="32" />
      <ellipse {...L} cx="100" cy="46" rx="9" ry="32" />
      <path {...L} d="M80 56Q100 66 120 56M82 36Q100 46 118 36" />
      <path {...P} d="M94 78H106L108 104Q100 108 92 104Z" />
    </g>
  ),
};

export function categoryArt(slug: string): ReactNode {
  const g = ART[slug];
  if (!g) return null;
  return (
    <svg className="cart" viewBox="0 0 200 118" preserveAspectRatio="xMidYMid meet" aria-hidden>
      {g}
    </svg>
  );
}

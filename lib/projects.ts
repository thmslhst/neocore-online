/* Source unique des projets — consommée par la section Archive de l'accueil,
   l'index /archive et les pages /archive/[slug]. */

export type CategoryId = 'creation' | 'scenographie' | 'atelier'

export type Category = {
  id: CategoryId
  /* label affiché dans les filtres et le fil d'ariane */
  label: string
  /* mention secondaire — le brief client distingue « event signature » */
  tag?: string
  idx: string
}

export const CATEGORIES: Category[] = [
  { id: 'creation', label: 'Création artistique', tag: 'Event signature', idx: '01' },
  { id: 'scenographie', label: 'Scénographie', idx: '02' },
  { id: 'atelier', label: 'Atelier', idx: '03' },
]

export function categoryOf(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id)!
}

export type MediaKind = 'photo' | 'video' | 'croquis'

export type Media = {
  kind: MediaKind
  src: string
  alt: string
  /* vidéo uniquement — image affichée avant lecture */
  poster?: string
  /* format d'affichage dans la planche ; 'wide' occupe deux colonnes */
  span?: 'wide'
}

export type Credit = { role: string; name: string }

export type Project = {
  slug: string
  title: string
  category: CategoryId
  year: string
  /* TODO client : dates exactes à confirmer (le brief demande les dates) */
  dates: string
  venue: string
  city: string
  /* accroche courte — carte de l'accueil et de l'index */
  summary: string
  /* corps de la description — un paragraphe par entrée */
  description: string[]
  credits: Credit[]
  link?: { label: string; href: string }
  cover: string
  media: Media[]
  /* étiquette « numéro de plan » dans le coin de la vignette */
  frame: string
}

export const PROJECTS: Project[] = [
  {
    slug: 'en-core',
    title: 'en_CORE',
    category: 'creation',
    year: '2025',
    dates: '2025',
    venue: "L'Envers de la Fête",
    city: 'Lille',
    summary:
      "en_CORE met en lumière un espace souvent invisible : la régie. Lieu de création technique et artistique, elle devient ici le centre de l'expérience visuelle.",
    description: [
      "en_CORE met en lumière un espace souvent invisible : la régie. Lieu de création technique et artistique, elle devient ici le centre de l'expérience visuelle.",
      "En retournant le dispositif — ce qui servait à éclairer devient l'objet éclairé — l'installation expose la machinerie du spectacle comme une pièce archéologique : câbles, consoles, faisceaux et interfaces sont étudiés pour eux-mêmes, hors de leur fonction.",
    ],
    credits: [
      { role: 'Création', name: 'neocore' },
      { role: 'Installation', name: 'neocore' },
    ],
    cover: '/assets/archive/en_core.JPG',
    media: [
      { kind: 'photo', src: '/assets/archive/en_core.JPG', alt: 'en_CORE — vue de la régie mise en lumière', span: 'wide' },
    ],
    frame: 'en_core.JPG',
  },
  {
    slug: 'echo-0',
    title: 'ECHO [0]',
    category: 'creation',
    year: '2025',
    dates: '2025',
    venue: 'La Nuit des Bassins',
    city: 'Arras',
    summary:
      "Une installation interactive qui questionne la place que nous accordons à l'information et la manière dont elle façonne nos choix.",
    description: [
      "Une installation interactive qui questionne la place que nous accordons à l'information : comment elle façonne nos choix, comment la désinformation altère nos perceptions, et comment nos outils — réseaux sociaux, IA, algorithmes — transforment la vérité en matière malléable.",
      "Le visiteur entre dans une boucle : son propre signal est capté, déformé, réémis. Ce qui revient n'est plus tout à fait ce qui a été dit. L'écho devient le sujet.",
    ],
    credits: [
      { role: 'Création', name: 'neocore' },
      { role: 'Installation', name: 'neocore' },
    ],
    cover: '/assets/archive/echo0.png',
    media: [
      { kind: 'photo', src: '/assets/archive/echo0.png', alt: 'ECHO [0] — installation interactive', span: 'wide' },
    ],
    frame: 'echo0.png',
  },
  {
    slug: 're-set',
    title: 'RE:SET',
    category: 'scenographie',
    year: '2025',
    dates: '2025',
    venue: 'Le Flow',
    city: 'Lille',
    summary:
      "Dans un univers post-technologique, la Grande Salle du FLOW devient un espace en transition : les technologies défaillantes laissent place à la nature.",
    description: [
      "Dans un univers post-technologique, la Grande Salle du FLOW devient un espace en transition : un lieu où les technologies défaillantes laissent place à la nature et où l'expérience de la soirée devient une forme de libération.",
      "La scénographie travaille la panne comme matériau — écrans morts, structures reprises par le végétal, lumière qui cède. La ruine n'est pas décor : c'est l'état vers lequel la salle glisse pendant la nuit.",
    ],
    credits: [
      { role: 'Scénographie', name: 'neocore' },
      { role: 'Event', name: 'Le Flow' },
    ],
    cover: '/assets/archive/reset.jpg',
    media: [
      { kind: 'photo', src: '/assets/archive/reset.jpg', alt: 'RE:SET — scénographie de la Grande Salle du FLOW', span: 'wide' },
    ],
    frame: 'reset.jpg',
  },
]

export function projectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug)
}

/* Ordre de lecture de l'archive — sert aussi à la navigation précédent/suivant. */
export function neighbours(slug: string): { prev?: Project; next?: Project } {
  const i = PROJECTS.findIndex((p) => p.slug === slug)
  if (i < 0) return {}
  return { prev: PROJECTS[i - 1], next: PROJECTS[i + 1] }
}

export const CONTACT_EMAIL = 'contact@neocore.org'

/* Le brief demande un lien mail par projet pour recevoir dossier de presse,
   fiche technique, etc. — sujet et corps pré-remplis. */
export function pressMailto(p: Project): string {
  const subject = `[neocore] ${p.title} — demande de dossier`
  const body = [
    `Bonjour,`,
    ``,
    `Je souhaite recevoir la documentation du projet ${p.title} (${p.venue}, ${p.city} — ${p.dates}) :`,
    `— dossier de presse`,
    `— fiche technique`,
    `— visuels haute définition`,
    ``,
    `Structure :`,
    `Contexte :`,
    ``,
    `Merci.`,
  ].join('\n')
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

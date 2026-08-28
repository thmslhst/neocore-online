/* Formes et logique de lecture des projets. Le contenu vient de Sanity —
   voir lib/sanity/queries.ts. */

export type CategoryId = 'creation' | 'scenographie' | 'atelier'

export type Category = {
  id: CategoryId
  /* label affiché dans les filtres et le fil d'ariane */
  label: string
  idx: string
}

export type MediaKind = 'photo' | 'video' | 'croquis'

export type Media = {
  kind: MediaKind
  src: string
  alt: string
  /* vidéo uniquement — image affichée avant lecture */
  poster?: string
}

export type Credit = { role: string; name: string }

export type Project = {
  slug: string
  title: string
  category: CategoryId
  year: string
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
  coverAlt?: string
  media: Media[]
  /* étiquette « numéro de plan » dans le coin de la vignette */
  frame?: string
}

/* Les trois natures d'intervention viennent du brief : elles sont structurelles,
   pas éditoriales, et le schéma Sanity les présente en liste fermée — aucun id
   inconnu ne peut donc remonter jusqu'à categoryOf(). */
export const CATEGORIES: Category[] = [
  { id: 'creation', label: 'Création artistique', idx: '01' },
  { id: 'scenographie', label: 'Scénographie', idx: '02' },
  { id: 'atelier', label: 'Atelier', idx: '03' },
]

export function categoryOf(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id)!
}

/* Ordre de lecture de l'archive — sert aussi à la navigation précédent/suivant. */
export function neighbours(projects: Project[], slug: string): { prev?: Project; next?: Project } {
  const i = projects.findIndex((p) => p.slug === slug)
  if (i < 0) return {}
  return { prev: projects[i - 1], next: projects[i + 1] }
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

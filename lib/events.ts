/* Formes et logique de lecture des dates. Le contenu vient de Sanity —
   voir lib/sanity/queries.ts. */

export type EventEntry = {
  /* Date partielle : 'YYYY-MM-DD' | 'YYYY-MM' | 'YYYY' | '' (non consignée).
     Le brief laisse certains jours et mois à confirmer — le format les tolère
     plutôt que d'inventer une date exacte. */
  start: string
  end?: string
  title: string
  venue?: string
  city?: string
  /* production ou partenaire porté à l'affiche */
  partner?: string
  /* plateau, line-up, précision de format */
  detail?: string
}

const UNKNOWN = '··'

function parts(iso: string) {
  const [y = '', m = '', d = ''] = iso.split('-')
  return { y, m, d }
}

function full(iso: string): string {
  const { y, m, d } = parts(iso)
  return `${d || UNKNOWN}.${m || UNKNOWN}.${y || '····'}`
}

/* Lecture « relevé » : 24 → 25.07.2026, 04.07 → 09.09.2025, ··.··.2028. */
export function formatEventDate(e: EventEntry): string {
  if (!e.end || e.end === e.start) return full(e.start)
  const a = parts(e.start)
  const b = parts(e.end)
  if (a.y === b.y && a.d && b.d) {
    return a.m === b.m
      ? `${a.d} → ${b.d}.${a.m}.${a.y}`
      : `${a.d}.${a.m} → ${b.d}.${b.m}.${a.y}`
  }
  return `${full(e.start)} → ${full(e.end)}`
}

export function eventPlace(e: EventEntry): string {
  return [e.venue, e.city].filter(Boolean).join(' · ')
}

/* Clé comparable : un mois ou un jour manquant est poussé en fin de période,
   pour qu'une date encore à confirmer ouvre son année plutôt que de la fermer. */
function sortKey(iso: string): string {
  const { y, m, d } = parts(iso)
  return `${y}-${m || '12'}-${d || '31'}`
}

/* Le tri se fait en JS et non en GROQ : la date est partielle, et cette règle de
   remplissage n'a pas d'équivalent côté requête. */
export function sortEvents(events: EventEntry[]): EventEntry[] {
  return [...events].sort((a, b) => (sortKey(a.start) < sortKey(b.start) ? 1 : -1))
}

/* Accueil : les dates les plus fraîches. Un tri décroissant plutôt qu'un filtre
   sur la date du jour — le site est prérendu, « aujourd'hui » y serait figé à la
   date du build. */
export function latestEvents(events: EventEntry[], n: number): EventEntry[] {
  return sortEvents(events).slice(0, n)
}

export function eventsByYear(events: EventEntry[]): { year: string; events: EventEntry[] }[] {
  const groups: { year: string; events: EventEntry[] }[] = []
  for (const e of sortEvents(events)) {
    const year = e.start.slice(0, 4)
    const last = groups[groups.length - 1]
    if (last && last.year === year) last.events.push(e)
    else groups.push({ year, events: [e] })
  }
  return groups
}

export function eventKey(e: EventEntry, i: number): string {
  return `${e.start}-${e.title}-${i}`
}

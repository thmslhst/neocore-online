import type { EventEntry } from '@/lib/events'
import type { Project } from '@/lib/projects'
import { sanityFetch } from './client'

/* Les images remontent en URL d'asset : lib/image.ts y accroche les paramètres
   de largeur du CDN Sanity. */
const PROJECT_FIELDS = `
  "slug": slug.current,
  title, category, year, dates, venue, city, summary, frame, coverAlt,
  "description": coalesce(description, []),
  "credits": coalesce(credits[]{role, name}, []),
  link{label, href},
  "cover": cover.asset->url,
  "media": coalesce(media[]{
    kind, alt,
    "src": select(kind == "video" => video.asset->url, image.asset->url),
    "poster": poster.asset->url
  }, [])
`

const EVENT_FIELDS = `title, undated, start, end, venue, city, partner, detail`

type PartialDate = { year?: string; month?: string; day?: string }

/* Une date partielle ne se recompose qu'en cascade : un jour sans mois donnerait
   « 2025-04 » où 04 serait lu comme un mois. */
function toPartialISO(d?: PartialDate | null): string {
  if (!d?.year) return ''
  if (!d.month) return d.year
  if (!d.day) return `${d.year}-${d.month}`
  return `${d.year}-${d.month}-${d.day}`
}

type RawEvent = Omit<EventEntry, 'start' | 'end'> & {
  undated?: boolean
  start?: PartialDate | null
  end?: PartialDate | null
}

function toEvent(raw: RawEvent): EventEntry {
  const start = raw.undated ? '' : toPartialISO(raw.start)
  const end = raw.undated ? undefined : toPartialISO(raw.end) || undefined
  return {
    start,
    end,
    title: raw.title,
    venue: raw.venue,
    city: raw.city,
    partner: raw.partner,
    detail: raw.detail,
  }
}

export async function getProjects(): Promise<Project[]> {
  return sanityFetch<Project[]>(`*[_type == "project" && defined(slug.current)] | order(order asc) {${PROJECT_FIELDS}}`)
}

/* Les dates non consignées sont tenues à part : sortedEvents() ne les classe pas
   et la page /events les regroupe en fin de relevé. */
export async function getEvents(): Promise<{ dated: EventEntry[]; loose: EventEntry[] }> {
  const raw = await sanityFetch<RawEvent[]>(`*[_type == "event"]{${EVENT_FIELDS}}`)
  const all = raw.map(toEvent)
  return {
    dated: all.filter((e) => e.start !== ''),
    loose: all.filter((e) => e.start === ''),
  }
}

export type Emphasis = { before?: string; em?: string; after?: string }

export type Home = {
  heroLine1: string
  heroLine2: string
  manifesteLabel: string
  manifesteQuote: Emphasis
  manifesteLede: string
  manifesteMeta: { title: string; desc: string }[]
  adnLabel: string
  adnHeading: Emphasis
  pillars: { idx: string; title: string; body: string }[]
  archiveLabel: string
  archiveHeading: Emphasis
  archiveCta: string
  eventsLabel: string
  eventsHeading: Emphasis
  eventsCta: string
  contactLabel: string
  contactHeading: Emphasis
  channels: { label: string; value: string; href: string }[]
  newsletter: { label: string; placeholder: string; button: string; note: string }
}

export async function getHome(): Promise<Home> {
  const home = await sanityFetch<Home | null>(`*[_type == "home"][0]`)
  if (!home) throw new Error("Aucun document « Page d'accueil » dans Sanity — lancer scripts/seed.ts")
  return home
}

/* Import unique du contenu figé vers Sanity. Idempotent : les documents ont des
   _id déterministes, relancer le script remplace au lieu de dupliquer.
   Usage : npm run seed -- [étape…] */
import { createReadStream } from 'node:fs'
import { basename, join } from 'node:path'
import { createClient } from '@sanity/client'
import { EVENTS, LOOSE_EVENTS, PROJECTS } from './legacy-content'
import type { EventEntry } from '../lib/events'

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET
const token = process.env.SANITY_API_WRITE_TOKEN
if (!projectId || !dataset || !token) {
  throw new Error('NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET et SANITY_API_WRITE_TOKEN sont requis (.env.local)')
}

const client = createClient({ projectId, dataset, token, apiVersion: '2025-08-28', useCdn: false })

/* Un même fichier sert de couverture et de premier média — on ne le téléverse
   qu'une fois. */
const uploaded = new Map<string, string>()
async function upload(publicPath: string): Promise<string> {
  const cached = uploaded.get(publicPath)
  if (cached) return cached
  const file = join(process.cwd(), 'public', publicPath.replace(/^\//, ''))
  const asset = await client.assets.upload('image', createReadStream(file), { filename: basename(file) })
  uploaded.set(publicPath, asset._id)
  console.log(`  image ${basename(file)} → ${asset._id}`)
  return asset._id
}

const imageRef = (id: string) => ({ _type: 'image', asset: { _type: 'reference', _ref: id } })

function splitDate(iso: string) {
  if (!iso) return undefined
  const [year, month, day] = iso.split('-')
  return { _type: 'object', year, month, day }
}

async function seedProjects() {
  for (const [i, p] of PROJECTS.entries()) {
    const media = []
    for (const m of p.media) {
      media.push({
        _key: `media-${media.length}`,
        _type: 'mediaItem',
        kind: m.kind,
        alt: m.alt,
        ...(m.kind === 'video' ? {} : { image: imageRef(await upload(m.src)) }),
      })
    }
    await client.createOrReplace({
      _id: `project-${p.slug}`,
      _type: 'project',
      title: p.title,
      slug: { _type: 'slug', current: p.slug },
      order: (i + 1) * 10,
      category: p.category,
      year: p.year,
      dates: p.dates,
      venue: p.venue,
      city: p.city,
      summary: p.summary,
      description: p.description,
      credits: p.credits.map((c, n) => ({ _key: `credit-${n}`, ...c })),
      ...(p.link ? { link: p.link } : {}),
      cover: imageRef(await upload(p.cover)),
      coverAlt: p.title,
      frame: p.frame,
      media,
    })
    console.log(`projet ${p.slug}`)
  }
}

async function seedEvents() {
  const all: { e: EventEntry; undated: boolean }[] = [
    ...EVENTS.map((e: EventEntry) => ({ e, undated: false })),
    ...LOOSE_EVENTS.map((e: EventEntry) => ({ e, undated: true })),
  ]
  for (const [i, { e, undated }] of all.entries()) {
    await client.createOrReplace({
      _id: `event-${String(i).padStart(3, '0')}`,
      _type: 'event',
      title: e.title,
      undated,
      ...(undated ? {} : { start: splitDate(e.start), ...(e.end ? { end: splitDate(e.end) } : {}) }),
      ...(e.venue ? { venue: e.venue } : {}),
      ...(e.city ? { city: e.city } : {}),
      ...(e.partner ? { partner: e.partner } : {}),
      ...(e.detail ? { detail: e.detail } : {}),
    })
  }
  console.log(`${all.length} dates`)
}

const key = (prefix: string) => (o: object, i: number) => ({ _key: `${prefix}-${i}`, ...o })

async function seedHome() {
  await client.createOrReplace({
    _id: 'home',
    _type: 'home',
    heroLine1: 'Exhumons',
    heroLine2: 'le présent.',

    manifesteLabel: 'Manifeste',
    manifesteQuote: { before: 'Le numérique étudié comme', em: 'trace, ruine, mythe.', after: '' },
    manifesteLede:
      "Neocore se pense comme un laboratoire techno-archéologique: un espace où l'on observe, exhume et met en scène les vestiges du numérique contemporain — comme si notre présent technologique était déjà une civilisation passée.",
    manifesteMeta: [
      { title: 'Vision', desc: 'Interroger la place sacrée & totalisante de la technologie.' },
      { title: 'Mission', desc: 'Créer des espaces de fascination & de doute.' },
    ].map(key('meta')),

    adnLabel: 'Core ADN',
    adnHeading: { before: 'Six principes qui définissent', em: 'notre ADN.', after: '' },
    pillars: [
      { idx: '01', title: 'La lumière comme médium', body: 'Technique, sensible, symbolique. On compose avec le réel: espace, matière, temps.' },
      { idx: '02', title: 'Fascination critique', body: 'Séduire pour mieux questionner. Une critique mesurée: ni morale, ni techno-fétichisme.' },
      { idx: '03', title: 'Exigence artistique', body: 'Une signature forte et précise — jamais une simple démonstration technique.' },
      { idx: '04', title: 'Récupération & hybridation', body: "Détourner, réparer, assembler, hacker. Écrans, câbles et machines obsolètes deviennent les fragments d'un futur alternatif." },
      { idx: '05', title: 'Laboratoire culturel ouvert', body: 'On accueille, on co-produit, on partage les savoir-faire.' },
      { idx: '06', title: 'Accessibilité & transmission', body: "Diffuser largement, inviter la curiosité, rendre l'expérience lisible." },
    ].map(key('pillar')),

    archiveLabel: 'Archive',
    archiveHeading: { before: 'Une', em: 'mémoire vivante', after: 'de nos oeuvres.' },
    archiveCta: "Voir l'archive complète",
    eventsLabel: 'Events',
    eventsHeading: { before: 'Où nous', em: 'trouver.', after: '' },
    eventsCta: 'Voir toutes les dates',

    contactLabel: 'Contact',
    contactHeading: { before: 'Nous', em: 'écrire.', after: '' },
    channels: [
      { label: 'Email', value: 'contact@neocore.org', href: 'mailto:contact@neocore.org' },
      { label: 'Instagram', value: '@neocore_online', href: 'https://instagram.com/neocore_online' },
      { label: 'Pro — dossier de presse', value: 'Télécharger le DP ↗', href: '#archive' },
      { label: 'Pro — fiches techniques', value: 'Portfolio PDF ↗', href: '#archive' },
    ].map(key('channel')),
    newsletter: {
      label: 'NEWSLETTER',
      placeholder: 'votre@email.fr',
      button: "S'abonner",
      note: 'EXPOSITIONS · WORKSHOPS · EVENTS',
    },
  })
  console.log("page d'accueil")
}

async function seedPages() {
  await client.createOrReplace({
    _id: 'archivePage',
    _type: 'archivePage',
    heading: { _type: 'object', before: 'Le fonds', em: 'complet.' },
    lede: "Chaque pièce est consignée : contexte, planche visuelle, crédits et documentation technique. Filtrer par nature d'intervention.",
  })
  await client.createOrReplace({
    _id: 'eventsPage',
    _type: 'eventsPage',
    heading: { _type: 'object', before: 'Le', em: 'journal de bord.' },
    lede: '{total} dates consignées — soirées, festivals, expositions et scénographies. Les jours et lieux encore à confirmer sont notés en pointillé.',
  })
  console.log('pages archive & events')
}

async function seedSettings() {
  await client.createOrReplace({
    _id: 'settings',
    _type: 'settings',
    homeTitle: 'Neocore',
    siteDescription:
      "Neocore — collectif d'arts visuels. Laboratoire techno-archéologique : la lumière et la technologie comme médium.",
  })
  console.log('réglages du site')
}

const STEPS = { projects: seedProjects, events: seedEvents, home: seedHome, pages: seedPages, settings: seedSettings }

/* Sans argument le script réimporte tout, et écrase donc les corrections faites
   depuis dans le Studio. Nommer une étape — `npm run seed -- settings` — permet
   d'ajouter un document sans toucher au reste. */
async function main() {
  const named = process.argv.slice(2)
  for (const name of named.length ? named : Object.keys(STEPS)) {
    const step = STEPS[name as keyof typeof STEPS]
    if (!step) throw new Error(`Étape inconnue : ${name} — au choix : ${Object.keys(STEPS).join(', ')}`)
    await step()
  }
  console.log('\nTerminé.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

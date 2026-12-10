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

/* Faux projets pour éprouver les mises en page à plus de trois entrées. Ils ne
   doivent jamais atteindre production : chaque document y deviendrait une vraie
   page publique via generateStaticParams. */
function refuseProduction() {
  if (dataset === 'production') {
    throw new Error('Les fixtures ne vont pas dans le dataset production — NEXT_PUBLIC_SANITY_DATASET=development dans .env.local')
  }
}

const FIXTURES: { title: string; category: 'creation' | 'scenographie' | 'atelier'; city: string; summary: string }[] = [
  { title: 'Fixture 01', category: 'creation', city: 'Lille', summary: 'Projet de test.' },
  { title: 'Fixture 02 — un titre nettement plus long que les autres', category: 'scenographie', city: 'Roubaix', summary: "Projet de test dont l'accroche s'étend volontairement sur plusieurs lignes, pour vérifier que la vignette tient quand le client écrit plus qu'une phrase." },
  { title: 'FX_03', category: 'atelier', city: 'Arras', summary: 'Projet de test — atelier.' },
  { title: 'Fixture 04', category: 'creation', city: 'Bruxelles', summary: 'Projet de test, accroche de longueur moyenne pour une vignette ordinaire.' },
  { title: 'Fixture 05 [re:boot]', category: 'scenographie', city: 'Tourcoing', summary: 'Projet de test.' },
  { title: 'Fixture 06', category: 'atelier', city: 'Villeneuve-d’Ascq', summary: 'Projet de test, ville au nom long.' },
  { title: 'Fixture 07', category: 'creation', city: 'Gand', summary: 'Projet de test, accroche de longueur moyenne pour une vignette ordinaire.' },
  { title: 'Fixture 08 — scénographie', category: 'scenographie', city: 'Lens', summary: 'Projet de test.' },
  { title: 'Fixture 09', category: 'creation', city: 'Paris', summary: 'Projet de test, dernière entrée de la piste.' },
]

/* Réemploie les images déjà présentes dans le dataset : aucun téléversement, et
   un nettoyage qui ne laisse pas d'assets orphelins. */
async function seedFixtures() {
  refuseProduction()
  const assets = await client.fetch<string[]>(`*[_type == "sanity.imageAsset"] | order(_createdAt asc)._id`)
  if (!assets.length) throw new Error('Aucune image dans le dataset — copier production avant de lancer les fixtures')
  for (const [i, f] of FIXTURES.entries()) {
    const n = String(i + 1).padStart(2, '0')
    const cover = imageRef(assets[i % assets.length])
    await client.createOrReplace({
      _id: `fixture-${n}`,
      _type: 'project',
      title: f.title,
      slug: { _type: 'slug', current: `fixture-${n}` },
      order: 1000 + i * 10,
      category: f.category,
      year: String(2024 - (i % 4)),
      dates: String(2024 - (i % 4)),
      venue: 'Lieu de test',
      city: f.city,
      summary: f.summary,
      description: [f.summary],
      credits: [{ _key: 'credit-0', role: 'Création', name: 'Neocore' }],
      cover,
      coverAlt: f.title,
      frame: `fixture_${n}.jpg`,
      media: [{ _key: 'media-0', _type: 'mediaItem', kind: 'photo', alt: f.title, image: cover }],
    })
  }
  console.log(`${FIXTURES.length} projets fixtures`)
}

async function clearFixtures() {
  refuseProduction()
  const ids = await client.fetch<string[]>(`*[_type == "project" && _id in path("fixture-*")]._id`)
  const tx = client.transaction()
  for (const id of ids) tx.delete(id)
  await tx.commit()
  console.log(`${ids.length} projets fixtures supprimés`)
}

const STEPS = { projects: seedProjects, events: seedEvents, home: seedHome, pages: seedPages, settings: seedSettings }
const EXTRA = { fixtures: seedFixtures, 'fixtures-clear': clearFixtures }

/* Sans argument le script réimporte tout, et écrase donc les corrections faites
   depuis dans le Studio. Nommer une étape — `npm run seed -- settings` — permet
   d'ajouter un document sans toucher au reste. Les fixtures ne font jamais partie
   du lot par défaut. */
async function main() {
  const named = process.argv.slice(2)
  const all = { ...STEPS, ...EXTRA }
  for (const name of named.length ? named : Object.keys(STEPS)) {
    const step = all[name as keyof typeof all]
    if (!step) throw new Error(`Étape inconnue : ${name} — au choix : ${Object.keys(all).join(', ')}`)
    await step()
  }
  console.log('\nTerminé.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

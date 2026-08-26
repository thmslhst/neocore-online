/* Source unique des dates — consommée par la section Events de l'accueil
   et par la page /events. */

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

/* Ordre libre : sortedEvents() reclasse. */
export const EVENTS: EventEntry[] = [
  { start: '2028', title: 'NEOCORE 10 YEARS', city: 'Lille' },

  { start: '2027', title: 'Sur la Celette', city: 'Blois' },

  { start: '2026', title: 'LAN PARTY', venue: 'La Brat Cave', city: 'Lille' },
  { start: '2026-07-24', end: '2026-07-25', title: 'STEREOPARC', city: 'Rochefort', partner: "Ballantine's" },
  { start: '2026-07-11', end: '2026-07-13', title: 'Les Déferlantes', city: 'Barcarès', partner: "Ballantine's" },
  { start: '2026-06-26', end: '2026-06-28', title: 'Garorock', city: 'Marmande', partner: "Ballantine's" },
  { start: '2026-05-23', end: '2026-05-24', title: 'Marvellous Festival', city: 'Torcy', partner: "Ballantine's" },
  { start: '2026-03-17', end: '2026-03-30', title: 'Les Enfants Terribles', venue: 'Opéra de Lille', city: 'Lille' },

  { start: '2025-12-13', end: '2025-12-21', title: 'Pop-up store Utopia56', city: 'Paris' },
  { start: '2025-11-29', title: 'OLD BOYS MEMORIES', venue: 'Lieu privé', city: 'Hem' },
  { start: '2025-10-31', title: "Boum d'Halloween", venue: 'Le Grand Sud', city: 'Lille' },
  { start: '2025-09-19', end: '2025-09-20', title: 'Nuit des Bassins', city: 'Arras' },
  { start: '2025-09-06', end: '2025-09-07', title: 'Hypnotize Festival', city: 'Bordeaux', partner: "Ballantine's" },
  { start: '2025-08-29', end: '2025-08-30', title: 'Initial Festival', city: 'Bordeaux', partner: "Ballantine's" },
  { start: '2025-07-18', end: '2025-07-19', title: 'STEREOPARC', city: 'Rochefort', partner: "Ballantine's" },
  { start: '2025-07-04', end: '2025-09-09', title: "Exposition « L'envers de la fête »", venue: 'Bazaar St So', city: 'Lille', partner: 'WAAO' },
  { start: '2025-07-03', end: '2025-07-06', title: 'Garorock', city: 'Marmande', partner: "Ballantine's" },
  { start: '2025-06-06', end: '2025-06-07', title: 'Marvellous Festival', city: 'Torcy', partner: "Ballantine's" },
  { start: '2025-05-29', end: '2025-05-31', title: 'INSANE FESTIVAL', city: 'Apt', partner: "Ballantine's" },
  { start: '2025-05-17', title: 'Vedanity Affair : XV Anniversary', venue: 'Salle des Fêtes de Fives', city: 'Lille' },
  { start: '2025-05-16', end: '2025-05-21', title: 'Tournée pour Boxon', city: 'Lille · Rennes · Paris · Marseille' },
  { start: '2025-04-05', title: 'KEPLER-129 x BAZAAR ST SO', venue: 'Bazaar St So', city: 'Lille' },
  { start: '2025-03-29', title: 'RE:SET', venue: 'Le Flow', city: 'Lille' },
  { start: '2025-03-07', title: 'RE:SET LAUNCH PARTY', venue: 'Riddim Bar', city: 'Lille' },
  { start: '2025-01-22', end: '2025-02-16', title: 'Exposition MORPHO', venue: 'Maison Folie Moulins', city: 'Lille' },

  { start: '2024-12-11', title: 'Party Remise x Le Social Club', venue: 'Bistrot de St So', city: 'Lille' },
  { start: '2024-12-06', end: '2024-12-15', title: 'Nuits des Arts : Entre métal et digital', city: 'Roubaix' },
  { start: '2024-11-30', title: 'ODTF002 Release Party', venue: 'Ateliers Diderot', city: 'Pantin' },
  { start: '2024-11-28', title: 'LISTEN ! Écoute collective', venue: 'Bohème Records', city: 'Lille' },
  { start: '2024-11-09', title: 'Ghost Reckon', venue: 'Café Bellot', city: 'Lille' },
  { start: '2024-10-05', title: '10 ans du Flow', venue: 'Le Flow', city: 'Lille' },
  { start: '2024-09-27', end: '2024-09-28', title: 'reboot_system_v5.0', venue: 'Ateliers Diderot', city: 'Pantin', detail: 'Weekender by Kepler-129 & Ordinateuf' },
  { start: '2024-09-21', title: 'Soirée de rentrée NEOCORE' },
  { start: '2024-09-20', title: 'Triptyque impressionniste #3 « Automne »', venue: 'Palais des Beaux-Arts', city: 'Lille' },
  { start: '2024-09-03', title: 'Shooting + live pour LESSSS', venue: 'Lieu privé', city: 'Paris' },
  { start: '2024-07-05', title: 'Triptyque impressionniste #2 « Été »', venue: 'Palais des Beaux-Arts', city: 'Lille' },
  { start: '2024-06-20', title: 'Super CORE Club', venue: 'Le Couvent', city: 'Roubaix' },
  { start: '2024-06-07', end: '2024-06-09', title: 'Sur la Celette' },
  { start: '2024-05-31', title: 'CLAIRE KELP + UMURU + LEROY SE MEURT + KLOECKERA', venue: 'Bistrot de St So', city: 'Lille' },
  { start: '2024-04-19', title: 'Triptyque impressionniste #1 « Printemps »', venue: 'Palais des Beaux-Arts', city: 'Lille' },
  { start: '2024-04-13', title: 'VJ Fest', venue: "Cinéma l'Univers", city: 'Lille' },
  { start: '2024-03-30', title: 'Opal Sword', venue: 'Couvent des Clarisses', city: 'Roubaix' },
  { start: '2024-03-01', title: 'Ruffcore', venue: 'Le Flow', city: 'Lille' },
  { start: '2024-02-10', title: 'eMotion', venue: 'Le Flow', city: 'Lille' },
  { start: '2024-01-25', end: '2024-02-11', title: 'Festival Hip Open Dance', venue: 'Le Flow', city: 'Lille', detail: 'Ash to the Eyes + Le Yes / House An Nou / Mando + Gonzy / Soirée Voguing' },

  { start: '2023-12-16', title: 'Scénographie Osirus Jack', venue: "L'Étage", city: 'Rennes' },
  { start: '2023-12-09', title: 'Concert STO', venue: 'Le Flow', city: 'Lille' },
  { start: '2023-12-08', title: 'Soirée Multimédia', venue: 'Le Flow', city: 'Lille' },
  { start: '2023-12-07', title: 'Kepler129', venue: 'Bistrot de St So', city: 'Lille' },
  { start: '2023-11-19', title: 'Soirée Reaphe x Neocore', venue: 'Le Flow', city: 'Lille' },
  { start: '2023-11-02', title: 'Scénographie Osirus Jack', venue: 'Ninkasi Gerland', city: 'Lyon' },
  { start: '2023-10-28', title: 'SAINT SO EXTRA FMR', venue: 'Bistrot de St So', city: 'Lille' },
  { start: '2023-10-06', title: 'Kepler129 Déjà Vu' },
  { start: '2023-09-16', title: 'Journées Portes Ouvertes', venue: 'Le Flow', city: 'Lille' },
  { start: '2023-09-16', title: 'Visite libre — Journées du Patrimoine', venue: 'Le Flow', city: 'Lille' },
  { start: '2023-07', title: 'Live A/V + expo', venue: 'Union FMR', city: 'Tourcoing' },
  { start: '2023-06-10', title: 'Scénographie Osirus Jack', venue: 'Le Noumatrouff', city: 'Mulhouse' },
  { start: '2023-05-27', title: 'Kepler x Ordinateuf Forest' },
  { start: '2023-05-24', title: 'Résidence Osirus Jack', venue: 'Le Flow', city: 'Lille' },
  { start: '2023-03-04', title: 'Kepler129' },
  { start: '2023-01-26', end: '2023-02-12', title: 'Exposition Keinoudji Gongolo', venue: 'Le Flow', city: 'Lille' },

  { start: '2022-12-09', title: 'NEOCORE Reload' },
  { start: '2022-11-19', title: 'Exposition La Boite Co', venue: 'Salle Bikini', city: 'Lille' },
  { start: '2022-11-11', title: 'RIJSEL WITH LUV', venue: 'Bistrot de St So', city: 'Lille' },
  { start: '2022-10-12', title: 'Masterclass NEOCORE', venue: 'IMAAT Campus', city: 'Lille' },
  { start: '2022-09-22', end: '2022-10-23', title: 'Monitorium', venue: '11Ephemere', city: 'Vieux-Lille' },
  { start: '2022-09-10', title: 'NEOCORE RBX G-FORCE Ti 2022' },
  { start: '2022-06-25', title: 'CountryCore' },
  { start: '2022-06-24', title: 'Styles Mystiques #3', venue: 'Home Bar', city: 'Lille' },
  { start: '2022-05-04', title: 'RUFFCORE! (Mix Myself & I)', venue: 'Le Flow', city: 'Lille' },
  { start: '2022-02-19', title: 'RUFFCORE!', venue: 'Bistrot de St So', city: 'Lille' },

  { start: '2021-11-26', title: 'RUFFCORE!', venue: 'Home Bar', city: 'Lille' },
  { start: '2020-10-02', title: 'NEOCORE OVERCLOCKED' },
  { start: '2020-03-05', title: 'NEOCORE X Series 2.0' },
]

/* Premières années : dates non consignées. Même forme que les autres entrées —
   start vide, le formateur affiche des placeholders. */
export const LOOSE_EVENTS: EventEntry[] = [
  { start: '', title: 'Soirée nouvel an', city: 'Lille' },
  { start: '', title: 'Soirée appartement', city: 'Lille' },
  { start: '', title: "Partenariat avec l'association RayonVert" },
  { start: '', title: 'Soirée VJing trap', city: 'Vieux-Lille' },
  { start: '', title: 'Live painting extérieur + DJ sets & VJ sets en cave', city: 'Wazemmes' },
  { start: '', title: 'X-Series 2.0', detail: 'DJ sets (Atys, Ytem) & VJ sets (Gamma Delta)' },
  { start: '', title: 'Soirée', detail: 'DJ set Atys x Ruffcast, VJ (Sofast)' },
  { start: '', title: 'Live Instagram VJ + DJ' },
  { start: '', title: 'Soirée rooftop', detail: 'DJ set Raja (Ruffcast)', city: 'Wazemmes' },
  { start: '', title: 'Soirée', detail: 'DJ set (Ruffcast)', city: 'Roubaix' },
]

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

const SORTED = [...EVENTS].sort((a, b) => (sortKey(a.start) < sortKey(b.start) ? 1 : -1))

export function sortedEvents(): EventEntry[] {
  return SORTED
}

/* Accueil : les dates les plus fraîches. Un tri décroissant plutôt qu'un filtre
   sur la date du jour — le site est statique, « aujourd'hui » y serait figé à la
   date du build. */
export function latestEvents(n: number): EventEntry[] {
  return SORTED.slice(0, n)
}

export function eventsByYear(): { year: string; events: EventEntry[] }[] {
  const groups: { year: string; events: EventEntry[] }[] = []
  for (const e of SORTED) {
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

import { defineField, defineType } from 'sanity'

const MONTHS = [
  ['01', 'Janvier'], ['02', 'Février'], ['03', 'Mars'], ['04', 'Avril'],
  ['05', 'Mai'], ['06', 'Juin'], ['07', 'Juillet'], ['08', 'Août'],
  ['09', 'Septembre'], ['10', 'Octobre'], ['11', 'Novembre'], ['12', 'Décembre'],
].map(([value, title]) => ({ value, title }))

const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'))

/* Date partielle plutôt qu'un sélecteur de date : le relevé du client laisse
   quantité de jours et de mois à confirmer, et inventer une date exacte serait
   pire que d'assumer le trou — le site affiche « ·· » à la place.
   Mois et jour restent facultatifs ; un mois vide place la date en fin d'année
   au tri, pour qu'une date à confirmer ouvre son année plutôt que de la fermer. */
const partialDate = (name: string, title: string, hidden?: (ctx: { parent?: Record<string, unknown> }) => boolean) =>
  defineField({
    name,
    title,
    type: 'object',
    options: { columns: 3 },
    hidden,
    fields: [
      defineField({
        name: 'year',
        title: 'Année',
        type: 'string',
        validation: (r) => r.regex(/^\d{4}$/, { name: 'quatre chiffres' }),
      }),
      defineField({ name: 'month', title: 'Mois', type: 'string', options: { list: MONTHS } }),
      defineField({ name: 'day', title: 'Jour', type: 'string', options: { list: DAYS } }),
    ],
  })

export const event = defineType({
  name: 'event',
  title: 'Date',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Titre', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'undated',
      title: 'Date non consignée',
      type: 'boolean',
      description: 'Pour les premières années, dont les dates n\'ont pas été relevées. Ces dates sont regroupées en fin de page dans « En vrac ».',
      initialValue: false,
    }),
    partialDate('start', 'Date', ({ parent }) => parent?.undated === true),
    partialDate('end', 'Date de fin', ({ parent }) => parent?.undated === true),
    defineField({ name: 'venue', title: 'Lieu', type: 'string' }),
    defineField({ name: 'city', title: 'Ville', type: 'string' }),
    defineField({ name: 'partner', title: 'Production / partenaire', type: 'string' }),
    defineField({
      name: 'detail',
      title: 'Précision',
      type: 'string',
      description: 'Plateau, line-up, format.',
    }),
  ],
  preview: {
    select: { title: 'title', venue: 'venue', y: 'start.year', m: 'start.month', d: 'start.day' },
    prepare: ({ title, venue, y, m, d }) => ({
      title,
      subtitle: [[d ?? '··', m ?? '··', y ?? '····'].join('.'), venue].filter(Boolean).join(' — '),
    }),
  },
})

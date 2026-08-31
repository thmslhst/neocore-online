import { defineField, defineType } from 'sanity'
import { emphasis } from './emphasis'

/* Le chapô sert deux fois : en tête de page, et comme description de la page
   dans les résultats de recherche — d'où l'avertissement à 160 caractères. */
const pageType = (name: string, title: string, ledeNote?: string) =>
  defineType({
    name,
    title,
    type: 'document',
    fields: [
      emphasis('heading', 'Titre'),
      defineField({
        name: 'lede',
        title: 'Chapô',
        type: 'text',
        rows: 4,
        description: [
          'Le paragraphe sous le titre. Sert aussi de description de la page dans les résultats de recherche.',
          ledeNote,
        ]
          .filter(Boolean)
          .join(' '),
        validation: (r) => [
          r.required(),
          r.max(160).warning('Au-delà de 160 caractères, la description est coupée dans les résultats de recherche.'),
        ],
      }),
    ],
    preview: { prepare: () => ({ title }) },
  })

export const archivePage = pageType('archivePage', 'Page Archive')

export const eventsPage = pageType(
  'eventsPage',
  'Page Events',
  'Écrire {total} à l’endroit où doit apparaître le nombre de dates : il est recalculé à chaque publication.',
)

import { defineArrayMember, defineField, defineType } from 'sanity'
import { emphasis } from './emphasis'

export const home = defineType({
  name: 'home',
  title: "Page d'accueil",
  type: 'document',
  groups: [
    { name: 'hero', title: 'Accueil' },
    { name: 'manifeste', title: 'Manifeste' },
    { name: 'adn', title: 'Core ADN' },
    { name: 'sections', title: 'Archive & Events' },
    { name: 'contact', title: 'Contact' },
  ],
  fields: [
    defineField({
      name: 'heroShowTitle',
      title: 'Afficher le titre',
      type: 'boolean',
      group: 'hero',
      initialValue: true,
      description: "Décocher pour ne laisser que l'image. Une ligne laissée vide n'est pas affichée non plus.",
    }),
    defineField({
      name: 'heroLine1',
      title: 'Première ligne',
      type: 'string',
      group: 'hero',
      hidden: ({ parent }) => parent?.heroShowTitle === false,
    }),
    defineField({
      name: 'heroLine2',
      title: 'Seconde ligne (en accent)',
      type: 'string',
      group: 'hero',
      hidden: ({ parent }) => parent?.heroShowTitle === false,
    }),

    defineField({ name: 'manifesteLabel', title: 'Intitulé de section', type: 'string', group: 'manifeste' }),
    { ...emphasis('manifesteQuote', 'Citation'), group: 'manifeste' },
    defineField({ name: 'manifesteLede', title: 'Chapô', type: 'text', rows: 5, group: 'manifeste' }),
    defineField({
      name: 'manifesteMeta',
      title: 'Vision / Mission',
      type: 'array',
      group: 'manifeste',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'title', title: 'Titre', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'desc', title: 'Description', type: 'text', rows: 2, validation: (r) => r.required() }),
          ],
          preview: { select: { title: 'title', subtitle: 'desc' } },
        }),
      ],
    }),

    defineField({ name: 'adnLabel', title: 'Intitulé de section', type: 'string', group: 'adn' }),
    {
      ...emphasis('adnHeading', 'Titre', 'Le titre mentionne le nombre de principes — à mettre à jour si vous en ajoutez ou en retirez.'),
      group: 'adn',
    },
    defineField({
      name: 'pillars',
      title: 'Principes',
      type: 'array',
      group: 'adn',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'idx', title: 'Numéro', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'title', title: 'Titre', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'body', title: 'Texte', type: 'text', rows: 3, validation: (r) => r.required() }),
          ],
          preview: { select: { title: 'title', subtitle: 'idx' } },
        }),
      ],
    }),

    defineField({ name: 'archiveLabel', title: 'Archive — intitulé', type: 'string', group: 'sections' }),
    { ...emphasis('archiveHeading', 'Archive — titre'), group: 'sections' },
    defineField({ name: 'archiveCta', title: 'Archive — lien', type: 'string', group: 'sections' }),
    defineField({ name: 'eventsLabel', title: 'Events — intitulé', type: 'string', group: 'sections' }),
    { ...emphasis('eventsHeading', 'Events — titre'), group: 'sections' },
    defineField({ name: 'eventsCta', title: 'Events — lien', type: 'string', group: 'sections' }),

    defineField({ name: 'contactLabel', title: 'Intitulé de section', type: 'string', group: 'contact' }),
    { ...emphasis('contactHeading', 'Titre'), group: 'contact' },
    defineField({
      name: 'channels',
      title: 'Canaux',
      type: 'array',
      group: 'contact',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'label', title: 'Intitulé', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'value', title: 'Valeur affichée', type: 'string', validation: (r) => r.required() }),
            defineField({
              name: 'href',
              title: 'Lien',
              type: 'string',
              description: 'URL complète, ou « mailto:adresse@exemple.fr ».',
              validation: (r) => r.required(),
            }),
          ],
          preview: { select: { title: 'label', subtitle: 'value' } },
        }),
      ],
    }),
    defineField({
      name: 'newsletter',
      title: 'Newsletter',
      type: 'object',
      group: 'contact',
      options: { collapsible: true },
      fields: [
        defineField({ name: 'label', title: 'Intitulé', type: 'string' }),
        defineField({ name: 'placeholder', title: 'Exemple de saisie', type: 'string' }),
        defineField({ name: 'button', title: 'Bouton', type: 'string' }),
        defineField({ name: 'note', title: 'Mention', type: 'string' }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Page d'accueil" }) },
})

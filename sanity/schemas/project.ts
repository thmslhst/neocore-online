import { defineArrayMember, defineField, defineType } from 'sanity'

/* Les catégories restent en dur côté code (lib/projects.ts) : elles viennent du
   brief et servent de type d'union. Une liste fermée ici garantit qu'aucun id
   inconnu ne remonte à categoryOf(). */
const CATEGORY_OPTIONS = [
  { title: 'Création artistique', value: 'creation' },
  { title: 'Scénographie', value: 'scenographie' },
  { title: 'Atelier', value: 'atelier' },
]

export const project = defineType({
  name: 'project',
  title: 'Projet',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Titre', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      title: 'Adresse (slug)',
      type: 'slug',
      description: "Détermine l'URL : /archive/mon-projet. Ne plus la modifier une fois le projet en ligne.",
      options: { source: 'title', maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'order',
      title: 'Ordre',
      type: 'number',
      description: "Ordre de lecture de l'archive, du plus petit au plus grand. Détermine aussi les liens Précédent / Suivant.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'category',
      title: "Nature de l'intervention",
      type: 'string',
      options: { list: CATEGORY_OPTIONS, layout: 'radio' },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'year', title: 'Année', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'dates',
      title: 'Dates',
      type: 'string',
      description: 'Texte libre affiché sur la fiche projet — « 12 → 14 mars 2025 ».',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'venue', title: 'Lieu', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'city', title: 'Ville', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'summary',
      title: 'Accroche',
      type: 'text',
      rows: 3,
      description: "Une phrase, affichée sur la vignette de l'accueil et de l'index.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'array',
      of: [defineArrayMember({ type: 'text', rows: 5 })],
      description: 'Un bloc par paragraphe.',
    }),
    defineField({
      name: 'credits',
      title: 'Crédits',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'role', title: 'Rôle', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'name', title: 'Nom', type: 'string', validation: (r) => r.required() }),
          ],
          preview: { select: { title: 'role', subtitle: 'name' } },
        }),
      ],
    }),
    defineField({
      name: 'link',
      title: 'Lien externe',
      type: 'object',
      description: 'Optionnel — article de presse, captation, site du lieu.',
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({ name: 'label', title: 'Intitulé', type: 'string' }),
        defineField({ name: 'href', title: 'URL', type: 'url' }),
      ],
    }),
    defineField({
      name: 'cover',
      title: 'Image de couverture',
      type: 'image',
      description: 'Vignette de la carte projet. Cadrage 4/3.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'coverAlt',
      title: 'Description de la couverture',
      type: 'string',
      description: 'Texte alternatif, lu par les lecteurs d\'écran. À défaut, le titre du projet est utilisé.',
    }),
    defineField({
      name: 'frame',
      title: 'Numéro de plan',
      type: 'string',
      description: "Étiquette affichée dans le coin de la vignette.",
    }),
    defineField({
      name: 'media',
      title: 'Planche visuelle',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'mediaItem',
          fields: [
            defineField({
              name: 'kind',
              title: 'Type',
              type: 'string',
              options: {
                list: [
                  { title: 'Photo', value: 'photo' },
                  { title: 'Vidéo', value: 'video' },
                  { title: 'Croquis', value: 'croquis' },
                ],
                layout: 'radio',
              },
              initialValue: 'photo',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'image',
              title: 'Image',
              type: 'image',
              hidden: ({ parent }) => parent?.kind === 'video',
            }),
            defineField({
              name: 'video',
              title: 'Fichier vidéo',
              type: 'file',
              hidden: ({ parent }) => parent?.kind !== 'video',
            }),
            defineField({
              name: 'poster',
              title: 'Image d\'attente',
              type: 'image',
              description: 'Affichée avant lecture de la vidéo.',
              hidden: ({ parent }) => parent?.kind !== 'video',
            }),
            defineField({
              name: 'alt',
              title: 'Légende',
              type: 'string',
              description: 'Sert de légende sous la planche et de texte alternatif.',
              validation: (r) => r.required(),
            }),
          ],
          preview: { select: { title: 'alt', subtitle: 'kind', media: 'image' } },
        }),
      ],
    }),
  ],
  orderings: [{ name: 'order', title: 'Ordre de lecture', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'title', subtitle: 'venue', media: 'cover' } },
})

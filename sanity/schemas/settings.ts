import { defineField, defineType } from 'sanity'

/* Ce que voient un moteur de recherche et les aperçus de lien. Seule l'accueil
   a son titre ici : les autres pages reprennent leur nom — « Archive », qui est
   aussi le fil d'Ariane et l'étiquette de bord — suivi de la marque, et leur
   description est le chapô de la page. */
export const settings = defineType({
  name: 'settings',
  title: 'Réglages du site',
  type: 'document',
  fields: [
    defineField({
      name: 'homeTitle',
      title: "Titre de la page d'accueil",
      type: 'string',
      description:
        "Le titre de l'onglet sur la page d'accueil, et le premier mot des résultats de recherche. Les autres pages portent le leur, suivi de « — Neocore ».",
      validation: (r) => [
        r.required(),
        r.max(60).warning('Au-delà de 60 caractères, le titre est coupé dans les résultats de recherche.'),
      ],
    }),
    defineField({
      name: 'siteDescription',
      title: 'Description du site',
      type: 'text',
      rows: 3,
      description:
        "Affichée sous le titre dans les résultats de recherche, pour la page d'accueil et pour toute page sans chapô.",
      validation: (r) => [
        r.required(),
        r.max(160).warning('Au-delà de 160 caractères, la description est coupée dans les résultats de recherche.'),
      ],
    }),
    defineField({
      name: 'ogImage',
      title: 'Image de partage',
      type: 'image',
      description: "Visuel affiché quand un lien du site est partagé sur les réseaux. Format paysage, 1200 × 630 px.",
    }),
  ],
  preview: { prepare: () => ({ title: 'Réglages du site' }) },
})

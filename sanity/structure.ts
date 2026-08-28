import type { StructureResolver } from 'sanity/structure'

/* « Page d'accueil » est un singleton : un seul document, ouvert directement
   plutôt que présenté comme une liste d'un élément. */
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Contenu')
    .items([
      S.listItem()
        .title("Page d'accueil")
        .id('home')
        .child(S.document().schemaType('home').documentId('home').title("Page d'accueil")),
      S.divider(),
      S.documentTypeListItem('project').title('Projets'),
      S.documentTypeListItem('event').title('Dates'),
    ])

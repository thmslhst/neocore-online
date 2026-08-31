import type { StructureResolver } from 'sanity/structure'

/* Les pages et les réglages sont des singletons : un seul document chacun,
   ouvert directement plutôt que présenté comme une liste d'un élément. */
const singleton = (S: Parameters<StructureResolver>[0], type: string, title: string) =>
  S.listItem()
    .title(title)
    .id(type)
    .child(S.document().schemaType(type).documentId(type).title(title))

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Contenu')
    .items([
      singleton(S, 'home', "Page d'accueil"),
      singleton(S, 'archivePage', 'Page Archive'),
      singleton(S, 'eventsPage', 'Page Events'),
      S.divider(),
      S.documentTypeListItem('project').title('Projets'),
      S.documentTypeListItem('event').title('Dates'),
      S.divider(),
      singleton(S, 'settings', 'Réglages du site'),
    ])

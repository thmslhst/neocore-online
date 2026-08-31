import { defineField } from 'sanity'

/* Les titres du site mettent un fragment en accent (.em). Plutôt qu'un éditeur
   riche pour deux mots, on découpe en trois champs : « Une » + « mémoire
   vivante » + « de nos oeuvres. ». Le rendu réinsère les espaces, pour qu'une
   saisie sans espace de bord donne le bon résultat. */
export const emphasis = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    type: 'object',
    description,
    options: { columns: 3 },
    fields: [
      defineField({ name: 'before', title: 'Avant', type: 'string' }),
      defineField({ name: 'em', title: 'Accent', type: 'string' }),
      defineField({ name: 'after', title: 'Après', type: 'string' }),
    ],
  })

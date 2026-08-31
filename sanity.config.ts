import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { apiVersion, dataset, projectId } from './lib/sanity/env'
import { schemaTypes } from './sanity/schemas'
import { structure } from './sanity/structure'

const SINGLETONS = ['home', 'archivePage', 'eventsPage', 'settings']

export default defineConfig({
  name: 'neocore',
  title: 'Neocore',
  basePath: '/studio',
  projectId,
  dataset,
  schema: { types: schemaTypes },
  plugins: [structureTool({ structure }), visionTool({ defaultApiVersion: apiVersion })],
  document: {
    /* Les singletons ne doivent pouvoir être ni dupliqués ni supprimés. */
    actions: (prev, { schemaType }) =>
      SINGLETONS.includes(schemaType)
        ? prev.filter(({ action }) => action !== 'duplicate' && action !== 'delete' && action !== 'unpublish')
        : prev,
  },
})

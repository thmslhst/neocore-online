import { defineCliConfig } from 'sanity/cli'

/* La CLI ne lit pas .env.local : l'identifiant, public et inchangé par le
   transfert du projet, est donc écrit ici en dur. */
export default defineCliConfig({
  api: { projectId: 'a4qdwsn5' },
})

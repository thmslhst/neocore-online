import { Hero } from '@/components/sections/Hero'
import { Manifeste } from '@/components/sections/Manifeste'
import { CoreADN } from '@/components/sections/CoreADN'
import { Archive } from '@/components/sections/Archive'
import { Events } from '@/components/sections/Events'
import { Contact } from '@/components/sections/Contact'
import { getEvents, getHome, getProjects } from '@/lib/sanity/queries'

/* Next analyse cette valeur statiquement : littéral obligatoire. À garder
   alignée sur la constante du même nom dans lib/sanity/client.ts. */
export const revalidate = 60

/* L'ordre des sections et les valeurs data-prog restent en dur : ils pilotent le
   rail de caméra du splat et les indicateurs de bord. */
export default async function Home() {
  const [home, projects, events] = await Promise.all([getHome(), getProjects(), getEvents()])

  return (
    <>
      <main className="flow">
        <Hero line1={home.heroLine1} line2={home.heroLine2} />
        <Manifeste home={home} />
        <CoreADN home={home} />
        <Archive home={home} projects={projects} />
        <Events home={home} events={events.dated} />
        <Contact home={home} />
      </main>

      <a className="scroll-cue" href="#manifeste" aria-label="Défiler">
        <span className="scroll-line" />
      </a>
    </>
  )
}

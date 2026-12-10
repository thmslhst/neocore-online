import { Hero } from '@/components/sections/Hero'
import { Manifeste } from '@/components/sections/Manifeste'
import { CoreADN } from '@/components/sections/CoreADN'
import { Archive } from '@/components/sections/Archive'
import { Events } from '@/components/sections/Events'
import { Contact } from '@/components/sections/Contact'
import { ScrollCue } from '@/components/ScrollCue'
import { getEvents, getHome, getProjects } from '@/lib/sanity/queries'

/* L'ordre des sections reste en dur : le rail de caméra du splat
   (lib/splat-rail.ts) porte une clé par id de section, dans cet ordre. */
export default async function Home() {
  const [home, projects, events] = await Promise.all([getHome(), getProjects(), getEvents()])

  return (
    <>
      <main className="flow">
        <Hero
          line1={home.heroShowTitle === false ? undefined : home.heroLine1}
          line2={home.heroShowTitle === false ? undefined : home.heroLine2}
        />
        <Manifeste home={home} />
        <CoreADN home={home} />
        <Archive home={home} projects={projects} />
        <Events home={home} events={events.dated} />
        <Contact home={home} />
        {/* les traits des stations Manifeste et Core ADN, tracés par le rail du
            scan (lib/splat-rail.ts) : vide si le scan n'a pas chargé */}
        <svg id="station-links" className="station-links" aria-hidden="true" />
      </main>

      <ScrollCue />
    </>
  )
}

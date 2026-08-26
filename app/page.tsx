import { Hero } from '@/components/sections/Hero'
import { Manifeste } from '@/components/sections/Manifeste'
import { CoreADN } from '@/components/sections/CoreADN'
import { Archive } from '@/components/sections/Archive'
import { Events } from '@/components/sections/Events'
import { Contact } from '@/components/sections/Contact'

export default function Home() {
  return (
    <>
      <main className="flow">
        <Hero />
        <Manifeste />
        <CoreADN />
        <Archive />
        <Events />
        <Contact />
      </main>

      <a className="scroll-cue" href="#manifeste" aria-label="Défiler">
        <span className="scroll-line" />
      </a>
    </>
  )
}

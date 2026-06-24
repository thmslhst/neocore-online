import { AcidCanvas } from '@/components/AcidCanvas'
import { SplatCanvas } from '@/components/SplatCanvas'
import { AcidVeil } from '@/components/AcidVeil'
import { Nav } from '@/components/Nav'
import { EdgeIndicators } from '@/components/EdgeIndicators'
import { AcidCursor } from '@/components/AcidCursor'
import { Hero } from '@/components/sections/Hero'
import { Manifeste } from '@/components/sections/Manifeste'
import { CoreADN } from '@/components/sections/CoreADN'
import { Archive } from '@/components/sections/Archive'
import { Contact } from '@/components/sections/Contact'

export default function Home() {
  return (
    <>
      {/* DOM order is load-bearing: canvases before .flow so mix-blend-mode:difference
          on body copy reaches the WebGL layers behind it (flat stacking context). */}
      <AcidCanvas />
      <SplatCanvas />
      <AcidVeil />
      <Nav />

      <main className="flow">
        <Hero />
        <Manifeste />
        <CoreADN />
        <Archive />
        <Contact />
      </main>

      <EdgeIndicators />

      <a className="scroll-cue" href="#manifeste" aria-label="Défiler">
        <span className="scroll-line" />
      </a>

      <AcidCursor />
    </>
  )
}

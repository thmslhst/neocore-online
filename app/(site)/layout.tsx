import '../globals.css'
import { AcidCanvas } from '@/components/AcidCanvas'
import { SplatCanvas } from '@/components/SplatCanvas'
import { AcidVeil } from '@/components/AcidVeil'
import { Nav } from '@/components/Nav'
import { EdgeIndicators } from '@/components/EdgeIndicators'
import { AcidCursor } from '@/components/AcidCursor'
import { Reveals } from '@/components/Reveals'

/* Le chrome partagé vit ici et non dans le layout racine : /studio doit être
   servi sans les canvas, le mix-blend-mode ni le curseur personnalisé. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* L'ordre du DOM est porteur : les canvas avant .flow pour que le
          mix-blend-mode:difference du texte atteigne les calques WebGL
          (contexte d'empilement plat). */}
      <AcidCanvas />
      <SplatCanvas />
      <AcidVeil />
      <Nav />

      {children}

      <EdgeIndicators />
      <AcidCursor />
      <Reveals />
    </>
  )
}

import { createImageUrlBuilder } from '@sanity/image-url'
import { dataset, projectId } from './sanity/env'

const builder = createImageUrlBuilder({ projectId, dataset })

const WIDTHS = [640, 960, 1280, 1920]

/* Les sources sont les URL d'asset renvoyées par GROQ (`asset->url`) : le
   builder les accepte telles quelles et n'y ajoute que des paramètres. */
export function imgSrc(src: string, width: number): string {
  return builder.image(src).width(width).quality(75).auto('format').url()
}

export function imgSrcSet(src: string): string {
  return WIDTHS.map((w) => `${imgSrc(src, w)} ${w}w`).join(', ')
}

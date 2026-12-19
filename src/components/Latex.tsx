import katex from 'katex'
import 'katex/dist/katex.min.css'

export function Latex({ value, block = false }: { value: string; block?: boolean }) {
  const html = katex.renderToString(value, { throwOnError: false, displayMode: block })
  return <span className={block ? 'latex latex-block' : 'latex'} dangerouslySetInnerHTML={{ __html: html }} />
}

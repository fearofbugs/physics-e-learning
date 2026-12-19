import { Fragment } from 'react'
import { Latex } from './Latex'

/**
 * Renders Vietnamese text containing inline ($...$) or block ($$...$$) LaTeX math.
 */
export function RichText({ text, className }: { text: string; className?: string }) {
  const tokens = text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g)

  return (
    <span className={className}>
      {tokens.map((token, idx) => {
        if (token.startsWith('$$') && token.endsWith('$$')) {
          return <Latex key={idx} value={token.slice(2, -2).trim()} block />
        }
        if (token.startsWith('$') && token.endsWith('$')) {
          return <Latex key={idx} value={token.slice(1, -1).trim()} />
        }
        return <Fragment key={idx}>{token}</Fragment>
      })}
    </span>
  )
}

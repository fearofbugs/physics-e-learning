import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'

export function ChatMarkdown({ text }: { text: string }) {
  const normalized = text.replace(/\\\[([\s\S]*?)\\\]/g, (_, math: string) => `\n\n$$\n${math}\n$$\n\n`)
    .replace(/\\\((.+?)\\\)/g, (_, math: string) => `$${math}$`)
  return <div className="chat-markdown"><Markdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>{normalized}</Markdown></div>
}

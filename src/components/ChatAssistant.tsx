import { useState, type FormEvent } from 'react'
import { supabase } from '../services/supabaseClient'
import { ChatMarkdown } from './ChatMarkdown'
import './ChatAssistant.css'

type Message = { role: 'user' | 'assistant'; content: string }

export function ChatAssistant() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const send = async (event: FormEvent) => {
    event.preventDefault()
    if (!input.trim() || busy || !supabase) return
    const next: Message[] = [...messages, { role: 'user', content: input.trim() }]
    setMessages(next)
    setInput('')
    setError('')
    setBusy(true)
    try {
      const { data } = await supabase.auth.getSession()
      if (!data.session) throw new Error('Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.')
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session.access_token}` }, body: JSON.stringify({ messages: next.slice(-8) }) })
      if (res.status === 429) throw new Error('Bạn đang gửi quá nhanh. Hãy đợi một phút rồi thử lại.')
      if (!res.ok) throw new Error('Trợ lí hiện chưa phản hồi. Hãy thử lại sau.')
      const body = await res.json() as { answer?: unknown; saved?: boolean }
      if (typeof body.answer !== 'string' || !body.answer.trim()) throw new Error('Chưa nhận được câu trả lời. Hãy thử lại.')
      setMessages([...next, { role: 'assistant', content: body.answer }])
      if (!body.saved) setError('Câu hỏi đã được lưu, nhưng chưa lưu được câu trả lời.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không kết nối được với trợ lí.')
    } finally { setBusy(false) }
  }

  return <div className="chat-assistant">
    {open && <section className="chat-panel" aria-label="Trợ lí học tập">
      <div className="chat-header"><div><strong>Trợ lí học tập AI</strong><p>Cùng tìm hiểu từng bước</p></div><button type="button" onClick={() => setOpen(false)} aria-label="Đóng trợ lí">×</button></div>
      <p className="chat-notice">Câu hỏi và câu trả lời được lưu và người quản lí có thể xem. AI có thể trả lời sai; không chia sẻ thông tin cá nhân.</p>
      <div className="chat-messages" aria-live="polite">{messages.length === 0 ? <p>Bạn muốn tìm hiểu điều gì hôm nay?</p> : messages.map((m, i) => <div key={i} className={`chat-message ${m.role}`}><strong>{m.role === 'user' ? 'Bạn' : 'AI'}</strong>{m.role === 'assistant' ? <ChatMarkdown text={m.content} /> : <p>{m.content}</p>}</div>)}{busy && <p>Đang suy nghĩ…</p>}</div>
      {error && <p className="chat-error" role="alert">{error}</p>}
      <form className="chat-form" onSubmit={send}><label htmlFor="chat-input">Câu hỏi của bạn</label><textarea id="chat-input" rows={2} maxLength={2000} value={input} onChange={e => setInput(e.target.value)} placeholder="Ví dụ: Vì sao ánh sáng bị khúc xạ?" /><button type="submit" disabled={busy || !input.trim()}>Gửi câu hỏi</button></form>
    </section>}
    <button className="chat-toggle" type="button" onClick={() => setOpen(v => !v)} aria-expanded={open}>✳ {open ? 'Đóng trợ lí' : 'Hỏi trợ lí AI'}</button>
  </div>
}

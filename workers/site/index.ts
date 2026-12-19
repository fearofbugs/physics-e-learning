interface Env {
  ASSETS: Fetcher
  AI: { run(model: string, input: { messages: { role: string; content: string }[]; max_completion_tokens: number; chat_template_kwargs: { enable_thinking: boolean } }): Promise<{ response?: string; choices?: { message?: { content?: string | null } }[] }> }
  CHAT_LIMITER: { limit(options: { key: string }): Promise<{ success: boolean }> }
  SUPABASE_URL: string
  SUPABASE_PUBLISHABLE_KEY: string
}

type Message = { role: 'user' | 'assistant'; content: string }

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname !== '/api/chat') return env.ASSETS.fetch(request)
    const reply = (status: number, error: string) => Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } })
    if (request.method !== 'POST') return reply(405, 'Method not allowed')
    if (request.headers.get('Origin') !== url.origin) return reply(403, 'Invalid origin')
    const authorization = request.headers.get('Authorization') || ''
    if (!authorization.startsWith('Bearer ')) return reply(401, 'Please sign in again')
    try {
      const headers = { apikey: env.SUPABASE_PUBLISHABLE_KEY, Authorization: authorization }
      const authResponse = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, { headers })
      if (!authResponse.ok) return reply(401, 'Please sign in again')
      const user = await authResponse.json() as { id?: string }
      if (!user.id) return reply(401, 'Please sign in again')
      const profileResponse = await fetch(`${env.SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=role`, { headers })
      if (!profileResponse.ok) return reply(403, 'Account access unavailable')
      const profiles = await profileResponse.json() as { role?: string }[]
      if (!profiles.some(profile => profile.role === 'user' || profile.role === 'admin')) return reply(403, 'Account access unavailable')
      const { success } = await env.CHAT_LIMITER.limit({ key: user.id })
      if (!success) return reply(429, 'Too many requests; please wait')
      const bodyText = await request.text()
      if (bodyText.length > 16000) return reply(413, 'Message too large')
      const body = JSON.parse(bodyText) as { messages?: unknown }
      if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 8) return reply(400, 'Invalid messages')
      const messages = body.messages as Message[]
      if (messages.some(m => !m || !['user', 'assistant'].includes(m.role) || typeof m.content !== 'string' || !m.content.trim() || m.content.length > 2000) || messages[messages.length - 1].role !== 'user') return reply(400, 'Invalid messages')
      const saveResponse = await fetch(`${env.SUPABASE_URL}/rest/v1/chat_history?select=id`, {
        method: 'POST', headers: { ...headers, 'Content-Type': 'application/json', Prefer: 'return=representation' },
        body: JSON.stringify({ user_id: user.id, question: messages[messages.length - 1].content.trim() }),
      })
      if (!saveResponse.ok) return reply(503, 'Could not save question')
      const saved = await saveResponse.json() as { id?: string }[]
      if (!saved[0]?.id) return reply(503, 'Could not save question')
      const result = await env.AI.run('@cf/google/gemma-4-26b-a4b-it', {
        messages: [{ role: 'system', content: 'Bạn là trợ lí học tập Khoa học tự nhiên lớp 9 theo bộ Chân trời sáng tạo. Trả lời bằng tiếng Việt, xưng bạn, dùng từ đơn giản và giải thích đúng trọng tâm. Với câu hỏi đơn giản, trả lời ngắn gọn trong 2–4 câu. Với bài tập cần tính toán, trình bày các bước cần thiết, nêu đơn vị và điều kiện, và kết luận rõ ràng. Nếu hữu ích, dùng một ví dụ gần gũi ngắn. Định dạng Markdown gọn: đoạn ngắn, danh sách và chữ đậm khi cần; viết công thức bằng $...$ hoặc $$...$$. Tránh lặp lại câu hỏi, mở đầu dài dòng và tiêu đề không cần thiết. Nếu câu hỏi thiếu dữ kiện, hãy hỏi lại. Không bịa nguồn, công thức hay số liệu; nếu không chắc, nói rõ và gợi ý kiểm tra với giáo viên hoặc tài liệu đáng tin cậy. Không yêu cầu thông tin cá nhân.' }, ...messages],
        max_completion_tokens: 512,
        chat_template_kwargs: { enable_thinking: false },
      })
      const answer = result.choices?.[0]?.message?.content ?? result.response
      if (typeof answer !== 'string' || !answer.trim()) return reply(502, 'No response from AI')
      const answerResponse = await fetch(`${env.SUPABASE_URL}/rest/v1/chat_history?id=eq.${encodeURIComponent(saved[0].id)}`, {
        method: 'PATCH', headers: { ...headers, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ answer: answer.slice(0, 12000) }),
      })
      return Response.json({ answer, saved: answerResponse.ok }, { headers: { 'Cache-Control': 'no-store' } })
    } catch {
      return reply(503, 'Chat service unavailable')
    }
  },
}

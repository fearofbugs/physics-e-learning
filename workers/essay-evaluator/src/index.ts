export interface Env {
  AI: {
    run(model: string, input: { messages: Array<{ role: string; content: string }> }): Promise<{ response?: string }>
  }
  ALLOWED_ORIGIN?: string
}

type RequestBody = {
  lessonTitle?: string
  questionPrompt?: string
  rubric?: string
  sampleSolution?: string
  studentAnswer?: string
}

const corsHeaders = (origin: string) => ({
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
})

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const allowedOrigin = env.ALLOWED_ORIGIN || '*'

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(allowedOrigin) })
    }

    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405, headers: corsHeaders(allowedOrigin) })
    }

    try {
      const body = (await request.json()) as RequestBody
      const studentAnswer = (body.studentAnswer || '').trim()
      if (!studentAnswer) {
        return Response.json(
          { error: 'Thiếu câu trả lời của học sinh.' },
          { status: 400, headers: corsHeaders(allowedOrigin) },
        )
      }

      const systemPrompt = [
        'Bạn là trợ lý chấm bài Vật lí lớp 9 (bộ Chân trời sáng tạo) bằng tiếng Việt.',
        'Hãy chấm câu trả lời tự luận của học sinh dựa trên Rubric và Lời giải mẫu.',
        'Trả về DUY NHẤT JSON hợp lệ theo định dạng:',
        '{"score": number (0..10), "maxScore": 10, "feedback": "nhận xét ngắn gọn, khích lệ", "strengths": ["điểm làm tốt"], "improvements": ["điểm cần bổ sung"]}',
      ].join('\n')

      const userPrompt = [
        `Bài học: ${body.lessonTitle || ''}`,
        `Câu hỏi: ${body.questionPrompt || ''}`,
        `Tiêu chí chấm (Rubric): ${body.rubric || ''}`,
        `Lời giải mẫu: ${body.sampleSolution || ''}`,
        `Bài làm của học sinh: ${studentAnswer}`,
      ].join('\n\n')

      const result = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      })

      const raw = result.response || '{}'
      const match = raw.match(/\{[\s\S]*\}/)
      const parsed = match ? JSON.parse(match[0]) : {}

      return Response.json(
        {
          score: typeof parsed.score === 'number' ? parsed.score : 7,
          maxScore: 10,
          feedback: typeof parsed.feedback === 'string' ? parsed.feedback : raw,
          strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
          improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
          isAutomated: true,
        },
        { headers: corsHeaders(allowedOrigin) },
      )
    } catch (err) {
      return Response.json(
        { error: err instanceof Error ? err.message : 'Lỗi xử lý Worker' },
        { status: 500, headers: corsHeaders(allowedOrigin) },
      )
    }
  },
}

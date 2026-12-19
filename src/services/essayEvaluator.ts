import type { EssayEvaluation } from '../types'
import { supabase } from './supabaseClient'

const workerUrl = import.meta.env.VITE_CF_WORKER_EVAL_URL?.trim() || ''

export const isEssayWorkerConfigured = Boolean(workerUrl)

export type EvaluateEssayInput = {
  lessonId: number
  lessonTitle: string
  exerciseId: string
  questionPrompt: string
  rubric: string
  sampleSolution: string
  studentAnswer: string
}

export type EvaluateEssayResult =
  | { ok: true; evaluation: EssayEvaluation }
  | { ok: false; reason: 'not-configured' | 'network-error'; message: string }

export async function evaluateEssayWithWorker(input: EvaluateEssayInput): Promise<EvaluateEssayResult> {
  if (!workerUrl) {
    return {
      ok: false,
      reason: 'not-configured',
      message: 'Chưa cấu hình Cloudflare Worker LLM (VITE_CF_WORKER_EVAL_URL). Bài làm đã được lưu an toàn để anh trai xem lại.',
    }
  }

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (supabase) {
      const { data } = await supabase.auth.getSession()
      if (data.session?.access_token) {
        headers.Authorization = `Bearer ${data.session.access_token}`
      }
    }

    const res = await fetch(workerUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(input),
    })

    if (!res.ok) {
      return {
        ok: false,
        reason: 'network-error',
        message: `Máy chủ đánh giá tự động phản hồi lỗi (${res.status}). Bài làm của em vẫn đã được lưu.`,
      }
    }

    const json = (await res.json()) as Partial<EssayEvaluation>
    return {
      ok: true,
      evaluation: {
        score: typeof json.score === 'number' ? json.score : 0,
        maxScore: typeof json.maxScore === 'number' ? json.maxScore : 10,
        feedback: typeof json.feedback === 'string' ? json.feedback : 'Đã nhận xét xong.',
        strengths: Array.isArray(json.strengths) ? json.strengths : [],
        improvements: Array.isArray(json.improvements) ? json.improvements : [],
        isAutomated: true,
        evaluatedAt: new Date().toISOString(),
      },
    }
  } catch {
    return {
      ok: false,
      reason: 'network-error',
      message: 'Không kết nối được tới Cloudflare Worker đánh giá tự động. Bài làm đã được lưu.',
    }
  }
}

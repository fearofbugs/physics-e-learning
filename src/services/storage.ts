import type { Assignment, EssaySubmission, Profile } from '../types'
import { supabase } from './supabaseClient'

const PROGRESS_KEY = 'physics-progress'
const ESSAY_PREFIX = 'essay-v2-'

export function loadLocalProgress(userId?: string | null): number[] {
  try {
    return JSON.parse(localStorage.getItem(userId ? `${PROGRESS_KEY}-${userId}` : PROGRESS_KEY) || '[]')
  } catch {
    return []
  }
}

export function saveLocalProgress(ids: number[], userId?: string | null) {
  localStorage.setItem(userId ? `${PROGRESS_KEY}-${userId}` : PROGRESS_KEY, JSON.stringify(ids))
}

export function loadLocalEssay(lessonId: number, exerciseId: string, userId?: string | null): EssaySubmission | null {
  try {
    const raw = localStorage.getItem(`${ESSAY_PREFIX}${userId || 'guest'}-${lessonId}-${exerciseId}`)
    return raw ? (JSON.parse(raw) as EssaySubmission) : null
  } catch {
    return null
  }
}

export function saveLocalEssay(sub: EssaySubmission, userId?: string | null) {
  localStorage.setItem(`${ESSAY_PREFIX}${userId || 'guest'}-${sub.lesson_id}-${sub.exercise_id}`, JSON.stringify(sub))
}

export async function fetchCurrentProfile(): Promise<Profile | null> {
  if (!supabase) return null
  const { data: userRes } = await supabase.auth.getUser()
  if (!userRes.user) return null
  const { data } = await supabase
    .from('profiles')
    .select('id, email, display_name, role')
    .eq('id', userRes.user.id)
    .single()
  return (data as Profile) || null
}

export async function syncProgressFromCloud(userId: string): Promise<number[]> {
  if (!supabase) return loadLocalProgress()
  const { data } = await supabase
    .from('lesson_progress')
    .select('lesson_id')
    .eq('user_id', userId)
    .eq('completed', true)
  if (!data) throw new Error('Không tải được tiến độ từ tài khoản.')
  const ids = data.map(row => row.lesson_id as number)
  saveLocalProgress(ids, userId)
  return ids
}

export async function markLessonCompleted(userId: string | null, lessonId: number, current: number[]): Promise<number[]> {
  const next = current.includes(lessonId) ? current : [...current, lessonId]
  saveLocalProgress(next, userId)
  if (supabase && userId) {
    const { error } = await supabase.from('lesson_progress').upsert(
      { user_id: userId, lesson_id: lessonId, completed: true, completed_at: new Date().toISOString() },
      { onConflict: 'user_id,lesson_id' },
    )
    if (error) throw new Error('Không đồng bộ được tiến độ. Hãy thử lại.')
  }
  return next
}

export async function recordExerciseAttempt(
  userId: string | null,
  lessonId: number,
  exerciseId: string,
  answerRaw: string,
  isCorrect: boolean,
) {
  if (supabase && userId) {
    const { error } = await supabase.from('exercise_attempts').insert({
      user_id: userId,
      lesson_id: lessonId,
      exercise_id: exerciseId,
      answer_raw: answerRaw,
      is_correct: isCorrect,
    })
    if (error) throw new Error('Không lưu được kết quả bài tập.')
  }
}

export async function upsertEssaySubmission(userId: string | null, sub: EssaySubmission) {
  saveLocalEssay(sub, userId)
  if (supabase && userId) {
    const { error } = await supabase.from('essay_submissions').upsert(
      {
        user_id: userId,
        lesson_id: sub.lesson_id,
        exercise_id: sub.exercise_id,
        answer_text: sub.answer_text,
        ai_evaluation: sub.ai_evaluation,
        updated_at: sub.updated_at,
      },
      { onConflict: 'user_id,lesson_id,exercise_id' },
    )
    if (error) throw new Error('Bài đã lưu trên máy nhưng chưa đồng bộ. Hãy thử lưu lại.')
  }
}

export async function fetchStudentAssignments(userId: string | null): Promise<Assignment[]> {
  if (!supabase || !userId) return []
  const { data } = await supabase
    .from('assignments')
    .select('*')
    .eq('student_id', userId)
    .order('created_at', { ascending: false })
  return (data as Assignment[]) || []
}

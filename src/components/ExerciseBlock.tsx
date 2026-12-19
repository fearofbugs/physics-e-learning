import { useState } from 'react'
import type { EssayExercise, EssaySubmission, Exercise, McqExercise, NumericExercise } from '../types'
import { RichText } from './RichText'
import { evaluateEssayWithWorker } from '../services/essayEvaluator'
import { loadLocalEssay, recordExerciseAttempt, upsertEssaySubmission } from '../services/storage'

const difficultyLabel = {
  'nhan-biet': 'Nhận biết',
  'thong-hieu': 'Thông hiểu',
  'van-dung': 'Vận dụng',
}

function McqCard({
  ex,
  index,
  lessonId,
  userId,
}: {
  ex: McqExercise
  index: number
  lessonId: number
  userId: string | null
}) {
  const [selected, setSelected] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)

  const handleCheck = () => {
    if (selected === null) return
    setChecked(true)
    void recordExerciseAttempt(userId, lessonId, ex.id, String(selected), selected === ex.answer).catch(() => window.alert('Không lưu được kết quả lên tài khoản. Hãy thử lại.'))
  }

  return (
    <div className="exercise-card">
      <div className="ex-head">
        <strong>Câu {index + 1} · Trắc nghiệm</strong>
        <span className={`badge badge-${ex.difficulty}`}>{difficultyLabel[ex.difficulty]}</span>
      </div>
      <p className="ex-prompt"><RichText text={ex.prompt} /></p>
      <div className="quiz">
        {ex.options.map((option, i) => (
          <button
            key={option}
            type="button"
            aria-pressed={selected === i}
            className={selected === i ? 'selected' : ''}
            onClick={() => {
              setSelected(i)
              setChecked(false)
            }}
          >
            <RichText text={option} />
          </button>
        ))}
      </div>
      <button type="button" className="primary" disabled={selected === null} onClick={handleCheck}>
        Kiểm tra đáp án
      </button>
      {checked && (
        <div className={`feedback ${selected === ex.answer ? 'ok' : 'warn'}`} role="status">
          <strong>{selected === ex.answer ? 'Chính xác!' : 'Chưa đúng rồi.'}</strong>{' '}
          <RichText text={ex.solution} />
        </div>
      )}
    </div>
  )
}

function NumericCard({
  ex,
  index,
  lessonId,
  userId,
}: {
  ex: NumericExercise
  index: number
  lessonId: number
  userId: string | null
}) {
  const [raw, setRaw] = useState('')
  const [checked, setChecked] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)

  const handleCheck = () => {
    const parsed = Number(raw.trim().replace(',', '.'))
    if (Number.isNaN(parsed) || raw.trim() === '') return
    const ok = Math.abs(parsed - ex.expected) <= ex.tolerance
    setIsCorrect(ok)
    setChecked(true)
    void recordExerciseAttempt(userId, lessonId, ex.id, raw.trim(), ok).catch(() => window.alert('Không lưu được kết quả lên tài khoản. Hãy thử lại.'))
  }

  return (
    <div className="exercise-card">
      <div className="ex-head">
        <strong>Câu {index + 1} · Tính toán</strong>
        <span className={`badge badge-${ex.difficulty}`}>{difficultyLabel[ex.difficulty]}</span>
      </div>
      <p className="ex-prompt"><RichText text={ex.prompt} /></p>
      <div className="numeric-row">
        <input
          type="text"
          inputMode="decimal"
          value={raw}
          onChange={e => {
            setRaw(e.target.value)
            setChecked(false)
          }}
          placeholder={ex.placeholder || 'Nhập đáp án số...'}
          aria-label={`Đáp án câu ${index + 1}`}
        />
        {ex.unit && <span className="unit-pill">{ex.unit}</span>}
        <button type="button" className="primary" disabled={raw.trim() === ''} onClick={handleCheck}>
          Kiểm tra
        </button>
      </div>
      {checked && (
        <div className={`feedback ${isCorrect ? 'ok' : 'warn'}`} role="status">
          <strong>{isCorrect ? 'Chính xác!' : `Chưa đúng (đáp án đúng: ${ex.expected}${ex.unit ? ` ${ex.unit}` : ''}).`}</strong>{' '}
          <RichText text={ex.solution} />
        </div>
      )}
    </div>
  )
}

function EssayCard({
  ex,
  index,
  lessonId,
  lessonTitle,
  userId,
}: {
  ex: EssayExercise
  index: number
  lessonId: number
  lessonTitle: string
  userId: string | null
}) {
  const [submission, setSubmission] = useState<EssaySubmission | null>(() => loadLocalEssay(lessonId, ex.id, userId))
  const [text, setText] = useState(() => loadLocalEssay(lessonId, ex.id, userId)?.answer_text || '')
  const [statusMsg, setStatusMsg] = useState('')
  const [evaluating, setEvaluating] = useState(false)
  const [showSample, setShowSample] = useState(false)

  const handleSaveOnly = async () => {
    const next: EssaySubmission = {
      lesson_id: lessonId,
      exercise_id: ex.id,
      answer_text: text,
      ai_evaluation: submission?.ai_evaluation || null,
      mentor_feedback: submission?.mentor_feedback || null,
      mentor_score: submission?.mentor_score ?? null,
      updated_at: new Date().toISOString(),
    }
    try {
      await upsertEssaySubmission(userId, next)
      setSubmission(next)
      setStatusMsg(userId ? 'Đã lưu bài viết. Người quản lí có thể xem và nhận xét sau.' : 'Đã lưu trên máy này. Đăng nhập để bài mới được đồng bộ.')
    } catch { setStatusMsg('Bài đã lưu trên máy nhưng chưa đồng bộ. Hãy thử lưu lại.') }
  }

  const handleEvaluate = async () => {
    if (!text.trim()) return
    setEvaluating(true)
    setStatusMsg('')
    const res = await evaluateEssayWithWorker({
      lessonId,
      lessonTitle,
      exerciseId: ex.id,
      questionPrompt: ex.prompt,
      rubric: ex.rubric,
      sampleSolution: ex.sampleSolution,
      studentAnswer: text,
    })

    const next: EssaySubmission = {
      lesson_id: lessonId,
      exercise_id: ex.id,
      answer_text: text,
      ai_evaluation: res.ok ? res.evaluation : submission?.ai_evaluation || null,
      mentor_feedback: submission?.mentor_feedback || null,
      mentor_score: submission?.mentor_score ?? null,
      updated_at: new Date().toISOString(),
    }
    try {
      await upsertEssaySubmission(userId, next)
      setSubmission(next)
      setStatusMsg(res.ok ? 'Đã lưu và nhận đánh giá tự động.' : res.message)
    } catch { setStatusMsg('Bài đã lưu trên máy nhưng chưa đồng bộ. Hãy thử lưu lại.') }
    setEvaluating(false)
  }

  return (
    <div className="exercise-card essay-card">
      <div className="ex-head">
        <strong>Câu {index + 1} · Tự luận</strong>
        <span className={`badge badge-${ex.difficulty}`}>{difficultyLabel[ex.difficulty]}</span>
      </div>
      <p className="ex-prompt"><RichText text={ex.prompt} /></p>
      <textarea
        className="essay"
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Hãy trình bày câu trả lời đầy đủ bằng lời giải thích của bạn..."
        aria-label={`Bài tự luận câu ${index + 1}`}
      />
      <div className="essay-actions">
        <button type="button" className="secondary" disabled={!text.trim()} onClick={() => void handleSaveOnly()}>
          Lưu nháp
        </button>
        <button type="button" className="primary" disabled={!text.trim() || evaluating} onClick={() => void handleEvaluate()}>
          {evaluating ? 'Đang gửi đánh giá...' : 'Nộp & Đánh giá tự động'}
        </button>
        <button type="button" className="link-btn" onClick={() => setShowSample(s => !s)}>
          {showSample ? 'Ẩn lời giải tham khảo' : 'Xem lời giải tham khảo'}
        </button>
      </div>

      {statusMsg && <p className="essay-status" role="status">{statusMsg}</p>}

      {submission?.ai_evaluation && (
        <div className="ai-eval-box">
          <div className="ai-eval-head">
            <span>Đánh giá tự động (AI)</span>
            <strong>{submission.ai_evaluation.score}/{submission.ai_evaluation.maxScore} điểm</strong>
          </div>
          <p>{submission.ai_evaluation.feedback}</p>
          {submission.ai_evaluation.strengths.length > 0 && (
            <p className="eval-list"><strong>Điểm tốt:</strong> {submission.ai_evaluation.strengths.join('; ')}</p>
          )}
          {submission.ai_evaluation.improvements.length > 0 && (
            <p className="eval-list"><strong>Cần bổ sung:</strong> {submission.ai_evaluation.improvements.join('; ')}</p>
          )}
        </div>
      )}

      {showSample && (
        <div className="sample-solution">
          <strong>Lời giải tham khảo:</strong>
          <p><RichText text={ex.sampleSolution} /></p>
        </div>
      )}
    </div>
  )
}

export function ExerciseBlock({
  exercises,
  lessonId,
  lessonTitle,
  userId,
}: {
  exercises: Exercise[]
  lessonId: number
  lessonTitle: string
  userId: string | null
}) {
  return (
    <div className="exercise-list">
      {exercises.map((ex, idx) => {
        if (ex.kind === 'mcq') {
          return <McqCard key={ex.id} ex={ex} index={idx} lessonId={lessonId} userId={userId} />
        }
        if (ex.kind === 'numeric') {
          return <NumericCard key={ex.id} ex={ex} index={idx} lessonId={lessonId} userId={userId} />
        }
        return <EssayCard key={`${lessonId}-${ex.id}`} ex={ex} index={idx} lessonId={lessonId} lessonTitle={lessonTitle} userId={userId} />
      })}
    </div>
  )
}

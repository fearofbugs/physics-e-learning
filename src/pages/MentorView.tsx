import { useEffect, useState } from 'react'
import { lessons } from '../data/curriculum'
import { ChatMarkdown } from '../components/ChatMarkdown'
import { isSupabaseConfigured, supabase } from '../services/supabaseClient'
import type { Assignment, EssaySubmission, Profile } from '../types'

type Attempt = { id: string; user_id: string; lesson_id: number; exercise_id: string; answer_raw: string; is_correct: boolean; created_at: string }
type ChatEntry = { id: string; question: string; answer: string | null; created_at: string }
type ProgressRow = { user_id: string; lesson_id: number; completed: boolean }

export function MentorView({ onExit }: { onExit: () => void }) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')

  const [students, setStudents] = useState<Profile[]>([])
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [progressRows, setProgressRows] = useState<ProgressRow[]>([])
  const [essays, setEssays] = useState<EssaySubmission[]>([])
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [chatEntries, setChatEntries] = useState<ChatEntry[]>([])
  const [chatOffset, setChatOffset] = useState(0)
  const [hasMoreChat, setHasMoreChat] = useState(false)
  const [chatError, setChatError] = useState('')
  const [dataError, setDataError] = useState('')
  const [assignments, setAssignments] = useState<Assignment[]>([])

  // New assignment form
  const [assignLessonId, setAssignLessonId] = useState(4)
  const [assignTitle, setAssignTitle] = useState('')
  const [assignNote, setAssignNote] = useState('')
  const [assignDue, setAssignDue] = useState('')
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>({})

  const loadMentorData = async (currentProfile: Profile) => {
    if (!supabase || currentProfile.role !== 'admin') return
    setDataError('')
    const { data: recent, error: attemptsError } = await supabase.from('exercise_attempts').select('id, user_id, lesson_id, exercise_id, answer_raw, is_correct, created_at').order('created_at', { ascending: false }).limit(100)
    if (attemptsError) setDataError('Không tải được lượt làm bài.')
    setAttempts((recent as Attempt[]) || [])
    const { data: st, error: studentsError } = await supabase.from('profiles').select('id, email, display_name, role').eq('role', 'user')
    if (studentsError) setDataError('Không tải được danh sách học sinh.')
    const studentList = (st as Profile[]) || []
    setStudents(studentList)
    const firstId = studentList[0]?.id || ''
    setSelectedStudentId(prev => prev || firstId)

    const { data: prog } = await supabase.from('lesson_progress').select('user_id, lesson_id, completed').eq('completed', true)
    setProgressRows((prog as ProgressRow[]) || [])

    const { data: ess } = await supabase.from('essay_submissions').select('*').order('updated_at', { ascending: false })
    setEssays((ess as EssaySubmission[]) || [])

    const { data: asg } = await supabase.from('assignments').select('*').order('created_at', { ascending: false })
    setAssignments((asg as Assignment[]) || [])
  }

  useEffect(() => {
    const init = async () => {
      if (!supabase) {
        setLoading(false)
        return
      }
      const { data: userRes } = await supabase.auth.getUser()
      if (userRes.user) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('id, email, display_name, role')
          .eq('id', userRes.user.id)
          .single()
        if (prof) {
          const p = prof as Profile
          setProfile(p)
          if (p.role === 'admin') await loadMentorData(p)
        }
      }
      setLoading(false)
    }
    void init()
  }, [])

  const loadChat = async (studentId: string, offset: number) => {
    if (!supabase || !studentId) return
    const { data, error } = await supabase.from('chat_history').select('id, question, answer, created_at')
      .eq('user_id', studentId).order('created_at', { ascending: false }).order('id', { ascending: false }).range(offset, offset + 19)
    if (error) { setChatError('Không tải được lịch sử trò chuyện.'); return }
    const entries = (data as ChatEntry[]) || []
    setChatEntries(previous => offset === 0 ? entries : [...previous, ...entries])
    setChatOffset(offset + entries.length)
    setHasMoreChat(entries.length === 20)
    setChatError('')
  }

  useEffect(() => {
    if (selectedStudentId) void Promise.resolve().then(() => loadChat(selectedStudentId, 0))
  }, [selectedStudentId])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setAuthError('')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error || !data.user) {
      setAuthError(error?.message || 'Đăng nhập thất bại.')
      return
    }
    const { data: prof } = await supabase
      .from('profiles')
      .select('id, email, display_name, role')
      .eq('id', data.user.id)
      .single()
    if (!prof) {
      setAuthError('Tài khoản chưa có hồ sơ trong bảng profiles.')
      return
    }
    const p = prof as Profile
    setProfile(p)
    if (p.role === 'admin') await loadMentorData(p)
  }

  const handleLogout = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setProfile(null)
  }

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase || !profile || !selectedStudentId || !assignTitle.trim()) return
    const { error } = await supabase.from('assignments').insert({
      student_id: selectedStudentId,
      mentor_id: profile.id,
      lesson_id: assignLessonId,
      title: assignTitle.trim(),
      note: assignNote.trim() || null,
      due_date: assignDue || null,
      status: 'pending',
    })
    if (error) { setDataError('Không giao được bài. Hãy thử lại.'); return }
    setAssignTitle('')
    setAssignNote('')
    setAssignDue('')
    await loadMentorData(profile)
  }

  const handleSaveFeedback = async (essay: EssaySubmission) => {
    if (!supabase || !profile || !essay.id) return
    const fb = feedbackDrafts[essay.id] ?? essay.mentor_feedback ?? ''
    const { error } = await supabase.from('essay_submissions').update({ mentor_feedback: fb }).eq('id', essay.id)
    if (error) { setDataError('Không lưu được nhận xét. Hãy thử lại.'); return }
    await loadMentorData(profile)
  }

  if (loading) {
    return <div className="mentor-shell"><p>Đang kiểm tra quyền truy cập...</p></div>
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="mentor-shell">
        <div className="mentor-card">
          <span className="eyebrow">KHU VỰC QUẢN LÍ</span>
          <h1>Chưa cấu hình Supabase</h1>
          <p>
            Khu vực quản lí chỉ hoạt động khi đã kết nối
            Supabase Auth và chạy migration <code>supabase/migrations/001_init.sql</code> với tài khoản có <code>role = &apos;admin&apos;</code>.
          </p>
          <button type="button" className="secondary" onClick={onExit}>← Quay về trang học</button>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="mentor-shell">
        <form className="mentor-card" onSubmit={handleLogin}>
          <span className="eyebrow">KHU VỰC QUẢN LÍ</span>
          <h1>Đăng nhập quản lí học tập</h1>
          <p>Chỉ tài khoản có vai trò <code>mentor</code> trong Supabase mới xem và giao bài được.</p>
          <label className="field">
            Email
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} />
          </label>
          <label className="field">
            Mật khẩu
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)} />
          </label>
          {authError && <p className="feedback warn">{authError}</p>}
          <div className="essay-actions">
            <button type="submit" className="primary">Đăng nhập</button>
            <button type="button" className="secondary" onClick={onExit}>Quay về trang học</button>
          </div>
        </form>
      </div>
    )
  }

  if (profile.role !== 'admin') {
    return (
      <div className="mentor-shell">
        <div className="mentor-card">
          <span className="eyebrow">TRUY CẬP BỊ TỪ CHỐI</span>
          <h1>Đây là khu vực quản lí</h1>
          <p>Tài khoản <strong>{profile.email}</strong> đang ở vai trò học sinh nên không thể truy cập bảng điều khiển này.</p>
          <div className="essay-actions">
            <button type="button" className="primary" onClick={onExit}>Về trang học</button>
            <button type="button" className="secondary" onClick={() => void handleLogout()}>Đăng xuất</button>
          </div>
        </div>
      </div>
    )
  }

  const studentEssays = essays.filter(e => e.user_id === selectedStudentId)
  const studentAssignments = assignments.filter(a => a.student_id === selectedStudentId)
  const studentAttempts = attempts.filter(a => a.user_id === selectedStudentId)
  const studentProgress = progressRows.filter(r => r.user_id === selectedStudentId).map(r => r.lesson_id)

  return (
    <div className="mentor-shell wide">
      <header className="mentor-header">
        <div>
          <span className="eyebrow">KHU VỰC QUẢN LÍ</span>
          <h1>Theo dõi tiến độ và giao bài</h1>
        </div>
        <div className="essay-actions">
          <button type="button" className="secondary" onClick={onExit}>Xem trang học</button>
          <button type="button" className="secondary" onClick={() => void handleLogout()}>Đăng xuất</button>
        </div>
      </header>

      {dataError && <p className="feedback warn" role="alert">{dataError}</p>}
      <div className="mentor-grid">
        <section className="mentor-card">
          <h2>Tiến độ học sinh</h2>
          {students.length === 0 ? (
            <p>Chưa có tài khoản học sinh nào trong bảng <code>profiles</code>.</p>
          ) : (
            <>
              <label className="field">
                Chọn học sinh
                <select value={selectedStudentId} onChange={e => setSelectedStudentId(e.target.value)}>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.display_name || s.email}</option>
                  ))}
                </select>
              </label>
              <p>Đã hoàn thành: <strong>{studentProgress.length}/{lessons.length} bài (tự đánh dấu)</strong></p>
            </>
          )}

          <ul>{lessons.map(l => <li key={l.id}>{studentProgress.includes(l.id) ? '✓' : '○'} Bài {l.id}: {l.title}</li>)}</ul>
          <h3>Lượt làm bài gần đây</h3>
          {studentAttempts.length === 0 ? <p>Chưa có lượt làm bài được lưu.</p> : <ul>{studentAttempts.map(a => <li key={a.id}>Bài {a.lesson_id} · {a.exercise_id} · {a.is_correct ? 'Đúng' : 'Chưa đúng'} · Đáp án: {a.answer_raw} · {new Date(a.created_at).toLocaleString('vi-VN')}</li>)}</ul>}
          <h3>Giao bài mới</h3>
          <form onSubmit={handleCreateAssignment} className="assign-form">
            <label className="field">
              Bài học
              <select value={assignLessonId} onChange={e => setAssignLessonId(Number(e.target.value))}>
                {lessons.map(l => <option key={l.id} value={l.id}>Bài {l.id}: {l.title}</option>)}
              </select>
            </label>
            <label className="field">
              Tiêu đề phiếu bài
              <input type="text" required placeholder="VD: Làm hết tự luận bài Khúc xạ" value={assignTitle} onChange={e => setAssignTitle(e.target.value)} />
            </label>
            <label className="field">
              Ghi chú
              <input type="text" placeholder="Chú ý đổi đơn vị trước khi tính..." value={assignNote} onChange={e => setAssignNote(e.target.value)} />
            </label>
            <label className="field">
              Hạn hoàn thành
              <input type="date" value={assignDue} onChange={e => setAssignDue(e.target.value)} />
            </label>
            <button type="submit" className="primary" disabled={!selectedStudentId}>Giao bài</button>
          </form>
        </section>

        <section className="mentor-card">
          <h2>Bài tự luận đã nộp ({studentEssays.length})</h2>
          {studentEssays.length === 0 ? (
            <p className="muted">Chưa có bài tự luận nào được nộp lên hệ thống.</p>
          ) : (
            <div className="mentor-essays">
              {studentEssays.map(es => {
                const lessonTitle = lessons.find(l => l.id === es.lesson_id)?.title || `Bài ${es.lesson_id}`
                const key = es.id || `${es.lesson_id}-${es.exercise_id}`
                return (
                  <div key={key} className="mentor-essay-item">
                    <strong>{lessonTitle} · {es.exercise_id}</strong>
                    <p>{es.answer_text}</p>
                    {es.ai_evaluation && (
                      <small>AI gợi ý: {es.ai_evaluation.score}/10 — {es.ai_evaluation.feedback}</small>
                    )}
                    <div className="numeric-row">
                      <input
                        type="text"
                        placeholder="Nhập nhận xét..."
                        value={feedbackDrafts[key] ?? es.mentor_feedback ?? ''}
                        onChange={e => setFeedbackDrafts(prev => ({ ...prev, [key]: e.target.value }))}
                      />
                      <button type="button" className="secondary" onClick={() => void handleSaveFeedback(es)}>
                        Lưu nhận xét
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          <h3>Lịch sử trò chuyện AI</h3>
          <p>Câu hỏi và phản hồi được lưu khi sử dụng trợ lí.</p>
          {chatError && <p className="feedback warn" role="alert">{chatError}</p>}
          {chatEntries.length === 0 && !chatError ? <p>Chưa có câu hỏi được lưu.</p> : chatEntries.map(entry => <div key={entry.id} className="mentor-essay-item">
            <small>{new Date(entry.created_at).toLocaleString('vi-VN')}</small>
            <p><strong>Câu hỏi:</strong> {entry.question}</p>
            <strong>AI:</strong> {entry.answer ? <ChatMarkdown text={entry.answer} /> : <p>Chưa có phản hồi được lưu.</p>}
          </div>)}
          {hasMoreChat && <button type="button" className="secondary" onClick={() => void loadChat(selectedStudentId, chatOffset)}>Xem thêm</button>}

          <h3>Bài đã giao ({studentAssignments.length})</h3>
          {studentAssignments.map(a => (
            <div key={a.id} className="assignment">
              <div>
                <strong>{a.title}</strong>
                <small>Bài {a.lesson_id} · Hạn: {a.due_date || 'Không đặt'}</small>
              </div>
              <span>{a.status === 'pending' ? 'Chưa nộp' : a.status === 'submitted' ? 'Đã nộp' : 'Đã xem'}</span>
              {a.status === 'submitted' && <button type="button" className="secondary" onClick={() => { void (async () => { if (!supabase || !profile) return; const { error } = await supabase.from('assignments').update({ status: 'reviewed' }).eq('id', a.id); if (error) { setDataError('Không cập nhật được trạng thái.'); return } await loadMentorData(profile) })() }}>Đánh dấu đã xem</button>}
            </div>
          ))}
        </section>
      </div>
    </div>
  )
}

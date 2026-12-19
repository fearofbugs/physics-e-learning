import { useEffect, useState } from 'react'
import './App.css'
import { Latex } from './components/Latex'
import { RichText } from './components/RichText'
import { SimulationView } from './components/Experiments'
import { ExerciseBlock } from './components/ExerciseBlock'
import { lessons, subjects, topicReviews, topics } from './data/curriculum'
import { MentorView } from './pages/MentorView'
import { isSupabaseConfigured, supabase } from './services/supabaseClient'
import {
  fetchCurrentProfile,
  fetchStudentAssignments,
  loadLocalProgress,
  markLessonCompleted,
  syncProgressFromCloud,
} from './services/storage'
import type { Assignment, Lesson, Profile } from './types'

type Screen = 'home' | 'lesson' | 'review' | 'dashboard'

function App() {
  const [isMentorRoute, setIsMentorRoute] = useState(() => window.location.hash === '#/mentor')
  const [screen, setScreen] = useState<Screen>('home')
  const [selected, setSelected] = useState<Lesson | null>(null)
  const [reviewTopicNo, setReviewTopicNo] = useState<number>(1)
  const [largeText, setLargeText] = useState(false)
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({})
  const [revealedExamples, setRevealedExamples] = useState<Record<string, boolean>>({})

  const [profile, setProfile] = useState<Profile | null>(null)
  const [loginOpen, setLoginOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')

  const [progress, setProgress] = useState<number[]>(loadLocalProgress)
  const [assignments, setAssignments] = useState<Assignment[]>([])

  useEffect(() => {
    const onHash = () => setIsMentorRoute(window.location.hash === '#/mentor')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured) return
    const loadUser = async () => {
      const prof = await fetchCurrentProfile()
      setProfile(prof)
      if (prof) {
        const synced = await syncProgressFromCloud(prof.id).catch(() => { setAuthError('Không tải được tiến độ; đang hiển thị dữ liệu trên máy.'); return loadLocalProgress(prof.id) })
        setProgress(synced)
        const asg = await fetchStudentAssignments(prof.id)
        setAssignments(asg)
      } else {
        setProgress(loadLocalProgress())
        setAssignments([])
      }
    }
    void loadUser()
  }, [isMentorRoute])

  if (isMentorRoute) {
    return (
      <MentorView
        onExit={() => {
          window.location.hash = ''
          setIsMentorRoute(false)
        }}
      />
    )
  }

  const back = () => {
    setScreen('home')
    setSelected(null)
    window.scrollTo({ top: 0 })
  }

  const openLesson = (lesson: Lesson) => {
    setSelected(lesson)
    setRevealedHints({})
    setRevealedExamples({})
    setScreen('lesson')
    window.scrollTo({ top: 0 })
  }

  const openReview = (topicNo: number) => {
    setReviewTopicNo(topicNo)
    setScreen('review')
    window.scrollTo({ top: 0 })
  }

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setAuthError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setAuthError('Sai email hoặc mật khẩu.')
      return
    }
    const prof = await fetchCurrentProfile()
    setProfile(prof)
    setLoginOpen(false)
    setPassword('')
    if (!prof) setAuthError('Tài khoản chưa có hồ sơ. Hãy liên hệ người quản lí.')
    if (prof) {
      setProgress(await syncProgressFromCloud(prof.id).catch(() => { setAuthError('Không tải được tiến độ; đang hiển thị dữ liệu trên máy.'); return loadLocalProgress(prof.id) }))
      setAssignments(await fetchStudentAssignments(prof.id))
    }
  }

  const handleLogout = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setProfile(null)
    setAssignments([])
    setPassword('')
    setProgress(loadLocalProgress())
  }

  const currentIdx = selected ? lessons.findIndex(l => l.id === selected.id) : -1
  const prevLesson = currentIdx > 0 ? lessons[currentIdx - 1] : null
  const nextLesson = currentIdx >= 0 && currentIdx < lessons.length - 1 ? lessons[currentIdx + 1] : null
  const activeReview = topicReviews.find(r => r.topicNo === reviewTopicNo) || topicReviews[0]

  return (
    <div className={`app ${screen === 'lesson' || screen === 'review' ? 'lesson-mode' : ''} ${largeText ? 'large-text' : ''}`}>
      {screen !== 'lesson' && screen !== 'review' && (
        <aside className="sidebar">
          <button type="button" className="brand" onClick={back}>
            <span>✳</span>
            <div>
              Học cùng nhau
              <small>Khoa học tự nhiên 9</small>
            </div>
          </button>

          <div className="side-label">MÔN HỌC</div>
          <div className="subject-pills">
            {subjects.map(sub => (
              <span key={sub.id} className={sub.active ? 'subj active' : 'subj'}>
                {sub.label}
                <small>{sub.note}</small>
              </span>
            ))}
          </div>

          <div className="side-label">KHÔNG GIAN HỌC TẬP</div>
          <button type="button" className={screen === 'home' ? 'nav active' : 'nav'} onClick={back}>
            ⌂　Lộ trình bài học
          </button>
          <button type="button" className={screen === 'dashboard' ? 'nav active' : 'nav'} onClick={() => setScreen('dashboard')}>
            ◉　Tiến độ & Bài được giao
          </button>

          {profile?.role === 'admin' && <a className="nav" href="#/mentor">◉　Quản lí học tập</a>}

          {isSupabaseConfigured && (
            <div className="auth-box">
              {profile ? (
                <>
                  <small>Đã đăng nhập: <strong>{profile.email}</strong></small>
                  <button type="button" className="link-btn" onClick={() => void handleLogout()}>Đăng xuất</button>
                </>
              ) : (
                <>
                  <button type="button" className="secondary" onClick={() => setLoginOpen(o => !o)}>
                    Đăng nhập đồng bộ
                  </button>
                  {loginOpen && (
                    <form onSubmit={handleStudentLogin} className="mini-login">
                      <input type="email" required placeholder="Email học sinh" value={email} onChange={e => setEmail(e.target.value)} />
                      <input type="password" required placeholder="Mật khẩu" value={password} onChange={e => setPassword(e.target.value)} />
                      {authError && <small className="err-text">{authError}</small>}
                      <button type="submit" className="primary">Vào học</button>
                    </form>
                  )}
                </>
              )}
            </div>
          )}

          {authError && <p className="feedback warn" role="alert">{authError}</p>}
          <p className="side-note">
            Chân trời sáng tạo<br />
            {profile ? 'Đang đồng bộ đám mây' : 'Lưu trên máy này · đăng nhập để đồng bộ tiến độ'}
          </p>
        </aside>
      )}

      <main>
        {screen === 'lesson' && selected && (
          <>
            <div className="lesson-toolbar">
              <button type="button" className="back" onClick={back}>
                ← <span>Quay lại lộ trình</span>
              </button>
              <span className="toolbar-title">Bài {selected.id} · {selected.title}</span>
              <button
                type="button"
                className="font-toggle"
                onClick={() => setLargeText(t => !t)}
                aria-label="Đổi cỡ chữ"
              >
                {largeText ? 'Cỡ chữ chuẩn' : 'Chữ lớn +'}
              </button>
              <span className="step-count">{progress.includes(selected.id) ? '✓ Đã hoàn thành' : `Bài ${selected.id}/${lessons.length}`}</span>
            </div>

            <div className="lesson-heading">
              <span className="eyebrow">CHỦ ĐỀ {selected.topicNo} · {selected.topic.toUpperCase()}</span>
              <h1>{selected.title}</h1>
              <p><RichText text={selected.opening} /></p>
              <ul className="goals-list">
                {selected.goals.map(g => (
                  <li key={g}><RichText text={g} /></li>
                ))}
              </ul>
            </div>

            <section className="lab" aria-labelledby="experiment-title">
              <span className="eyebrow">THÍ NGHIỆM TƯƠNG TÁC</span>
              <h2 id="experiment-title"><RichText text={selected.prompt} /></h2>
              <SimulationView type={selected.simulation} />
              <p className="caption">
                Mô hình lí tưởng phục vụ trực quan khái niệm. Các con số trên thanh trượt là tham số giả lập, không phải dữ liệu đo thực nghiệm.
              </p>
            </section>

            <article className="reading">
              <div className="simple-explanation">
                <span>Nói nôm na cho dễ hiểu</span>
                <p><RichText text={selected.simple} /></p>
              </div>

              <span className="eyebrow">KIẾN THỨC TỪNG BƯỚC</span>
              {selected.steps.map(step => (
                <div key={step.title} className="concept-step">
                  <h2><RichText text={step.title} /></h2>
                  <p><RichText text={step.explanation} /></p>
                  {step.analogy && (
                    <div className="callout analogy">
                      <strong>Ví dụ đời thường:</strong> <RichText text={step.analogy} />
                    </div>
                  )}
                  {step.observePrompt && (
                    <div className="callout observe">
                      <strong>Thử quan sát ngay:</strong> <RichText text={step.observePrompt} />
                    </div>
                  )}
                </div>
              ))}

              <h2>Công thức & Ký hiệu cần nhớ</h2>
              {selected.formulas.map(f => (
                <div key={f.label} className="formula">
                  <div className="formula-label">{f.label}</div>
                  <Latex value={f.latex} block />
                  <small><RichText text={f.symbols} /></small>
                  {f.condition && <small className="formula-cond">Điều kiện / Lưu ý: <RichText text={f.condition} /></small>}
                </div>
              ))}

              <h2>Ví dụ minh họa từng bước</h2>
              <p className="muted-note">Hãy tự nháp thử trước khi mở gợi ý hoặc lời giải chi tiết nhé.</p>
              {selected.examples.map(ex => {
                const showHint = Boolean(revealedHints[ex.id])
                const showSol = Boolean(revealedExamples[ex.id])
                return (
                  <div key={ex.id} className="example-box">
                    <h3>{ex.title}</h3>
                    <p><RichText text={ex.problem} /></p>
                    <div className="essay-actions">
                      {ex.hint && (
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => setRevealedHints(p => ({ ...p, [ex.id]: !p[ex.id] }))}
                        >
                          {showHint ? 'Ẩn gợi ý' : 'Xem gợi ý'}
                        </button>
                      )}
                      <button
                        type="button"
                        className="primary"
                        onClick={() => setRevealedExamples(p => ({ ...p, [ex.id]: !p[ex.id] }))}
                      >
                        {showSol ? 'Ẩn lời giải' : 'Xem lời giải từng bước'}
                      </button>
                    </div>
                    {showHint && ex.hint && (
                      <div className="callout observe"><RichText text={ex.hint} /></div>
                    )}
                    {showSol && (
                      <div className="example-solution">
                        <ol className="worked-example">
                          {ex.steps.map(line => (
                            <li key={line}><RichText text={line} /></li>
                          ))}
                        </ol>
                        <p className="final-ans"><strong>Kết luận:</strong> <RichText text={ex.finalAnswer} /></p>
                      </div>
                    )}
                  </div>
                )
              })}

              <div className="two-col-notes">
                <div className="note-box warn-box">
                  <h3>Lỗi hay nhầm</h3>
                  <ul>
                    {selected.misconceptions.map(m => <li key={m}><RichText text={m} /></li>)}
                  </ul>
                </div>
                <div className="note-box ok-box">
                  <h3>Ghi nhớ nhanh</h3>
                  <ul>
                    {selected.recap.map(r => <li key={r}><RichText text={r} /></li>)}
                  </ul>
                </div>
              </div>

              <p className="lesson-source">
                Nguồn đối chiếu: {selected.source} (đối chiếu theo SGK KHTN 9 Chân trời sáng tạo). Nội dung tự biên soạn để dễ học.
              </p>

              <h2>Luyện tập & Tự luận ({selected.exercises.length} câu)</h2>
              <ExerciseBlock
                exercises={selected.exercises}
                lessonId={selected.id}
                lessonTitle={selected.title}
                userId={profile?.id || null}
              />

              <div className="lesson-actions">
                <div className="nav-pair">
                  {prevLesson && (
                    <button type="button" className="secondary" onClick={() => openLesson(prevLesson)}>
                      ← Bài {prevLesson.id}
                    </button>
                  )}
                  {nextLesson && (
                    <button type="button" className="secondary" onClick={() => openLesson(nextLesson)}>
                      Bài {nextLesson.id} →
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  className="primary"
                  onClick={() => {
                    void markLessonCompleted(profile?.id || null, selected.id, progress).then(setProgress).catch(() => setAuthError('Không đồng bộ được tiến độ. Hãy thử lại.'))
                  }}
                >
                  {progress.includes(selected.id) ? '✓ Đã hoàn thành bài này' : 'Đánh dấu hoàn thành bài'}
                </button>
              </div>
            </article>
          </>
        )}

        {screen === 'review' && (
          <>
            <div className="lesson-toolbar">
              <button type="button" className="back" onClick={back}>
                ← <span>Quay lại lộ trình</span>
              </button>
              <span className="toolbar-title">Ôn tập Chủ đề {activeReview.topicNo}: {activeReview.title}</span>
            </div>
            <article className="reading review-reading">
              <span className="eyebrow">ÔN TẬP CHỦ ĐỀ {activeReview.topicNo}</span>
              <h1>{activeReview.title}</h1>
              <div className="note-box ok-box">
                <h3>Tóm tắt trọng tâm</h3>
                <ul>
                  {activeReview.summaryPoints.map(pt => <li key={pt}><RichText text={pt} /></li>)}
                </ul>
              </div>

              <h2>Công thức cốt lõi</h2>
              {activeReview.keyFormulas.map(f => (
                <div key={f.label} className="formula">
                  <div className="formula-label">{f.label}</div>
                  <Latex value={f.latex} block />
                  <small><RichText text={f.symbols} /></small>
                </div>
              ))}

              <h2>Các bài học trong chủ đề</h2>
              <div className="review-grid">
                {lessons.filter(l => l.topicNo === activeReview.topicNo).map(l => (
                  <button type="button" key={l.id} onClick={() => openLesson(l)}>
                    <small>Bài {l.id}</small>
                    <strong>{l.title}</strong>
                    <span>{progress.includes(l.id) ? '✓ Đã học' : 'Mở bài học ↗'}</span>
                  </button>
                ))}
              </div>

              <h2>Bài tập tổng hợp chủ đề</h2>
              <ExerciseBlock
                exercises={activeReview.exercises}
                lessonId={100 + activeReview.topicNo}
                lessonTitle={`Ôn tập ${activeReview.title}`}
                userId={profile?.id || null}
              />
            </article>
          </>
        )}

        {screen === 'home' && (
          <>
            <header>
              <span>Vật lí 9 <span className="muted">/ Chân trời sáng tạo</span></span>
              <span className="muted">Học từng bước, hiểu bản chất ✳</span>
            </header>
            <section className="hero">
              <div>
                <span className="eyebrow">●　MỘT CHÚT KHOA HỌC MỖI NGÀY</span>
                <h1>Học cách thế giới<br /><em>vận hành.</em></h1>
                <p>Giải thích nôm na dễ hiểu, thí nghiệm 2D/3D tương tác được, ví dụ từng bước và bài tập tự luận có phản hồi.</p>
                <button type="button" className="primary" onClick={() => openLesson(lessons[2])}>
                  Thử bài Khúc xạ ánh sáng ↗
                </button>
              </div>
              <div className="art" aria-hidden="true"><i /><i /><b /><span>✳</span></div>
            </section>
            <div className="heading">
              <div>
                <span className="eyebrow">LỘ TRÌNH HỌC TẬP</span>
                <h2>Hôm nay, mình khám phá gì?</h2>
                <p>Chọn một bài học hoặc vào ôn tập cuối chủ đề.</p>
              </div>
              <span className="muted">{topics.length} chủ đề · {lessons.length} bài · {topicReviews.length} bài ôn tập</span>
            </div>
            <div className="grid">
              {topics.map(topic => {
                const topicLessons = lessons.filter(l => l.topicNo === topic.no)
                return (
                  <section className="chapter" style={{ '--topic': topic.color } as React.CSSProperties} key={topic.no}>
                    <div className="chapter-title">
                      <span className="number">0{topic.no}</span>
                      <div><small>Chủ đề {topic.no}</small><h3>{topic.title}</h3></div>
                    </div>
                    {topicLessons.map(l => (
                      <button type="button" className="lesson" key={l.id} onClick={() => openLesson(l)}>
                        <span>Bài {l.id}. {l.title}</span>
                        <small>{progress.includes(l.id) ? '✓ Đã học' : `${l.exercises.length} bài tập ↗`}</small>
                      </button>
                    ))}
                    <button type="button" className="review-link" onClick={() => openReview(topic.no)}>
                      Ôn tập chủ đề {topic.no} →
                    </button>
                  </section>
                )
              })}
            </div>
          </>
        )}

        {screen === 'dashboard' && (
          <>
            <header>
              <span>Tiến độ học tập</span>
              <span className="muted">{profile ? profile.display_name || profile.email : 'Chế độ lưu trên máy'}</span>
            </header>
            <section className="dashboard">
              <span className="eyebrow">{profile ? 'ĐỒNG BỘ TÀI KHOẢN HỌC SINH' : 'THEO DÕI TRÊN MÁY NÀY'}</span>
              <h1>Chuyến đi học Vật lí</h1>
              <div className="stats">
                <div><strong>{progress.length}</strong><span> bài đã hoàn thành</span></div>
                <div><strong>{lessons.length - progress.length}</strong><span> bài còn lại</span></div>
                <div><strong>{progress.length >= 3 ? 'Đều đặn' : 'Mới bắt đầu'}</strong><span> trạng thái</span></div>
              </div>

              <h2>Tiến độ theo chủ đề</h2>
              {topics.map(topic => {
                const list = lessons.filter(l => l.topicNo === topic.no)
                const done = list.filter(l => progress.includes(l.id)).length
                return (
                  <div className="progress-row" key={topic.no}>
                    <div><strong>{topic.title}</strong><span>{done}/{list.length} bài</span></div>
                    <div className="progress-track"><i style={{ width: `${(done / list.length) * 100}%` }} /></div>
                  </div>
                )
              })}

              <h2>Bài tập được giao</h2>
              {assignments.length === 0 ? (
                <p className="muted-note">
                  {profile
                    ? 'Hiện chưa có bài tập được giao.'
                    : 'Đăng nhập để nhận bài tập được giao trên nhiều thiết bị.'}
                </p>
              ) : (
                assignments.map(a => {
                  const targetLesson = lessons.find(l => l.id === a.lesson_id)
                  return (
                    <div key={a.id} className="assignment">
                      <div>
                        <strong>{a.title}</strong>
                        <small>
                          Bài {a.lesson_id} · Hạn: {a.due_date || 'Không đặt'}
                          {a.note ? ` · Ghi chú: ${a.note}` : ''}
                        </small>
                      </div>
                      <span>{a.status === 'pending' ? 'Chưa nộp' : a.status === 'submitted' ? 'Đã nộp' : 'Đã xem'}</span>
                      {a.status === 'pending' && supabase && <button type="button" className="secondary" onClick={() => { void (async () => { const { error } = await supabase!.from('assignments').update({ status: 'submitted' }).eq('id', a.id); if (error) { setAuthError('Không nộp được bài giao. Hãy thử lại.'); return } setAssignments(await fetchStudentAssignments(profile?.id || null)) })() }}>Đánh dấu đã nộp</button>}
                      {targetLesson && (
                        <button type="button" className="secondary" onClick={() => openLesson(targetLesson)}>
                          Mở bài
                        </button>
                      )}
                    </div>
                  )
                })
              )}
            </section>
          </>
        )}

        {screen === 'home' && <footer>Nội dung theo cấu trúc SGK KHTN 9 Chân trời sáng tạo · Vật lí 9</footer>}
      </main>
    </div>
  )
}

export default App

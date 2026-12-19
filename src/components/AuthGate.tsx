import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { supabase } from '../services/supabaseClient'
import './AuthGate.css'

type AuthMode = 'login' | 'forgot' | 'reset'

const dailyQuotes = [
  { text: 'Hãy cố gắng hết sức. Và hãy yêu thích điều mình làm!', author: 'Katherine Johnson', source: 'https://science.nasa.gov/people/katherine-johnson/' },
  { text: 'Đừng bao giờ bỏ cuộc! Hãy tập trung và nỗ lực vì ước mơ của mình!', author: 'Khanara Tauch Ellers', source: 'https://science.nasa.gov/people/khanara-tauch-ellers/' },
  { text: 'Tôi đã thất bại rất nhiều, nhưng tôi chưa bao giờ bỏ cuộc.', author: 'Kevin DeBruin', source: 'https://science.nasa.gov/people-of-nasa/10-things-humans-of-nasa/' },
  { text: 'Hãy tìm điều bạn làm tốt nhất; đừng cố giỏi tất cả mọi thứ.', author: 'Veronica Allen', source: 'https://science.nasa.gov/people/veronica-allen/' },
  { text: 'Hãy tập trung vào mục tiêu, dám chấp nhận thử thách và đừng bao giờ bỏ cuộc.', author: 'Umut Yildiz', source: 'https://science.nasa.gov/people/umut-yildiz/' },
  { text: 'Tôi đặt câu hỏi; tôi muốn biết tại sao.', author: 'Katherine Johnson', source: 'https://www.nasa.gov/learning-resources/katherine-johnson-a-lifetime-of-stem/' },
]

function getDailyQuote() {
  const date = new Date()
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000)
  return dailyQuotes[day % dailyQuotes.length]
}

export function AuthGate({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!supabase)
  const [signedIn, setSignedIn] = useState(false)
  const [recoveryReady, setRecoveryReady] = useState(false)
  const [mode, setMode] = useState<AuthMode>(() => new URLSearchParams(window.location.search).has('reset-password') ? 'reset' : 'login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!supabase) return
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setMode('reset')
        setRecoveryReady(true)
      }
      setSignedIn(Boolean(session))
      setReady(true)
    })
    return () => subscription.unsubscribe()
  }, [])

  const switchMode = (next: AuthMode) => {
    setError('')
    setMessage('')
    setPassword('')
    setConfirmPassword('')
    setMode(next)
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!supabase || busy) return
    setError('')
    setMessage('')
    setBusy(true)
    try {
      if (mode === 'login') {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (authError) setError('Không đăng nhập được. Hãy kiểm tra email và mật khẩu rồi thử lại.')
      } else if (mode === 'forgot') {
        const redirectTo = new URL(window.location.pathname, window.location.origin)
        redirectTo.searchParams.set('reset-password', '1')
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: redirectTo.toString() })
        if (resetError) setError('Không gửi được yêu cầu. Hãy thử lại sau.')
        else setMessage('Nếu email có tài khoản, một liên kết đặt lại mật khẩu sẽ được gửi đến hộp thư. Hãy kiểm tra cả thư rác.')
      } else {
        if (password.length < 8) { setError('Mật khẩu mới cần có ít nhất 8 ký tự.'); return }
        if (password !== confirmPassword) { setError('Hai mật khẩu chưa khớp.'); return }
        const { error: updateError } = await supabase.auth.updateUser({ password })
        if (updateError) { setError('Không đổi được mật khẩu. Liên kết có thể đã hết hạn; hãy yêu cầu liên kết mới.'); return }
        await supabase.auth.signOut()
        window.history.replaceState(null, '', window.location.pathname)
        setRecoveryReady(false)
        switchMode('login')
        setMessage('Mật khẩu đã được cập nhật. Hãy đăng nhập lại.')
      }
    } catch {
      setError('Không kết nối được. Hãy kiểm tra mạng và thử lại.')
    } finally {
      setBusy(false)
    }
  }

  if (!ready) return <div className="auth-loading" role="status">Đang kiểm tra đăng nhập…</div>
  if (signedIn && mode !== 'reset') return children

  const quote = getDailyQuote()

  return (
    <div className="auth-page">
      <section className="auth-welcome" aria-label="Lời nhắn hôm nay">
        <div className="auth-brand"><span aria-hidden="true">✳</span><div>Học cùng nhau<small>Khoa học tự nhiên 9</small></div></div>
        <div className="auth-quote">
          <p className="quote-label">Một lời nhắn cho hôm nay</p>
          <blockquote>“{quote.text}”</blockquote>
          <p>— {quote.author} · Bản dịch tiếng Việt · <a href={quote.source} target="_blank" rel="noreferrer">Xem nguồn NASA</a></p>
        </div>
        <div className="auth-orbit" aria-hidden="true"><span>✳</span></div>
      </section>
      <main className="auth-main">
        <div className="auth-form-wrap">
          <p className="auth-kicker">Chào mừng bạn trở lại</p>
          <h1>{mode === 'login' ? 'Bắt đầu buổi học' : mode === 'forgot' ? 'Quên mật khẩu?' : 'Đặt mật khẩu mới'}</h1>
          <p className="auth-intro">{mode === 'login' ? 'Đăng nhập để lưu tiến độ và xem bài tập được giao.' : mode === 'forgot' ? 'Nhập email tài khoản để nhận liên kết đặt lại mật khẩu.' : 'Chọn mật khẩu mới để tiếp tục vào tài khoản.'}</p>
          {!supabase ? <p className="auth-error" role="alert">Chưa kết nối tài khoản học tập. Hãy liên hệ người quản lí.</p> : (
            <form onSubmit={handleSubmit} className="auth-form">
              {mode !== 'reset' && <label>Email<input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></label>}
              {mode !== 'forgot' && <label>{mode === 'reset' ? 'Mật khẩu mới' : 'Mật khẩu'}<input type="password" required autoComplete={mode === 'reset' ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} /></label>}
              {mode === 'reset' && <label>Nhập lại mật khẩu mới<input type="password" required autoComplete="new-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} /></label>}
              {error && <p className="auth-error" role="alert">{error}</p>}
              {message && <p className="auth-message" role="status">{message}</p>}
              {mode === 'reset' && !recoveryReady && <p className="auth-error" role="status">Liên kết không hợp lệ hoặc đã hết hạn. Hãy yêu cầu liên kết mới.</p>}
              <button className="auth-submit" type="submit" disabled={busy || (mode === 'reset' && !recoveryReady)}>{busy ? 'Đang xử lí…' : mode === 'login' ? 'Đăng nhập' : mode === 'forgot' ? 'Gửi liên kết' : 'Lưu mật khẩu mới'}</button>
              {mode === 'login' ? <button className="auth-link" type="button" onClick={() => switchMode('forgot')}>Quên mật khẩu?</button> : <button className="auth-link" type="button" onClick={() => { window.history.replaceState(null, '', window.location.pathname); switchMode(mode === 'reset' ? 'forgot' : 'login') }}>{mode === 'reset' ? 'Yêu cầu liên kết mới' : 'Quay lại đăng nhập'}</button>}
            </form>
          )}
        </div>
      </main>
    </div>
  )
}

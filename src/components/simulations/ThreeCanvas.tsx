import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

/**
 * 3D Mechanical Energy simulation: a ball rolling on a frictionless U-shaped track
 * with adjustable playback speed so students can observe energy conversion clearly.
 */
export function Mechanical3DSim() {
  const mountRef = useRef<HTMLDivElement>(null)
  const [mass, setMass] = useState(2)
  const [height, setHeight] = useState(6)
  const [speed, setSpeed] = useState(0.5)
  const [playing, setPlaying] = useState(true)
  const [stats, setStats] = useState({ h: 6, v: 0, wt: 120, wd: 0, phaseLabel: 'Bắt đầu thả ở đỉnh trái' })

  const stateRef = useRef({ mass, height, speed, playing, phase: 0 })
  useEffect(() => {
    stateRef.current.mass = mass
    stateRef.current.height = height
    stateRef.current.speed = speed
    stateRef.current.playing = playing
  }, [mass, height, speed, playing])

  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#f4f9f7')

    const camera = new THREE.PerspectiveCamera(42, el.clientWidth / 290, 0.1, 100)
    camera.position.set(0, 4.3, 10.8)
    camera.lookAt(0, 1.3, 0)

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(el.clientWidth, 290)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    el.innerHTML = ''
    el.appendChild(renderer.domElement)

    scene.add(new THREE.AmbientLight(0xffffff, 0.78))
    const dir = new THREE.DirectionalLight(0xffffff, 0.9)
    dir.position.set(5, 10, 7)
    scene.add(dir)

    const grid = new THREE.GridHelper(14, 14, 0xcad9d1, 0xe3ece7)
    scene.add(grid)

    // U-shaped track curve
    const points: THREE.Vector3[] = []
    for (let x = -4.2; x <= 4.2; x += 0.2) {
      points.push(new THREE.Vector3(x, 0.14 * x * x + 0.35, 0))
    }
    const curve = new THREE.CatmullRomCurve3(points)
    const trackGeo = new THREE.TubeGeometry(curve, 64, 0.13, 12, false)
    const trackMat = new THREE.MeshStandardMaterial({ color: 0x3b6e5f, roughness: 0.4 })
    scene.add(new THREE.Mesh(trackGeo, trackMat))

    // Height reference pillars at ends
    const postGeo = new THREE.CylinderGeometry(0.05, 0.05, 3.2, 8)
    const postMat = new THREE.MeshStandardMaterial({ color: 0x99b2a7 })
    const leftPost = new THREE.Mesh(postGeo, postMat)
    leftPost.position.set(-4.2, 1.6, -0.4)
    const rightPost = new THREE.Mesh(postGeo, postMat)
    rightPost.position.set(4.2, 1.6, -0.4)
    scene.add(leftPost, rightPost)

    // Rolling ball
    const ballGeo = new THREE.SphereGeometry(0.42, 32, 24)
    const ballMat = new THREE.MeshStandardMaterial({ color: 0xe3943c, roughness: 0.25, metalness: 0.15 })
    const ball = new THREE.Mesh(ballGeo, ballMat)
    scene.add(ball)

    let raf = 0
    let last = performance.now()
    let tickCount = 0

    const animate = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const st = stateRef.current

      if (st.playing) {
        st.phase += dt * 1.45 * st.speed
      }

      const maxX = Math.sqrt(Math.max(0.5, st.height) / 2.2) * 2.1
      const cosVal = Math.cos(st.phase)
      const sinVal = Math.sin(st.phase)
      const x = -maxX * cosVal
      const yTrack = 0.14 * x * x + 0.35
      ball.position.set(x, yTrack + 0.42, 0)
      ball.rotation.z = -x * 1.5

      const hCurrent = st.height * ((x * x) / (maxX * maxX || 1))
      const g = 10
      const wt = st.mass * g * hCurrent
      const wTotal = st.mass * g * st.height
      const wd = Math.max(0, wTotal - wt)
      const v = Math.sqrt((2 * wd) / st.mass)

      const scale = 0.78 + st.mass * 0.06
      ball.scale.setScalar(scale)

      let phaseLabel = 'Đang chuyển động'
      if (Math.abs(cosVal) > 0.95) {
        phaseLabel = 'Ở đỉnh cao nhất: Tạm dừng (v = 0), Thế năng cực đại'
      } else if (Math.abs(x) < 0.35) {
        phaseLabel = 'Qua đáy dốc: Nhanh nhất, Động năng cực đại!'
      } else if (x * sinVal < 0) {
        phaseLabel = 'Đang xuống dốc: Thế năng → Động năng'
      } else {
        phaseLabel = 'Đang lên dốc: Động năng → Thế năng'
      }

      tickCount += 1
      if (tickCount % 3 === 0) {
        setStats({ h: hCurrent, v, wt, wd, phaseLabel })
      }

      renderer.render(scene, camera)
      raf = requestAnimationFrame(animate)
    }

    raf = requestAnimationFrame(animate)

    const onResize = () => {
      if (!el) return
      camera.aspect = el.clientWidth / 290
      camera.updateProjectionMatrix()
      renderer.setSize(el.clientWidth, 290)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
    }
  }, [])

  const wTotal = mass * 10 * height

  return (
    <div className="lab-card">
      <div className="sim-status-banner">{stats.phaseLabel}</div>
      <div className="three-wrap" ref={mountRef} role="img" aria-label="Mô phỏng 3D viên bi lăn trên dốc bảo toàn cơ năng" />
      <div className="energy-bars">
        <div>
          <small>Động năng (chuyển động): <strong>{stats.wd.toFixed(0)} J</strong> · tốc độ {stats.v.toFixed(1)} m/s</small>
          <div className="bar-track"><i style={{ width: `${wTotal ? (stats.wd / wTotal) * 100 : 0}%`, background: '#e3943c' }} /></div>
        </div>
        <div>
          <small>Thế năng (độ cao): <strong>{stats.wt.toFixed(0)} J</strong> · độ cao {stats.h.toFixed(1)} m</small>
          <div className="bar-track"><i style={{ width: `${wTotal ? (stats.wt / wTotal) * 100 : 0}%`, background: '#3a856c' }} /></div>
        </div>
        <div>
          <small>Tổng cơ năng (luôn không đổi): <strong>{wTotal.toFixed(0)} J</strong></small>
          <div className="bar-track"><i style={{ width: '100%', background: '#285a50' }} /></div>
        </div>
      </div>
      <div className="lab-controls">
        <label>
          Khối lượng m <strong>{mass} kg</strong>
          <input type="range" min="1" max="10" step="1" value={mass} onChange={e => setMass(Number(e.target.value))} />
        </label>
        <label>
          Độ cao thả h <strong>{height} m</strong>
          <input type="range" min="1" max="12" step="1" value={height} onChange={e => setHeight(Number(e.target.value))} />
        </label>
        <div className="sim-btn-group">
          <button className="secondary" type="button" onClick={() => setSpeed(s => (s === 0.5 ? 1 : 0.5))}>
            Tốc độ: {speed === 0.5 ? 'Chậm 0.5×' : 'Thường 1×'}
          </button>
          <button className="secondary" type="button" onClick={() => setPlaying(p => !p)}>
            {playing ? 'Tạm dừng' : 'Tiếp tục'}
          </button>
          <button
            className="secondary"
            type="button"
            onClick={() => {
              stateRef.current.phase = 0
              setPlaying(true)
            }}
          >
            Thả lại
          </button>
        </div>
      </div>
    </div>
  )
}

/**
 * 3D Electromagnetic Induction simulation: movable bar magnet with visible field rings + copper coil + galvanometer.
 */
export function Induction3DSim() {
  const mountRef = useRef<HTMLDivElement>(null)
  const [magnetPos, setMagnetPos] = useState(-3.2)
  const [mode, setMode] = useState<'manual' | 'in' | 'out' | 'auto'>('manual')
  const [galvo, setGalvo] = useState(0)

  const posRef = useRef(magnetPos)
  const prevPosRef = useRef(magnetPos)
  const modeRef = useRef(mode)

  useEffect(() => {
    modeRef.current = mode
    if (mode === 'manual') {
      posRef.current = magnetPos
    }
  }, [magnetPos, mode])

  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#f5f3fa')

    const camera = new THREE.PerspectiveCamera(40, el.clientWidth / 280, 0.1, 100)
    camera.position.set(1.0, 3.2, 8.6)
    camera.lookAt(0, 0.2, 0)

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(el.clientWidth, 280)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    el.innerHTML = ''
    el.appendChild(renderer.domElement)

    scene.add(new THREE.AmbientLight(0xffffff, 0.82))
    const dir = new THREE.DirectionalLight(0xffffff, 0.9)
    dir.position.set(4, 8, 6)
    scene.add(dir)

    // Copper coil rings
    const coilGroup = new THREE.Group()
    const ringGeo = new THREE.TorusGeometry(1.18, 0.08, 12, 36)
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xc87533, metalness: 0.5, roughness: 0.3 })
    for (let i = -3; i <= 3; i++) {
      const ring = new THREE.Mesh(ringGeo, ringMat)
      ring.rotation.y = Math.PI / 2
      ring.position.x = 1.2 + i * 0.22
      coilGroup.add(ring)
    }
    scene.add(coilGroup)

    // Bar magnet + visible magnetic field loops
    const magnetGroup = new THREE.Group()
    const north = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.65, 0.65),
      new THREE.MeshStandardMaterial({ color: 0xd94b43, roughness: 0.35 }),
    )
    north.position.x = 0.65
    const south = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.65, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x3b78c8, roughness: 0.35 }),
    )
    south.position.x = -0.65
    magnetGroup.add(north, south)

    // Translucent magnetic field rings around magnet
    const fieldMat = new THREE.MeshBasicMaterial({ color: 0x6f8cc4, transparent: true, opacity: 0.35 })
    for (const r of [0.85, 1.35]) {
      const f1 = new THREE.Mesh(new THREE.TorusGeometry(r, 0.02, 8, 40), fieldMat)
      f1.position.set(0.3, 0, 0)
      const f2 = new THREE.Mesh(new THREE.TorusGeometry(r, 0.02, 8, 40), fieldMat)
      f2.rotation.x = Math.PI / 2
      f2.position.set(0.3, 0, 0)
      magnetGroup.add(f1, f2)
    }

    scene.add(magnetGroup)

    let raf = 0
    let last = performance.now()
    let t = 0
    let smoothedVel = 0

    const animate = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05) || 0.016
      last = now
      const curMode = modeRef.current

      if (curMode === 'auto') {
        t += dt * 1.4
        const nextX = -1.6 + Math.sin(t) * 2.2
        posRef.current = nextX
        setMagnetPos(Number(nextX.toFixed(2)))
      } else if (curMode === 'in') {
        const nextX = Math.min(1.2, posRef.current + dt * 1.6)
        posRef.current = nextX
        setMagnetPos(Number(nextX.toFixed(2)))
        if (nextX >= 1.2) setMode('manual')
      } else if (curMode === 'out') {
        const nextX = Math.max(-3.8, posRef.current - dt * 1.6)
        posRef.current = nextX
        setMagnetPos(Number(nextX.toFixed(2)))
        if (nextX <= -3.8) setMode('manual')
      }

      const x = posRef.current
      magnetGroup.position.x = x

      const vel = (x - prevPosRef.current) / dt
      prevPosRef.current = x
      smoothedVel = smoothedVel * 0.78 + vel * 0.22

      const dist = Math.abs(x - 1.0)
      const fluxFactor = Math.exp(-dist * dist * 0.22)
      const induced = Math.max(-1, Math.min(1, smoothedVel * fluxFactor * 0.28))
      setGalvo(Math.abs(induced) < 0.03 ? 0 : induced)

      renderer.render(scene, camera)
      raf = requestAnimationFrame(animate)
    }

    raf = requestAnimationFrame(animate)

    const onResize = () => {
      if (!el) return
      camera.aspect = el.clientWidth / 280
      camera.updateProjectionMatrix()
      renderer.setSize(el.clientWidth, 280)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
    }
  }, [])

  const angleDeg = galvo * 48
  const statusText =
    Math.abs(galvo) < 0.04
      ? 'Nam châm đứng yên → Đường sức từ qua cuộn dây không đổi → Kim chỉ 0!'
      : galvo > 0
        ? 'Đang đẩy lại gần → Đường sức từ TĂNG → Kim lệch sang phải (+)'
        : 'Đang kéo ra xa → Đường sức từ GIẢM → Kim lệch sang trái (−)'

  return (
    <div className="lab-card">
      <div className="sim-status-banner">{statusText}</div>
      <div className="induction-layout">
        <div className="three-wrap" ref={mountRef} role="img" aria-label="Mô phỏng 3D nam châm có đường sức từ và cuộn dây" />
        <div className="galvo-box" aria-live="polite">
          <small>Kim điện kế</small>
          <svg viewBox="0 0 140 90">
            <path d="M20 75 A50 50 0 0 1 120 75" fill="none" stroke="#9ab0a7" strokeWidth="4" />
            <line x1="70" y1="22" x2="70" y2="30" stroke="#536d6f" strokeWidth="2" />
            <g transform={`translate(70,75) rotate(${angleDeg})`}>
              <line x1="0" y1="0" x2="0" y2="-46" stroke={Math.abs(galvo) > 0.05 ? '#d94b43' : '#285a50'} strokeWidth="3" strokeLinecap="round" />
            </g>
            <circle cx="70" cy="75" r="5" fill="#285a50" />
          </svg>
          <strong>{Math.abs(galvo) < 0.04 ? 'Không có dòng điện' : galvo > 0 ? 'Dòng điện chiều (+)' : 'Dòng điện chiều (−)'}</strong>
        </div>
      </div>
      <div className="lab-controls">
        <label>
          Kéo tay vị trí nam châm <strong>{magnetPos.toFixed(1)}</strong>
          <input
            type="range"
            min="-3.8"
            max="1.2"
            step="0.1"
            value={magnetPos}
            onChange={e => {
              setMode('manual')
              setMagnetPos(Number(e.target.value))
            }}
          />
        </label>
        <div className="sim-btn-group">
          <button className="secondary" type="button" onClick={() => setMode('in')}>Đẩy vào chậm</button>
          <button className="secondary" type="button" onClick={() => setMode('out')}>Kéo ra chậm</button>
          <button className="secondary" type="button" onClick={() => setMode(m => (m === 'auto' ? 'manual' : 'auto'))}>
            {mode === 'auto' ? 'Dừng lại (xem kim về 0)' : 'Chạy qua lại'}
          </button>
        </div>
      </div>
    </div>
  )
}

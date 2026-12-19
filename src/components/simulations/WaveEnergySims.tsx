import { useEffect, useState } from 'react'

export function AcSim() {
  const [freq, setFreq] = useState(50)
  const [slowMo, setSlowMo] = useState(true)
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      // Slow-motion visually so student can clearly see current flipping + <-> -
      const visualRate = slowMo ? 1.8 : 6.0
      setPhase(p => p + dt * visualRate * (freq / 50))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [freq, slowMo])

  const period = 1 / freq
  const reversals = freq * 2
  const currentSign = Math.sin(phase)

  const cycles = Math.max(1, Math.round(freq / 15))
  const points: string[] = []
  for (let x = 20; x <= 580; x += 4) {
    const t = (x - 20) / 560
    const y = 115 - Math.sin(t * cycles * Math.PI * 2 + phase) * 68
    points.push(`${x},${y.toFixed(1)}`)
  }

  return (
    <div className="lab-card">
      <div className="sim-status-banner">
        {currentSign >= 0
          ? 'Nửa chu kì (+): Dòng điện chạy sang PHẢI →'
          : '← Nửa chu kì (−): Dòng điện đảo ngược chạy sang TRÁI'}
        {' · '}({slowMo ? 'Đang làm chậm để dễ nhìn' : 'Tốc độ nhanh'})
      </div>
      <svg viewBox="0 0 600 230" role="img" aria-label={`Đồ thị dòng điện xoay chiều tần số ${freq} Hz`}>
        <rect width="600" height="230" fill="#f7f5fc" rx="10" />
        <line x1="20" y1="115" x2="580" y2="115" stroke="#9ea6b5" strokeDasharray="5 4" />
        <polyline points={points.join(' ')} fill="none" stroke="#4c8171" strokeWidth="4" />
        {/* Direction arrow indicator */}
        <rect x="210" y="18" width="180" height="32" rx="8" fill="#fff" stroke="#c8c2db" />
        <text x="228" y="39" style={{ fill: currentSign >= 0 ? '#2b6b4c' : '#c94a38', fontWeight: 700 }}>
          {currentSign >= 0 ? 'Chiều dòng: →→→' : 'Chiều dòng: ←←←'}
        </text>
        <text x="24" y="212">Chu kì T = {(period * 1000).toFixed(1)} ms · Đổi chiều {reversals} lần/giây</text>
      </svg>
      <div className="lab-controls">
        <label>
          Tần số f <strong>{freq} Hz</strong>
          <input type="range" min="15" max="75" step="5" value={freq} onChange={e => setFreq(Number(e.target.value))} />
        </label>
        <div>
          Đổi chiều/giây <strong>{reversals} lần</strong>
        </div>
        <button className="secondary" type="button" onClick={() => setSlowMo(s => !s)}>
          {slowMo ? 'Chế độ: Làm chậm (dễ nhìn)' : 'Chế độ: Nhanh hơn'}
        </button>
      </div>
    </div>
  )
}

export function EarthEnergySim() {
  const [branch, setBranch] = useState<'rain' | 'wind' | 'fossil'>('rain')

  const copy = {
    rain: {
      step1: 'Nắng làm nước biển bay hơi',
      step2: 'Ngưng tụ thành mây & mưa',
      step3: 'Nước chảy từ núi → Thủy điện',
    },
    wind: {
      step1: 'Nắng đốt nóng không khí không đều',
      step2: 'Chênh lệch áp suất khí quyển',
      step3: 'Không khí di chuyển → Gió thổi',
    },
    fossil: {
      step1: 'Cây quang hợp tích trữ năng lượng',
      step2: 'Bị vùi lấp hàng trăm triệu năm',
      step3: 'Than, dầu, khí (không tái tạo!)',
    },
  }[branch]

  return (
    <div className="lab-card">
      <div className="sim-status-banner">
        Mọi chuỗi năng lượng trên Trái Đất đều bắt đầu từ nguồn gốc chung: Mặt Trời!
      </div>
      <svg viewBox="0 0 600 220" role="img" aria-label="Vòng năng lượng trên Trái Đất bắt nguồn từ Mặt Trời">
        <rect width="600" height="220" fill="#fbf7ee" rx="10" />
        <circle cx="78" cy="110" r="38" fill="#f0b654" />
        <text x="50" y="115" style={{ fill: '#4d3209', fontWeight: 700 }}>Mặt Trời</text>
        <path id="earth-flow" d="M 122 110 H 400" stroke="#c88d32" strokeWidth="3" fill="none" />
        <circle r="6" fill="#e58f38">
          <animateMotion dur="2.2s" repeatCount="indefinite">
            <mpath href="#earth-flow" />
          </animateMotion>
        </circle>
        <rect x="176" y="70" width="178" height="80" rx="10" fill="#fff" stroke="#d5c39c" strokeWidth="2" />
        <text x="188" y="102" style={{ fontSize: '12px' }}>{copy.step1}</text>
        <text x="188" y="126" style={{ fontSize: '12px' }}>{copy.step2}</text>
        <rect x="400" y="70" width="178" height="80" rx="10" fill="#eaf2ed" stroke="#85ab96" strokeWidth="2" />
        <text x="412" y="114" style={{ fontSize: '12px' }}>{copy.step3}</text>
      </svg>
      <div className="lab-controls">
        <label>
          Chọn nhánh vòng năng lượng
          <select value={branch} onChange={e => setBranch(e.target.value as 'rain' | 'wind' | 'fossil')}>
            <option value="rain">Vòng nước & Mưa</option>
            <option value="wind">Gió & Khí quyển</option>
            <option value="fossil">Sinh khối & Nhiên liệu hóa thạch</option>
          </select>
        </label>
        <div>
          Nguồn gốc chung <strong>Năng lượng Mặt Trời</strong>
        </div>
        <div>
          Tính tái tạo <strong>{branch === 'fossil' ? 'Không tái tạo' : 'Tuần hoàn tự nhiên'}</strong>
        </div>
      </div>
    </div>
  )
}

export function RenewableSim() {
  const [source, setSource] = useState<'solar' | 'wind' | 'hydro'>('solar')
  const [level, setLevel] = useState(70)

  const info = {
    solar: { name: 'Pin mặt trời', input: 'Ánh nắng', eff: 0.2, note: 'Phụ thuộc ngày/đêm, mây mưa' },
    wind: { name: 'Tuabin gió', input: 'Sức gió', eff: 0.35, note: 'Phụ thuộc tốc độ gió theo mùa' },
    hydro: { name: 'Thủy điện', input: 'Nước chảy', eff: 0.85, note: 'Ổn định cao nhưng ảnh hưởng dòng sông' },
  }[source]

  const powerKw = Math.round(level * 12 * info.eff)
  const flowDur = Math.max(0.8, 3.2 - (level / 100) * 2.2)

  return (
    <div className="lab-card">
      <div className="sim-status-banner">
        {info.input} ({level}%) → {info.name} (hiệu suất ~{Math.round(info.eff * 100)}%) → Tạo ra {powerKw} kW điện sạch
      </div>
      <svg viewBox="0 0 600 220" role="img" aria-label={`Chuỗi biến đổi năng lượng ${info.name}`}>
        <rect width="600" height="220" fill="#f4faf6" rx="10" />
        <path id="ren-flow" d="M 100 110 H 490" stroke="#3a856c" strokeWidth="3" fill="none" />
        <circle r="6" fill="#f0b654">
          <animateMotion dur={`${flowDur.toFixed(2)}s`} repeatCount="indefinite">
            <mpath href="#ren-flow" />
          </animateMotion>
        </circle>
        <rect x="30" y="72" width="145" height="76" rx="10" fill="#fff" stroke="#8ab59e" strokeWidth="2" />
        <text x="46" y="105">{info.input}</text>
        <text x="46" y="128">Mức: {level}%</text>
        <rect x="225" y="72" width="150" height="76" rx="10" fill="#e5f0e9" stroke="#3a856c" strokeWidth="2" />
        <text x="242" y="105">{info.name}</text>
        <text x="242" y="128">Hiệu suất ~{Math.round(info.eff * 100)}%</text>
        <rect x="425" y="72" width="145" height="76" rx="10" fill="#285a50" />
        <text x="444" y="105" style={{ fill: '#fff' }}>Điện năng</text>
        <text x="444" y="128" style={{ fill: '#a9efd0' }}>~{powerKw} kW</text>
      </svg>
      <div className="lab-controls">
        <label>
          Nguồn năng lượng
          <select value={source} onChange={e => setSource(e.target.value as 'solar' | 'wind' | 'hydro')}>
            <option value="solar">Điện mặt trời</option>
            <option value="wind">Điện gió</option>
            <option value="hydro">Thủy điện</option>
          </select>
        </label>
        <label>
          Cường độ tự nhiên <strong>{level}%</strong>
          <input type="range" min="10" max="100" step="5" value={level} onChange={e => setLevel(Number(e.target.value))} />
        </label>
        <div>
          Lưu ý thực tế <strong>{info.note}</strong>
        </div>
      </div>
    </div>
  )
}

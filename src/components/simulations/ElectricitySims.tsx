import { useEffect, useState } from 'react'

export function WorkPowerSim() {
  const [force, setForce] = useState(50)
  const [distance, setDistance] = useState(10)
  const [time, setTime] = useState(10)
  const [progress, setProgress] = useState(1)
  const [pulling, setPulling] = useState(false)

  useEffect(() => {
    if (!pulling) return
    let raf = 0
    const start = performance.now()
    // Visual animation duration scaled gently (2s to 5s) so student can watch
    const animMs = Math.max(1800, Math.min(5000, time * 250))

    const step = (now: number) => {
      const p = Math.min(1, (now - start) / animMs)
      setProgress(p)
      if (p < 1) {
        raf = requestAnimationFrame(step)
      } else {
        setPulling(false)
      }
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [pulling, time])

  const currentDist = distance * progress
  const currentWork = force * currentDist
  const power = (force * distance) / time
  const blockX = 55 + ((currentDist / 20) * 380)

  return (
    <div className="lab-card">
      <div className="sim-status-banner">
        {pulling
          ? `Đang kéo thùng hàng đi được ${currentDist.toFixed(1)} m — Công đã sinh: ${currentWork.toFixed(0)} J`
          : `Kéo lực ${force} N đi ${distance} m mất ${time} s → Công A = ${force * distance} J, Công suất P = ${power.toFixed(1)} W`}
      </div>
      <svg viewBox="0 0 600 220" role="img" aria-label={`Lực ${force} N kéo vật ${distance} m trong ${time} s`}>
        <rect width="600" height="220" fill="#f6faf8" rx="10" />
        <line x1="30" y1="160" x2="570" y2="160" stroke="#7c988c" strokeWidth="3" />
        <line x1="55" y1="150" x2="55" y2="170" stroke="#7c988c" strokeWidth="2" />
        <text x="48" y="188">0 m</text>
        <text x={55 + (distance / 20) * 380 + 18} y="188">Đích: {distance} m</text>
        <rect x={blockX} y="108" width="64" height="52" rx="6" fill="#3b7564" />
        <text x={blockX + 12} y="138" style={{ fill: '#fff', fontSize: '12px' }}>Thùng</text>
        <line x1={blockX + 64} y1="134" x2={blockX + 64 + Math.min(95, force * 0.8)} y2="134" stroke="#e3862f" strokeWidth="4" />
        <polygon
          points={`${blockX + 64 + Math.min(95, force * 0.8)},126 ${blockX + 76 + Math.min(95, force * 0.8)},134 ${blockX + 64 + Math.min(95, force * 0.8)},142`}
          fill="#e3862f"
        />
        <text x={blockX + 70} y="120">F = {force} N</text>
        <text x="24" y="34">Công A = {currentWork.toFixed(0)} J · Công suất P = {power.toFixed(1)} W</text>
      </svg>
      <div className="lab-controls">
        <label>
          Lực kéo F <strong>{force} N</strong>
          <input type="range" min="10" max="100" step="5" value={force} onChange={e => setForce(Number(e.target.value))} />
        </label>
        <label>
          Quãng đường s <strong>{distance} m</strong>
          <input type="range" min="2" max="20" step="1" value={distance} onChange={e => setDistance(Number(e.target.value))} />
        </label>
        <label>
          Thời gian kéo t <strong>{time} s</strong>
          <input type="range" min="2" max="30" step="1" value={time} onChange={e => setTime(Number(e.target.value))} />
        </label>
        <button
          className="secondary"
          type="button"
          onClick={() => {
            setProgress(0)
            setPulling(true)
          }}
        >
          {pulling ? 'Đang kéo...' : 'Chạy mô phỏng kéo vật'}
        </button>
      </div>
    </div>
  )
}

export function OhmSim() {
  const [u, setU] = useState(12)
  const [r, setR] = useState(10)
  const current = u / r
  const glow = Math.min(1, current / 2.4)
  // Animation speed: higher current = faster moving charge dots (shorter duration)
  const dur = Math.max(0.7, Math.min(8, 3.6 / Math.max(0.2, current)))

  return (
    <div className="lab-card">
      <div className="sim-status-banner">
        Pin đẩy {u} V qua điện trở {r} Ω → Các hạt điện tích chạy với cường độ I = {current.toFixed(2)} A
      </div>
      <svg viewBox="0 0 600 240" role="img" aria-label={`Hiệu điện thế ${u} V, điện trở ${r} ôm, dòng điện ${current.toFixed(2)} ampe`}>
        <rect width="600" height="240" fill="#f5f9fc" rx="10" />
        <path id="ohm-loop" d="M 110 55 H 490 V 185 H 110 Z" fill="none" stroke="#456778" strokeWidth="3" />
        {/* Moving charge dots */}
        {[0, 0.25, 0.5, 0.75].map(offset => (
          <circle key={offset} r="5" fill="#e58f38">
            <animateMotion dur={`${dur.toFixed(2)}s`} repeatCount="indefinite" begin={`${-(offset * dur).toFixed(2)}s`}>
              <mpath href="#ohm-loop" />
            </animateMotion>
          </circle>
        ))}
        {/* Battery */}
        <rect x="85" y="102" width="50" height="36" fill="#f5f9fc" />
        <line x1="95" y1="112" x2="125" y2="112" stroke="#285a50" strokeWidth="4" />
        <line x1="102" y1="126" x2="118" y2="126" stroke="#285a50" strokeWidth="2.5" />
        <text x="24" y="124">Pin U = {u} V</text>
        {/* Resistor */}
        <rect x="250" y="38" width="100" height="32" rx="6" fill="#fff" stroke="#285a50" strokeWidth="2.5" />
        <text x="268" y="59">R = {r} Ω</text>
        {/* Ammeter */}
        <circle cx="490" cy="120" r="24" fill="#fff" stroke="#285a50" strokeWidth="2.5" />
        <text x="484" y="125">A</text>
        <text x="435" y="164">I = {current.toFixed(2)} A</text>
        {/* Bulb */}
        <circle cx="300" cy="185" r="22" fill={`rgba(242, 184, 64, ${0.15 + glow * 0.85})`} stroke="#b88424" strokeWidth="2.5" />
        <text x="240" y="226">Độ sáng đèn theo dòng I</text>
      </svg>
      <div className="lab-controls">
        <label>
          Hiệu điện thế U (lực đẩy) <strong>{u} V</strong>
          <input type="range" min="3" max="24" step="1" value={u} onChange={e => setU(Number(e.target.value))} />
        </label>
        <label>
          Điện trở R (mức cản) <strong>{r} Ω</strong>
          <input type="range" min="4" max="40" step="2" value={r} onChange={e => setR(Number(e.target.value))} />
        </label>
        <div>
          Dòng điện I = U/R <strong>{current.toFixed(2)} A</strong>
        </div>
      </div>
    </div>
  )
}

export function SeriesSim() {
  const [r1, setR1] = useState(4)
  const [r2, setR2] = useState(6)
  const u = 12
  const rEq = r1 + r2
  const current = u / rEq
  const u1 = current * r1
  const u2 = current * r2
  const dur = Math.max(0.8, Math.min(8, 3.6 / Math.max(0.2, current)))

  return (
    <div className="lab-card">
      <div className="sim-status-banner">
        Cùng một dòng I = {current.toFixed(2)} A đi qua cả R₁ và R₂; điện trở nào lớn hơn thì chiếm hiệu điện thế lớn hơn!
      </div>
      <svg viewBox="0 0 600 240" role="img" aria-label="Mạch điện mắc nối tiếp hai điện trở">
        <rect width="600" height="240" fill="#f5f9fc" rx="10" />
        <path id="series-loop" d="M 90 55 H 510 V 185 H 90 Z" fill="none" stroke="#456778" strokeWidth="3" />
        {[0, 0.25, 0.5, 0.75].map(offset => (
          <circle key={offset} r="5" fill="#e58f38">
            <animateMotion dur={`${dur.toFixed(2)}s`} repeatCount="indefinite" begin={`${-(offset * dur).toFixed(2)}s`}>
              <mpath href="#series-loop" />
            </animateMotion>
          </circle>
        ))}
        <rect x="165" y="38" width="96" height="34" rx="6" fill="#fff" stroke="#285a50" strokeWidth="2.5" />
        <text x="180" y="60">R₁ = {r1} Ω</text>
        <text x="176" y="25">U₁ = {u1.toFixed(1)} V</text>
        <rect x="335" y="38" width="96" height="34" rx="6" fill="#fff" stroke="#285a50" strokeWidth="2.5" />
        <text x="350" y="60">R₂ = {r2} Ω</text>
        <text x="346" y="25">U₂ = {u2.toFixed(1)} V</text>
        <rect x="245" y="168" width="110" height="30" rx="6" fill="#eaf2ed" stroke="#285a50" strokeWidth="2" />
        <text x="262" y="188">Nguồn U = {u} V</text>
        <text x="190" y="226">R_tđ = {rEq} Ω · I₁ = I₂ = {current.toFixed(2)} A</text>
      </svg>
      <div className="lab-controls">
        <label>
          Điện trở R₁ <strong>{r1} Ω</strong>
          <input type="range" min="2" max="20" step="1" value={r1} onChange={e => setR1(Number(e.target.value))} />
        </label>
        <label>
          Điện trở R₂ <strong>{r2} Ω</strong>
          <input type="range" min="2" max="20" step="1" value={r2} onChange={e => setR2(Number(e.target.value))} />
        </label>
        <div>
          R_tđ / Dòng I <strong>{rEq} Ω · {current.toFixed(2)} A</strong>
        </div>
      </div>
    </div>
  )
}

export function ParallelSim() {
  const [r1, setR1] = useState(6)
  const [r2, setR2] = useState(12)
  const u = 12
  const rEq = (r1 * r2) / (r1 + r2)
  const i1 = u / r1
  const i2 = u / r2
  const iTotal = i1 + i2
  const dur1 = Math.max(0.7, Math.min(8, 3.2 / Math.max(0.2, i1)))
  const dur2 = Math.max(0.7, Math.min(8, 3.2 / Math.max(0.2, i2)))

  return (
    <div className="lab-card">
      <div className="sim-status-banner">
        Nhánh nào điện trở nhỏ hơn thì hạt điện tích chảy qua nhanh hơn! Tổng dòng I = {i1.toFixed(2)} + {i2.toFixed(2)} = {iTotal.toFixed(2)} A
      </div>
      <svg viewBox="0 0 600 250" role="img" aria-label="Mạch điện mắc song song hai điện trở">
        <rect width="600" height="250" fill="#f5f9fc" rx="10" />
        <path id="p-branch1" d="M 100 60 H 500 V 195 H 100 Z" fill="none" stroke="#456778" strokeWidth="3" />
        <path id="p-branch2" d="M 160 60 V 128 H 440 V 60" fill="none" stroke="#456778" strokeWidth="3" />
        {[0, 0.5].map(offset => (
          <circle key={`b1-${offset}`} r="5" fill="#e58f38">
            <animateMotion dur={`${dur1.toFixed(2)}s`} repeatCount="indefinite" begin={`${-(offset * dur1).toFixed(2)}s`}>
              <mpath href="#p-branch1" />
            </animateMotion>
          </circle>
        ))}
        {[0, 0.5].map(offset => (
          <circle key={`b2-${offset}`} r="5" fill="#3a856c">
            <animateMotion dur={`${dur2.toFixed(2)}s`} repeatCount="indefinite" begin={`${-(offset * dur2).toFixed(2)}s`}>
              <mpath href="#p-branch2" />
            </animateMotion>
          </circle>
        ))}
        <rect x="245" y="43" width="110" height="34" rx="6" fill="#fff" stroke="#285a50" strokeWidth="2.5" />
        <text x="264" y="65">R₁ = {r1} Ω</text>
        <text x="372" y="48">I₁ = {i1.toFixed(2)} A</text>
        <rect x="245" y="111" width="110" height="34" rx="6" fill="#fff" stroke="#285a50" strokeWidth="2.5" />
        <text x="264" y="133">R₂ = {r2} Ω</text>
        <text x="372" y="116">I₂ = {i2.toFixed(2)} A</text>
        <rect x="245" y="180" width="110" height="30" rx="6" fill="#eaf2ed" stroke="#285a50" strokeWidth="2" />
        <text x="262" y="200">Nguồn U = {u} V</text>
        <text x="175" y="236">R_tđ = {rEq.toFixed(2)} Ω · I_tổng = {iTotal.toFixed(2)} A</text>
      </svg>
      <div className="lab-controls">
        <label>
          Nhánh R₁ <strong>{r1} Ω</strong>
          <input type="range" min="3" max="24" step="1" value={r1} onChange={e => setR1(Number(e.target.value))} />
        </label>
        <label>
          Nhánh R₂ <strong>{r2} Ω</strong>
          <input type="range" min="3" max="24" step="1" value={r2} onChange={e => setR2(Number(e.target.value))} />
        </label>
        <div>
          R_tđ / Dòng tổng <strong>{rEq.toFixed(2)} Ω · {iTotal.toFixed(2)} A</strong>
        </div>
      </div>
    </div>
  )
}

export function ElectricPowerSim() {
  const [watts, setWatts] = useState(1000)
  const [hours, setHours] = useState(2)
  const kwh = (watts * hours) / 1000
  const cost = Math.round(kwh * 2500)
  const spinDur = Math.max(0.4, Math.min(6, 2000 / watts))

  return (
    <div className="lab-card">
      <div className="sim-status-banner">
        Công suất càng lớn thì đĩa công tơ quay càng tít! ({watts} W = {(watts / 1000).toFixed(2)} kW)
      </div>
      <svg viewBox="0 0 600 220" role="img" aria-label={`Thiết bị ${watts} W chạy ${hours} giờ tiêu thụ ${kwh.toFixed(2)} kWh`}>
        <rect width="600" height="220" fill="#f6f9fb" rx="10" />
        <rect x="165" y="24" width="270" height="168" rx="14" fill="#fff" stroke="#3c6270" strokeWidth="3" />
        <text x="238" y="52">CÔNG TƠ ĐIỆN</text>
        <rect x="200" y="66" width="200" height="46" rx="8" fill="#1e3430" />
        <text x="228" y="96" style={{ fill: '#9ef2c8', fontSize: '21px', fontWeight: 700 }}>
          {kwh.toFixed(2)} kWh
        </text>
        {/* Spinning indicator */}
        <rect x="225" y="126" width="150" height="10" rx="5" fill="#d8e3e6" />
        <rect x="225" y="126" width="38" height="10" rx="5" fill="#e58f38">
          <animate attributeName="x" values="225;337;225" dur={`${spinDur.toFixed(2)}s`} repeatCount="indefinite" />
        </rect>
        <text x="205" y="168">Tiền điện (~2.500đ/số): {cost.toLocaleString('vi-VN')} đ</text>
      </svg>
      <div className="lab-controls">
        <label>
          Chọn nhanh thiết bị
          <select value={watts} onChange={e => setWatts(Number(e.target.value))}>
            <option value="12">Đèn LED (12 W)</option>
            <option value="60">Quạt máy (60 W)</option>
            <option value="1000">Nồi cơm điện (1000 W)</option>
            <option value="1800">Ấm siêu tốc (1800 W)</option>
          </select>
        </label>
        <label>
          Thời gian dùng <strong>{hours} giờ</strong>
          <input type="range" min="0.5" max="12" step="0.5" value={hours} onChange={e => setHours(Number(e.target.value))} />
        </label>
        <div>
          Điện năng W <strong>{kwh.toFixed(2)} kWh</strong>
        </div>
      </div>
    </div>
  )
}

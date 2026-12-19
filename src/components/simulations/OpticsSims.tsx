import { useState } from 'react'

export function RefractionSim() {
  const [angle, setAngle] = useState(40)
  const [medium, setMedium] = useState(1.33)
  const sinR = Math.sin((angle * Math.PI) / 180) / medium
  const refracted = sinR > 1 ? 90 : (Math.asin(sinR) * 180) / Math.PI
  const xIn = 300 - 140 * Math.tan((angle * Math.PI) / 180)
  const xOut = 300 + 140 * Math.tan((refracted * Math.PI) / 180)

  // Light slows down in denser medium -> longer animation duration in bottom segment
  const durAir = '1.2s'
  const durMed = `${(1.2 * medium).toFixed(2)}s`

  return (
    <div className="lab-card">
      <div className="sim-status-banner">
        {angle === 0
          ? 'Chiếu vuông góc (i = 0°): Tia sáng đi thẳng không bị gãy khúc!'
          : `Tia sáng vào ${medium === 1.33 ? 'nước' : 'thủy tinh'} chậm đi nên bẻ GẦN pháp tuyến hơn (i = ${angle}° → r = ${refracted.toFixed(1)}°)`}
      </div>
      <svg viewBox="0 0 600 320" role="img" aria-label={`Góc tới ${angle} độ, góc khúc xạ ${refracted.toFixed(1)} độ`}>
        <rect width="600" height="160" fill="#f5f8ed" />
        <rect y="160" width="600" height="160" fill="#dbeef0" />
        <line x1="0" y1="160" x2="600" y2="160" stroke="#7da6a8" strokeWidth="2" />
        <line x1="300" y1="16" x2="300" y2="304" stroke="#8ea19a" strokeDasharray="6 6" />
        <path id="ref-in" d={`M ${xIn} 20 L 300 160`} stroke="#e58f38" strokeWidth="4" fill="none" />
        <path id="ref-out" d={`M 300 160 L ${xOut} 300`} stroke="#d96b27" strokeWidth="4" fill="none" />
        <circle r="6" fill="#fff4c2" stroke="#d96b27" strokeWidth="2">
          <animateMotion dur={durAir} repeatCount="indefinite">
            <mpath href="#ref-in" />
          </animateMotion>
        </circle>
        <circle r="6" fill="#fff4c2" stroke="#b34d12" strokeWidth="2">
          <animateMotion dur={durMed} repeatCount="indefinite">
            <mpath href="#ref-out" />
          </animateMotion>
        </circle>
        <circle cx="300" cy="160" r="5" fill="#285a50" />
        <text x="20" y="34">Không khí (n₁ = 1,00 · đi nhanh)</text>
        <text x="20" y="192">{medium === 1.33 ? 'Nước (n₂ = 1,33 · chậm hơn)' : 'Thủy tinh (n₂ = 1,50 · chậm nhất)'}</text>
        <text x="312" y="42">Pháp tuyến</text>
        <text x="220" y="115">i = {angle}°</text>
        <text x="318" y="235">r = {refracted.toFixed(1)}°</text>
      </svg>
      <div className="lab-controls">
        <label>
          Góc tới i <strong>{angle}°</strong>
          <input type="range" min="0" max="65" value={angle} onChange={e => setAngle(Number(e.target.value))} />
        </label>
        <label>
          Môi trường 2
          <select value={medium} onChange={e => setMedium(Number(e.target.value))}>
            <option value="1.33">Nước · n ≈ 1,33</option>
            <option value="1.5">Thủy tinh · n ≈ 1,50</option>
          </select>
        </label>
        <div>
          Góc khúc xạ r <strong>{refracted.toFixed(1)}°</strong>
        </div>
      </div>
    </div>
  )
}

export function PrismSim() {
  const [light, setLight] = useState<'white' | 'red' | 'violet'>('white')
  const [objColor, setObjColor] = useState<'red' | 'white' | 'black'>('red')

  const seenColor =
    objColor === 'black' ? '#202423'
    : objColor === 'white' ? (light === 'white' ? '#ffffff' : light === 'red' ? '#e24c42' : '#7a52cc')
    : light === 'white' || light === 'red' ? '#d9483b' : '#202423'

  const seenLabel =
    objColor === 'black' ? 'Màu đen (hấp thụ hết)'
    : objColor === 'white' ? (light === 'white' ? 'Màu trắng' : light === 'red' ? 'Thấy màu đỏ' : 'Thấy màu tím')
    : light === 'violet' ? 'Thấy màu đen (vật đỏ hấp thụ tia tím!)' : 'Thấy màu đỏ'

  return (
    <div className="lab-card">
      <div className="sim-status-banner">
        {light === 'white'
          ? 'Ánh sáng trắng tách thành 7 màu cầu vồng: Tia Đỏ lệch ít nhất, Tia Tím lệch nhiều nhất về đáy!'
          : `Ánh sáng đơn sắc (${light === 'red' ? 'Đỏ' : 'Tím'}) KHÔNG bị tách màu qua lăng kính, chỉ bị bẻ lệch!`}
      </div>
      <svg viewBox="0 0 600 280" role="img" aria-label="Thí nghiệm tán sắc ánh sáng qua lăng kính">
        <rect width="600" height="280" fill="#1d2725" rx="10" />
        <polygon points="240,60 155,220 325,220" fill="#9bd3dc44" stroke="#9bd3dc" strokeWidth="2.5" />
        <path
          id="prism-in"
          d="M 35 145 L 195 145"
          stroke={light === 'white' ? '#ffffff' : light === 'red' ? '#ff594d' : '#9c6bff'}
          strokeWidth="5"
          fill="none"
        />
        <circle r="5" fill="#fff">
          <animateMotion dur="1.4s" repeatCount="indefinite">
            <mpath href="#prism-in" />
          </animateMotion>
        </circle>
        {light === 'white' && (
          <>
            <line x1="285" y1="148" x2="475" y2="115" stroke="#ff5247" strokeWidth="4" />
            <line x1="286" y1="152" x2="475" y2="132" stroke="#ffa534" strokeWidth="4" />
            <line x1="288" y1="156" x2="475" y2="150" stroke="#ffe14d" strokeWidth="4" />
            <line x1="289" y1="160" x2="475" y2="168" stroke="#53d17a" strokeWidth="4" />
            <line x1="291" y1="164" x2="475" y2="188" stroke="#4da6ff" strokeWidth="4" />
            <line x1="293" y1="168" x2="475" y2="210" stroke="#9d6bff" strokeWidth="4" />
          </>
        )}
        {light === 'red' && <line x1="285" y1="150" x2="475" y2="122" stroke="#ff5247" strokeWidth="5" />}
        {light === 'violet' && <line x1="292" y1="165" x2="475" y2="208" stroke="#9d6bff" strokeWidth="5" />}
        <rect x="490" y="95" width="76" height="115" rx="10" fill={seenColor} stroke="#9eb3ac" strokeWidth="2" />
        <text x="488" y="232" style={{ fill: '#dbe6e1', fontSize: '12px' }}>Vật quan sát</text>
      </svg>
      <div className="lab-controls">
        <label>
          Chùm sáng tới
          <select value={light} onChange={e => setLight(e.target.value as 'white' | 'red' | 'violet')}>
            <option value="white">Ánh sáng trắng (tách 7 màu)</option>
            <option value="red">Đơn sắc Đỏ (lệch ít)</option>
            <option value="violet">Đơn sắc Tím (lệch nhiều)</option>
          </select>
        </label>
        <label>
          Màu thật của vật
          <select value={objColor} onChange={e => setObjColor(e.target.value as 'red' | 'white' | 'black')}>
            <option value="red">Quả táo đỏ</option>
            <option value="white">Tờ giấy trắng</option>
            <option value="black">Than đen</option>
          </select>
        </label>
        <div>
          Mắt nhìn thấy <strong>{seenLabel}</strong>
        </div>
      </div>
    </div>
  )
}

export function TotalReflectionSim() {
  const [angle, setAngle] = useState(35)
  const [n1, setN1] = useState(1.33)
  const critical = (Math.asin(1 / n1) * 180) / Math.PI
  const isTotal = angle >= critical
  const sinR = n1 * Math.sin((angle * Math.PI) / 180)
  const r = sinR >= 1 ? 90 : (Math.asin(sinR) * 180) / Math.PI

  const xIn = 300 - 135 * Math.tan((angle * Math.PI) / 180)
  const xRefl = 300 + 135 * Math.tan((angle * Math.PI) / 180)
  const xOut = 300 + 135 * Math.tan((r * Math.PI) / 180)

  return (
    <div className="lab-card">
      <div className="sim-status-banner">
        {isTotal
          ? `Góc tới ${angle}° ≥ góc giới hạn ${critical.toFixed(1)}° → PHẢN XẠ TOÀN PHẦN (100% ánh sáng bị hắt ngược lại!)`
          : `Góc tới ${angle}° < ${critical.toFixed(1)}° → Ánh sáng vẫn thoát ra không khí (tia khúc xạ còn)`}
      </div>
      <svg viewBox="0 0 600 310" role="img" aria-label={`Góc tới ${angle} độ, góc giới hạn ${critical.toFixed(1)} độ`}>
        <rect width="600" height="150" fill="#f5f8ed" />
        <rect y="150" width="600" height="160" fill="#d3ebee" />
        <line x1="0" y1="150" x2="600" y2="150" stroke="#78a2a5" strokeWidth="2" />
        <line x1="300" y1="15" x2="300" y2="295" stroke="#8ea19a" strokeDasharray="6 6" />
        <path id="tot-in" d={`M ${xIn} 290 L 300 150`} stroke="#e58f38" strokeWidth="4" fill="none" />
        <path id="tot-refl" d={`M 300 150 L ${xRefl} 290`} stroke="#e58f38" strokeWidth={isTotal ? 4.5 : 1.8} strokeOpacity={isTotal ? 1 : 0.4} fill="none" />
        {!isTotal && <line x1="300" y1="150" x2={xOut} y2="18" stroke="#d96b27" strokeWidth="3.5" />}
        <circle r="6" fill="#fff2b8" stroke="#d96b27" strokeWidth="2">
          <animateMotion dur="1.5s" repeatCount="indefinite">
            <mpath href={isTotal ? '#tot-refl' : '#tot-in'} />
          </animateMotion>
        </circle>
        <circle cx="300" cy="150" r="5" fill="#285a50" />
        <text x="20" y="34">Không khí (n₂ = 1,00)</text>
        <text x="20" y="182">{n1 === 1.33 ? 'Nước (n₁ = 1,33)' : 'Thủy tinh (n₁ = 1,50)'}</text>
        <text x="315" y="138">{isTotal ? 'Mặt nước biến thành gương!' : `Tia khúc xạ (r = ${r.toFixed(1)}°)`}</text>
      </svg>
      <div className="lab-controls">
        <label>
          Góc tới i <strong>{angle}°</strong>
          <input type="range" min="5" max="75" value={angle} onChange={e => setAngle(Number(e.target.value))} />
        </label>
        <label>
          Môi trường 1
          <select value={n1} onChange={e => setN1(Number(e.target.value))}>
            <option value="1.33">Nước (iₕ ≈ 48,8°)</option>
            <option value="1.5">Thủy tinh (iₕ ≈ 41,8°)</option>
          </select>
        </label>
        <div className="sim-btn-group">
          <button className="secondary" type="button" onClick={() => setAngle(Math.ceil(critical) + 5)}>
            Đặt góc &gt; iₕ (xem phản xạ toàn phần)
          </button>
        </div>
      </div>
    </div>
  )
}

export function LensSim() {
  const [kind, setKind] = useState<'converging' | 'diverging'>('converging')
  const [d, setD] = useState(180)
  const fMag = 100
  const f = kind === 'converging' ? fMag : -fMag
  const denom = 1 / f - 1 / d
  const dPrime = Math.abs(denom) < 0.0005 ? 9999 : 1 / denom
  const ox = 300
  const oy = 155
  const objX = ox - d
  const objH = 52
  const imgX = ox + Math.max(-280, Math.min(280, dPrime))
  const mag = -dPrime / d
  const imgH = Math.max(-110, Math.min(110, objH * mag))
  const isVirtual = dPrime < 0

  return (
    <div className="lab-card">
      <div className="sim-status-banner">
        {Math.abs(dPrime) > 900
          ? 'Vật đặt đúng tiêu điểm F: Các tia ló song song (ảnh ở rất xa)!'
          : isVirtual
            ? `Ảnh ẢO (nét đứt), cùng chiều với vật${kind === 'converging' ? ' và PHÓNG TO (chế độ Kính lúp!)' : ' và NHỎ HƠN vật'}`
            : 'Ảnh THẬT (nét liền), ngược chiều với vật, hứng được trên màn chắn!'}
      </div>
      <svg viewBox="0 0 600 310" role="img" aria-label="Mô phỏng thấu kính và đường truyền tia sáng">
        <rect width="600" height="310" fill="#f7faf9" rx="10" />
        <line x1="15" y1={oy} x2="585" y2={oy} stroke="#9db0a8" strokeDasharray="5 4" />
        <line x1={ox} y1="30" x2={ox} y2="280" stroke="#285a50" strokeWidth="4" />
        {kind === 'converging' ? (
          <>
            <polyline points={`${ox - 8},40 ${ox},30 ${ox + 8},40`} fill="none" stroke="#285a50" strokeWidth="3" />
            <polyline points={`${ox - 8},270 ${ox},280 ${ox + 8},270`} fill="none" stroke="#285a50" strokeWidth="3" />
          </>
        ) : (
          <>
            <polyline points={`${ox - 8},30 ${ox},40 ${ox + 8},30`} fill="none" stroke="#285a50" strokeWidth="3" />
            <polyline points={`${ox - 8},280 ${ox},270 ${ox + 8},280`} fill="none" stroke="#285a50" strokeWidth="3" />
          </>
        )}
        <circle cx={ox - fMag} cy={oy} r="4" fill="#285a50" />
        <circle cx={ox + fMag} cy={oy} r="4" fill="#285a50" />
        <text x={ox - fMag - 6} y={oy + 18}>F</text>
        <text x={ox + fMag - 6} y={oy + 18}>F&apos;</text>
        <text x={ox + 6} y={oy + 18}>O</text>

        <line x1={objX} y1={oy} x2={objX} y2={oy - objH} stroke="#2e73b8" strokeWidth="4" />
        <circle cx={objX} cy={oy - objH} r="4" fill="#2e73b8" />
        <text x={objX - 10} y={oy - objH - 8}>Vật</text>

        <line x1={objX} y1={oy - objH} x2={ox + 260} y2={oy - objH + ((ox + 260 - objX) * objH) / (ox - objX)} stroke="#e58f38" strokeWidth="2" />
        <line x1={objX} y1={oy - objH} x2={ox} y2={oy - objH} stroke="#e58f38" strokeWidth="2" />
        {kind === 'converging' ? (
          <line x1={ox} y1={oy - objH} x2={ox + 260} y2={oy - objH + (260 * objH) / fMag} stroke="#e58f38" strokeWidth="2" />
        ) : (
          <>
            <line x1={ox} y1={oy - objH} x2={ox + 260} y2={oy - objH - (260 * objH) / fMag} stroke="#e58f38" strokeWidth="2" />
            <line x1={ox - fMag} y1={oy} x2={ox} y2={oy - objH} stroke="#e58f38" strokeDasharray="4 4" strokeWidth="1.5" />
          </>
        )}

        {Math.abs(dPrime) < 280 && (
          <line
            x1={imgX}
            y1={oy}
            x2={imgX}
            y2={oy - imgH}
            stroke="#c94a38"
            strokeWidth="4"
            strokeDasharray={isVirtual ? '6 4' : undefined}
          />
        )}
      </svg>
      <div className="lab-controls">
        <label>
          Khoảng cách vật d <strong>{(d / 10).toFixed(0)} cm</strong>
          <input type="range" min="45" max="240" step="5" value={d} onChange={e => setD(Number(e.target.value))} />
        </label>
        <label>
          Loại thấu kính (f = 10 cm)
          <select value={kind} onChange={e => setKind(e.target.value as 'converging' | 'diverging')}>
            <option value="converging">Thấu kính hội tụ (f = +10 cm)</option>
            <option value="diverging">Thấu kính phân kì (f = −10 cm)</option>
          </select>
        </label>
        <div className="sim-btn-group">
          <button className="secondary" type="button" onClick={() => { setKind('converging'); setD(65) }}>
            Thử Kính lúp (d &lt; f)
          </button>
          <button className="secondary" type="button" onClick={() => { setKind('converging'); setD(220) }}>
            Vật ở xa (d &gt; 2f)
          </button>
        </div>
      </div>
    </div>
  )
}

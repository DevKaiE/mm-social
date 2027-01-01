// One race, no cuts: a whole main event on the game's own track view, sped up, real engine result (data/race.json).
import React, { useLayoutEffect, useRef, useState } from 'react'
import { AbsoluteFill, Audio, Easing, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { BC, BA } from '../type'
import { C, Captions, Fonts, LINES, PcNotice, f } from '../components'
import { paintTrack, rider as dot, tag } from '../paint'
import raw from '../data/race.json'
const R = raw as any, N = R.frames.length, HERO = 18, RIVAL = 1
const by = new Map<number, any>(R.riders.map((r: any) => [r.n, r]))
const last = (n: string) => n.split(' ').slice(1).join(' ')
const at = (fr: number) => R.frames[Math.max(0, Math.min(N - 1, fr))] as any[]
const rank = (fr: number, n: number) => at(fr).findIndex((q) => q[0] === n) + 1
const mean = (fr: number, k: number, g: (i: number) => number) => { let s = 0; for (let i = 0; i < k; i++) s += g(Math.max(0, fr - i)); return s / k }
const io = (fr: number, a: number, b: number, x = 0, y = 1) => interpolate(fr, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })
const PASS = R.frames.findIndex((q: any[], i: number) => i > 300 && q[0][0] === HERO)
const LAST = R.frames.findIndex((q: any[]) => q[0][5] >= R.laps - 1)
const W = 1080, H = 590, D = 2.6
const pts = [...R.paint.lap, ...R.paint.start], xs = pts.map((p: any) => p.x), zs = pts.map((p: any) => p.z)
const mid = { x: (Math.min(...xs) + Math.max(...xs)) / 2, z: (Math.min(...zs) + Math.max(...zs)) / 2 }
const whole = Math.min(W / (Math.max(...xs) - Math.min(...xs) + 24), H / (Math.max(...zs) - Math.min(...zs) + 16))

const Track = () => {
  const fr = Math.min(N - 1, useCurrentFrame()), ref = useRef<HTMLCanvasElement>(null), [ready, set] = useState(false), [h] = useState(() => delayRender('fonts'))
  useLayoutEffect(() => { Promise.all([document.fonts.load("700 20px 'Barlow Condensed'"), document.fonts.load("italic 700 20px 'Barlow Condensed'")]).then(() => { set(true); requestAnimationFrame(() => continueRender(h)) }) }, [])
  useLayoutEffect(() => {
    const cx = ref.current?.getContext('2d'); if (!cx || !ready) return
    const F = at(fr), z = io(fr, LAST + 20, LAST + 75), pos = (k: number, n: number) => { const q = at(k).find((x) => x[0] === n); return { x: q[1], z: q[2] } }
    const a = pos(fr, HERO), b = pos(fr, RIVAL), t = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }
    const sc = whole * (1 + 1.35 * z), cam = { x: mid.x + (t.x - mid.x) * z, z: mid.z + (t.z - mid.z) * z }
    const v = { sc, ox: W / 2 - cam.x * sc, oy: H / 2 - cam.z * sc, D, W, H }
    paintTrack(cx, R.paint, v)
    const X = (x: number) => v.ox + x * sc, Y = (y: number) => v.oy + y * sc
    const speed = (R.clocks[Math.min(N - 1, fr + 1)] - R.clocks[Math.max(0, fr - 1)]) / 2, glow = Math.min(1, speed / 1.5)
    const tr = R.trail[fr] as [number, number][]
    for (let i = tr.length - 1; i > 0; i--) { cx.beginPath(); cx.moveTo(X(tr[i]![0]), Y(tr[i]![1])); cx.lineTo(X(tr[i - 1]![0]), Y(tr[i - 1]![1])); cx.strokeStyle = C.hot; cx.globalAlpha = glow * 0.75 * (1 - i / tr.length); cx.lineWidth = 16 * (1 - i / tr.length) + 4; cx.lineCap = 'round'; cx.stroke() }
    cx.globalAlpha = 1
    const r0 = 17 + 8 * z, order = [...F].reverse().filter((q) => q[3] !== 'o').sort((p, q) => Number(p[0] === HERO) - Number(q[0] === HERO))
    for (const q of order) dot(cx, X(q[1]), Y(q[2]), q[0] === HERO ? r0 * 1.45 : r0, q[0], by.get(q[0]).c, q[0] === HERO, D)
    tag(cx, X(a.x) > W - 190 ? X(a.x) - 130 : X(a.x) + 26 + 8 * z, Y(a.z) - 34 - 8 * z, 'JETT', C.hot, D * (1.2 + 0.3 * z))
    if (z > 0) { cx.globalAlpha = z; tag(cx, X(b.x) - 130, Y(b.z) + 52, 'ROCZEN', by.get(RIVAL).c, D * 1.35); cx.globalAlpha = 1 }
  })
  return <canvas ref={ref} width={W} height={H} style={{ position: 'absolute', top: 530, left: 0, borderTop: `4px solid ${C.hot}`, borderBottom: `4px solid ${C.line}` }} />
}

const Status = () => {
  const fr = Math.min(N - 1, useCurrentFrame()), p = rank(fr, HERO), since = (() => { let k = 0; while (k < 12 && fr - k > 0 && rank(fr - k - 1, HERO) === p) k++; return k })()
  const pop = 1 + 0.28 * (fr > 12 ? Math.max(0, 1 - since / 9) : 0), lap = Math.min(R.laps, Math.floor(at(fr)[0][5]) + 1)
  const gap = mean(fr, 7, (i) => at(i).find((q) => q[0] === HERO)[4] ?? 0), won = fr >= PASS
  return <div style={{ position: 'absolute', top: 372, left: 70, right: 160, display: 'flex', alignItems: 'center', gap: 34, height: 140 }}>
    <div style={{ ...BC, fontSize: 168, lineHeight: 0.85, color: won ? C.good : C.hot, transform: `scale(${pop})`, transformOrigin: 'left center', minWidth: 150 }}>P{p}</div>
    <div><div style={{ ...BC, fontSize: 62, lineHeight: 1, color: C.fg }}>{lap === R.laps ? 'LAST LAP' : `LAP ${lap} OF ${R.laps}`}</div>
      <div style={{ ...BA, fontSize: 40, color: C.mut, marginTop: 8, fontVariantNumeric: 'tabular-nums' }}>{won ? 'Jett wins by 0.3 s' : fr < 20 ? 'Anaheim 1, 450 main' : `${gap.toFixed(1)} s behind Roczen`}</div></div>
  </div>
}

const Order = () => {
  const fr = Math.min(N - 1, useCurrentFrame()), slot = (k: number, n: number) => { const p = rank(k, n); return n === HERO ? Math.min(5, p) : p >= 5 && rank(k, HERO) >= 5 ? p + 1 : p }
  if (useCurrentFrame() >= f(LINES.end.start) + 6) return null
  return <div style={{ position: 'absolute', top: 1142, left: 70, width: 850, height: 250, overflow: 'hidden' }}>
    {R.riders.map((r: any) => { const y = (mean(fr, 7, (i) => slot(i, r.n)) - 1) * 50; if (y > 245) return null
      const me = r.n === HERO
      return <div key={r.n} style={{ position: 'absolute', top: y, left: 0, right: 0, height: 46, background: me ? '#3a2214' : C.card, borderRadius: 8, display: 'flex', alignItems: 'center', gap: 20, padding: '0 20px', zIndex: me ? 2 : 1, border: me ? `2px solid ${C.hot}` : 'none', boxSizing: 'border-box' }}>
        <div style={{ ...BC, fontSize: 36, width: 36, color: C.mut }}>{rank(fr, r.n)}</div><div style={{ width: 12, height: 30, borderRadius: 4, background: r.c }} /><div style={{ ...BA, fontSize: 32, color: C.fg }}>{r.name}</div></div> })}
  </div>
}

const Title = () => {
  const fr = useCurrentFrame(), a = f(2.3), won = fr >= PASS
  const text = won ? 'He got him' : fr >= LAST ? 'One lap to go' : fr >= a ? 'Can he win it?' : 'Jett is ninth'
  return <div style={{ position: 'absolute', top: 258, left: 70, right: 160, ...BC, fontSize: 104, lineHeight: 0.95, color: won ? C.good : C.fg, textTransform: 'uppercase', borderLeft: `14px solid ${won ? C.good : C.hot}`, paddingLeft: 26 }}>{text}</div>
}

const End = () => {
  const fr = useCurrentFrame(), s = f(LINES.end.start), p = io(fr, s, s + 9), q = io(fr, s + 18, s + 28)
  if (fr < s) return null
  return <AbsoluteFill style={{ background: `rgba(14,16,19,${0.9 * p})` }}>
    <Img src={staticFile('logo.png')} style={{ position: 'absolute', left: 140, top: 420, width: 800, opacity: p, transform: `scale(${0.9 + 0.1 * p})` }} />
    <div style={{ position: 'absolute', left: 90, right: 90, top: 930, height: 190, borderRadius: 28, background: C.hot, display: 'flex', alignItems: 'center', justifyContent: 'center', ...BC, fontSize: 106, color: C.bg, opacity: p }}>PLAY THE FREE DEMO</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1160, textAlign: 'center', ...BA, fontSize: 54, color: C.fg, opacity: q }}>Link in bio</div>
    <div style={{ position: 'absolute', left: 90, right: 90, top: 1265, textAlign: 'center', ...BA, fontSize: 36, lineHeight: 1.3, color: C.mut, opacity: q }}>Plays best on PC.<br />The track view comes with the next update.</div>
  </AbsoluteFill>
}

export const Reel = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><style>{`@font-face{font-family:'Barlow Condensed';src:url(${staticFile('fonts/barlow-condensed-latin-700-normal.woff2')});font-weight:700}`}</style>
  <Audio src={staticFile('vo.wav')} /><Title /><Status /><Track /><Order /><End /><PcNotice /><Captions endKey="end" />
</AbsoluteFill>

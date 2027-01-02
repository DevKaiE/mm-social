// "You run Honda, keep one Lawrence": both choices over 200 450SX seasons each (world 2027 pack, AMA rules, seeds 1-200), then the
// deciding race of a season where Hunter stayed (seed 98), on the game's own track view. Data: real engine output.
import React, { useLayoutEffect, useRef, useState } from 'react'
import { AbsoluteFill, Audio, Easing, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { BC, BA } from '../type'
import { C, Captions, Fonts, LINES, PcNotice, f } from '../components'
import { paintTrack, rider as dot, tag } from '../paint'
import raw from '../data/race.json'
const R = raw as any, N = R.frames.length, JETT = 18, HUNTER = 96, HON = '#e60012', SUZ = '#f4d000'
const by = new Map<number, any>(R.riders.map((r: any) => [r.n, r]))
const at = (fr: number) => R.frames[Math.max(0, Math.min(N - 1, fr))] as any[]
const rank = (fr: number, n: number) => at(fr).findIndex((q) => q[0] === n) + 1
const io = (fr: number, a: number, b: number, x = 0, y = 1) => interpolate(fr, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })
const S = (k: string) => f(LINES[k]!.start), B1 = S('b1') - 4, B2 = S('b2'), SNAP = S('snap') - 3, PAY = S('pay'), END = S('end'), PICK = S('pick')
const WON = R.frames.findIndex((q: any[], i: number) => i > PAY && q.find((x) => x[0] === HUNTER)[5] >= R.laps - 0.002)
const W = 1080, D = 2.6
const pts = [...R.paint.lap, ...R.paint.start], xs = pts.map((p: any) => p.x), zs = pts.map((p: any) => p.z)
const mid = { x: (Math.min(...xs) + Math.max(...xs)) / 2, z: (Math.min(...zs) + Math.max(...zs)) / 2 }

/** The track view; `both` paints both brothers in Honda red (before the choice). */
const Track: React.FC<{ top: number; H: number; zoom: number; both?: boolean }> = ({ top, H, zoom, both }) => {
  const fr = Math.min(N - 1, useCurrentFrame()), ref = useRef<HTMLCanvasElement>(null), [ready, set] = useState(false), [h] = useState(() => delayRender('fonts'))
  useLayoutEffect(() => { Promise.all([document.fonts.load("700 20px 'Barlow Condensed'"), document.fonts.load("italic 700 20px 'Barlow Condensed'")]).then(() => { set(true); requestAnimationFrame(() => continueRender(h)) }) }, [])
  useLayoutEffect(() => {
    const cx = ref.current?.getContext('2d'); if (!cx || !ready) return
    const whole = Math.min(W / (Math.max(...xs) - Math.min(...xs) + 24), H / (Math.max(...zs) - Math.min(...zs) + 16)), sc = whole * zoom
    // camera: the middle of the two brothers, smoothed over the last frames of the same cut
    const cut = fr >= PAY - 10 ? PAY - 10 : fr >= SNAP ? SNAP : 0
    let sx = 0, sz = 0, k = 0
    for (let i = Math.max(cut, fr - 8); i <= Math.min(N - 1, fr + 8); i++) for (const n of [JETT, HUNTER]) { const q = at(i).find((x) => x[0] === n)!; sx += q[1]; sz += q[2]; k++ }
    const v = { sc, ox: W / 2 - (sx / k) * sc, oy: H / 2 - (sz / k) * sc, D, W, H }
    void mid
    paintTrack(cx, R.paint, v)
    const X = (x: number) => v.ox + x * sc, Y = (y: number) => v.oy + y * sc, hero = (n: number) => n === JETT || n === HUNTER
    for (const q of [...at(fr)].reverse().filter((x) => x[3] !== 'o').sort((a, b) => Number(hero(a[0])) - Number(hero(b[0])))) dot(cx, X(q[1]), Y(q[2]), hero(q[0]) ? 33 : 21, q[0], both && hero(q[0]) ? HON : by.get(q[0]).c, q[0] === HUNTER && !both, D)
    const pos = (n: number) => at(fr).find((x) => x[0] === n)!, j = pos(JETT), u = pos(HUNTER), up = rank(fr, HUNTER) < rank(fr, JETT)
    for (const [q, name, col] of [[j, 'JETT', both ? HON : SUZ], [u, 'HUNTER', HON]] as const) { const above = (q === u) === up
      tag(cx, Math.max(20, Math.min(W - 190, X(q[1]) - 50)), Y(q[2]) + (above ? -62 : 66), name, col, D * 1.35) }
  })
  return <canvas ref={ref} width={W} height={H} style={{ position: 'absolute', top, left: 0, borderTop: `4px solid ${C.hot}`, borderBottom: `4px solid ${C.line}` }} />
}

const Top: React.FC<{ text: React.ReactNode; col?: string; size?: number }> = ({ text, col = C.fg, size = 112 }) =>
  <div style={{ position: 'absolute', top: 256, left: 70, right: 160, ...BC, fontSize: size, lineHeight: 0.92, color: col, textTransform: 'uppercase', borderLeft: `14px solid ${col === C.fg ? C.hot : col}`, paddingLeft: 26 }}>{text}</div>

const Choose = () => {
  const fr = useCurrentFrame(), p = io(fr, PICK + 2, PICK + 12), t = interpolate(fr, [PICK, B1], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  return <>
    <Top text={<>You run Honda.<br />Keep one.</>} />
    {([[JETT, 'Jett', '$2.18M', 70], [HUNTER, 'Hunter', '$1.86M', 505]] as const).map(([n, name, pay, left]) => <div key={n} style={{ position: 'absolute', left, top: 500, width: 415, height: 376, background: C.card, border: `3px solid ${C.line}`, borderRadius: 26, boxSizing: 'border-box', textAlign: 'center', paddingTop: 22 }}>
      <div style={{ margin: '0 auto', width: 280, height: 168, borderRadius: 18, background: HON, ...BC, fontSize: 158, lineHeight: '168px', color: '#fff' }}>{n}</div>
      <div style={{ ...BC, fontSize: 78, lineHeight: 1, color: C.fg, marginTop: 14 }}>{name}</div>
      <div style={{ ...BA, fontSize: 40, color: n === HUNTER ? C.good : C.mut, opacity: p, marginTop: 4 }}>{pay} a season</div></div>)}
    <div style={{ position: 'absolute', left: 70, top: 898, width: 850, height: 24, borderRadius: 12, background: C.card }}><div style={{ width: 850 * t, height: 24, borderRadius: 12, background: C.hot }} /></div>
    <Track top={948} H={430} zoom={1.55} both />
  </>
}

const COLS = [{ t: 'Keep Jett', n: 112, o: 71, who: 'Hunter', at: B1 }, { t: 'Keep Hunter', n: 74, o: 111, who: 'Jett', at: B2 }] as const
const Bars = () => {
  const fr = useCurrentFrame(), H = 640, h = (n: number) => (n / 200) * H
  return <>
    <Top text={fr >= B2 + 20 ? '38 titles gone' : 'Titles for Honda'} size={118} />
    <div style={{ position: 'absolute', left: 70, top: 384, ...BA, fontSize: 36, color: C.mut }}>450 Supercross 2027, 200 seasons each</div>
    {COLS.map((c, i) => { const p = io(fr, c.at + 8, c.at + 34), q = io(fr, c.at + (i ? 58 : 50), c.at + (i ? 82 : 74)), on = fr >= c.at - 2 ? 1 : 0.35
      return <div key={c.t} style={{ position: 'absolute', left: 70 + i * 435, top: 460, width: 415, opacity: on }}>
        <div style={{ ...BC, fontSize: 70, color: C.fg, textAlign: 'center', lineHeight: 1 }}>{c.t}</div>
        <div style={{ position: 'relative', height: H, marginTop: 18, background: '#56606d', borderRadius: 22, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: h(c.n) * p, background: HON }} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: h(c.n), height: h(c.o) * q, background: SUZ }} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 18, textAlign: 'center', color: '#fff', opacity: io(fr, c.at + 8, c.at + 16) }}><div style={{ ...BC, fontSize: 168, lineHeight: 0.85 }}>{Math.round(c.n * p)}</div><div style={{ ...BA, fontSize: 36, marginTop: 8 }}>Honda</div></div>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: h(c.n) + h(c.o) / 2 - 76, textAlign: 'center', color: C.bg, opacity: io(fr, c.at + (i ? 66 : 58), c.at + (i ? 76 : 68)) }}><div style={{ ...BC, fontSize: 112, lineHeight: 0.9 }}>{c.o}</div><div style={{ ...BA, fontSize: 36 }}>{c.who} at Suzuki</div></div>
        </div></div> })}
    <div style={{ position: 'absolute', left: 70, top: 1212, width: 850, ...BA, fontSize: 34, lineHeight: 1.25, color: C.mut }}>The one you drop goes to Suzuki. Ken Roczen<br />comes over to fill the seat. Grey: everyone else.</div>
  </>
}

const Race = () => {
  const fr = Math.min(N - 1, useCurrentFrame()), up = rank(fr, HUNTER) < rank(fr, JETT), won = fr >= WON
  const lap = Math.min(R.laps, Math.floor(at(fr)[0][5]) + 1), gap = Math.abs((at(fr).find((q) => q[0] === JETT)[4] ?? 0) - (at(fr).find((q) => q[0] === HUNTER)[4] ?? 0))
  let since = 0; while (since < 12 && fr - since - 1 >= SNAP && (rank(fr - since - 1, HUNTER) < rank(fr - since - 1, JETT)) === up) since++
  const live = fr >= S('race') - 6
  return <>
    <Top text={won ? 'Hunter, by three' : 'Level on points'} col={won ? C.good : C.fg} size={118} />
    <div style={{ position: 'absolute', left: 70, top: 384, ...BA, fontSize: 38, color: C.mut, fontVariantNumeric: 'tabular-nums' }}>{won ? 'You kept the right one. This time.' : `Salt Lake City, last round · lap ${lap} of ${R.laps}`}</div>
    {([[HUNTER, 'Hunter', 'Your Honda', HON, 70, up], [JETT, 'Jett', 'Suzuki', SUZ, 505, !up]] as const).map(([n, name, team, col, left, lead]) => <div key={n} style={{ position: 'absolute', left, top: 456, width: 415, height: 158, boxSizing: 'border-box', background: lead && live ? '#3a2214' : C.card, border: `3px solid ${lead && live ? C.hot : C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', gap: 18, padding: '0 20px' }}>
      <div style={{ width: 16, height: 100, borderRadius: 8, background: col }} />
      <div style={{ flex: 1 }}><div style={{ ...BC, fontSize: 62, lineHeight: 1, color: C.fg }}>{name}</div><div style={{ ...BA, fontSize: 32, color: C.mut }}>{team}</div></div>
      <div style={{ ...BC, fontSize: 104, lineHeight: 1, color: lead && live ? C.hot : C.fg, transform: `scale(${1 + (live && lead ? 0.25 * Math.max(0, 1 - since / 9) : 0)})` }}>{live ? 334 + (lead ? 25 : 22) : 334}</div></div>)}
    <Track top={676} H={690} zoom={fr >= PAY - 10 ? 2 : 2.5} />
    <div style={{ position: 'absolute', left: 70, top: 628, ...BA, fontSize: 32, color: C.mut, fontVariantNumeric: 'tabular-nums' }}>{live ? (won ? 'Final points' : `Points as they run · gap ${gap.toFixed(1)} s`) : 'Points before the race'}</div>
  </>
}

const End = () => {
  const fr = useCurrentFrame(), p = io(fr, END, END + 9), q = io(fr, END + 14, END + 24)
  if (fr < END) return null
  return <AbsoluteFill style={{ background: `rgba(14,16,19,${0.94 * p})` }}>
    <Img src={staticFile('logo.png')} style={{ position: 'absolute', left: 140, top: 420, width: 800, opacity: p, transform: `scale(${0.9 + 0.1 * p})` }} />
    <div style={{ position: 'absolute', left: 90, right: 90, top: 930, height: 190, borderRadius: 28, background: C.hot, display: 'flex', alignItems: 'center', justifyContent: 'center', ...BC, fontSize: 106, color: C.bg, opacity: p }}>PLAY THE FREE DEMO</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1160, textAlign: 'center', ...BA, fontSize: 54, color: C.fg, opacity: q }}>Link in bio</div>
    <div style={{ position: 'absolute', left: 90, right: 90, top: 1265, textAlign: 'center', ...BA, fontSize: 36, lineHeight: 1.3, color: C.mut, opacity: q }}>Plays best on PC.<br />The track view comes with the next update.</div>
  </AbsoluteFill>
}

export const Reel = () => { const fr = useCurrentFrame()
  return <AbsoluteFill style={{ background: C.bg }}>
    <Fonts /><style>{`@font-face{font-family:'Barlow Condensed';src:url(${staticFile('fonts/barlow-condensed-latin-700-normal.woff2')});font-weight:700}`}</style>
    <Audio src={staticFile('vo.wav')} />
    {fr < B1 ? <Choose /> : fr < SNAP ? <Bars /> : <Race />}
    <End /><PcNotice /><Captions endKey="end" />
  </AbsoluteFill> }

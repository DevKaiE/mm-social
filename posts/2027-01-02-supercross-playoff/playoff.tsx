// "97 points up, what if there was a playoff?": AMA seed 76 (world 2027 pack) up to Salt Lake City, then the top four start level.
// The race is real engine output on the game's own track view. The playoff is worked out afterwards over 200 seasons (seeds 1-200).
import React, { useLayoutEffect, useRef, useState } from 'react'
import { AbsoluteFill, Audio, Easing, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { BC, BA } from '../type'
import { C, Captions, Fonts, LINES, PcNotice, f } from '../components'
import { paintTrack, rider as dot, tag } from '../paint'
import raw from '../data/race.json'
import P from '../data/playoff.json'
const R = raw as any, N = R.frames.length, JETT = 18, DEEG = 38, HON = '#e60012', YAM = '#1f55d8'
const by = new Map<number, any>(R.riders.map((r: any) => [r.n, r]))
const at = (fr: number) => R.frames[Math.max(0, Math.min(N - 1, fr))] as any[]
const rank = (fr: number, n: number) => at(fr).findIndex((q) => q[0] === n) + 1
const io = (fr: number, a: number, b: number, x = 0, y = 1) => interpolate(fr, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })
const S = (k: string) => f(LINES[k]!.start), RULE = S('rule') - 3, SNAP = S('snap') - 3, PAY = S('pay') - 3, NUM = S('num') - 3, END = S('end')
const W = 1080, D = 2.6
const pts = [...R.paint.lap, ...R.paint.start], xs = pts.map((p: any) => p.x), zs = pts.map((p: any) => p.z)

const Track: React.FC<{ top: number; H: number; zoom: number }> = ({ top, H, zoom }) => {
  const fr = Math.min(N - 1, useCurrentFrame()), ref = useRef<HTMLCanvasElement>(null), [ready, set] = useState(false), [h] = useState(() => delayRender('fonts'))
  useLayoutEffect(() => { Promise.all([document.fonts.load("700 20px 'Barlow Condensed'"), document.fonts.load("italic 700 20px 'Barlow Condensed'")]).then(() => { set(true); requestAnimationFrame(() => continueRender(h)) }) }, [])
  useLayoutEffect(() => {
    const cx = ref.current?.getContext('2d'); if (!cx || !ready) return
    const whole = Math.min(W / (Math.max(...xs) - Math.min(...xs) + 24), H / (Math.max(...zs) - Math.min(...zs) + 16)), sc = whole * zoom
    const cut = fr >= PAY ? PAY : fr >= SNAP ? SNAP : 0, till = fr >= PAY ? N - 1 : fr >= SNAP ? PAY - 1 : SNAP - 1
    let sx = 0, sz = 0, k = 0
    for (let i = Math.max(cut, fr - 8); i <= Math.min(till, fr + 8); i++) for (const n of [JETT, DEEG]) { const q = at(i).find((x) => x[0] === n)!; sx += q[1]; sz += q[2]; k++ }
    const v = { sc, ox: W / 2 - (sx / k) * sc, oy: H / 2 - (sz / k) * sc, D, W, H }
    paintTrack(cx, R.paint, v)
    const X = (x: number) => v.ox + x * sc, Y = (y: number) => v.oy + y * sc, hero = (n: number) => n === JETT || n === DEEG
    for (const q of [...at(fr)].reverse().filter((x) => x[3] !== 'o').sort((a, b) => Number(hero(a[0])) - Number(hero(b[0])))) dot(cx, X(q[1]), Y(q[2]), hero(q[0]) ? 33 : 21, q[0], q[0] === DEEG ? YAM : by.get(q[0]).c, false, D)
    const pos = (n: number) => at(fr).find((x) => x[0] === n)!, j = pos(JETT), u = pos(DEEG), up = rank(fr, DEEG) < rank(fr, JETT)
    for (const [q, name, col] of [[j, 'JETT', HON], [u, 'DEEGAN', YAM]] as const) { const above = (q === u) === up
      tag(cx, Math.max(20, Math.min(W - 190, X(q[1]) - 50)), Y(q[2]) + (above ? -62 : 66), name, col, D * 1.35) }
  })
  return <canvas ref={ref} width={W} height={H} style={{ position: 'absolute', top, left: 0, borderTop: `4px solid ${C.hot}`, borderBottom: `4px solid ${C.line}` }} />
}

const Top: React.FC<{ text: React.ReactNode; col?: string; sub: React.ReactNode }> = ({ text, col = C.fg, sub }) => <>
  <div style={{ position: 'absolute', top: 256, left: 70, right: 130, ...BC, fontSize: 110, lineHeight: 0.92, color: col, textTransform: 'uppercase', whiteSpace: 'nowrap', borderLeft: `14px solid ${col === C.fg ? C.hot : col}`, paddingLeft: 26 }}>{text}</div>
  <div style={{ position: 'absolute', left: 70, top: 386, ...BA, fontSize: 38, color: C.mut, fontVariantNumeric: 'tabular-nums' }}>{sub}</div></>

const FOUR = [['Jett Lawrence', 379, HON], ['Jorge Prado', 286, '#ff6600'], ['Haiden Deegan', 282, YAM], ['Ken Roczen', 235, '#f4d000']] as const
const Table = () => {
  const fr = useCurrentFrame(), t = io(fr, RULE + 34, RULE + 62), level = fr >= RULE + 48
  return <>
    <Top text={fr < RULE ? 'Jett, 97 points up' : level ? 'Now it’s all level' : 'But add a playoff'} col={level ? C.hot : C.fg} sub={fr < RULE ? '450 Supercross 2027, one race left' : 'Top four, best finish in the last race wins'} />
    {FOUR.map(([name, n, col], i) => <div key={name} style={{ position: 'absolute', left: 70, width: 850, top: 462 + i * 112, height: 100, boxSizing: 'border-box', background: i === 0 && !level ? '#3a2214' : C.card, border: `3px solid ${i === 0 && !level ? C.hot : C.line}`, borderRadius: 20, display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px' }}>
      <div style={{ width: 16, height: 62, borderRadius: 8, background: col }} />
      <div style={{ flex: 1, ...BC, fontSize: 64, lineHeight: 1, color: C.fg }}>{name}</div>
      <div style={{ ...BC, fontSize: 80, lineHeight: 1, color: level ? C.hot : C.fg, fontVariantNumeric: 'tabular-nums' }}>{Math.round(n * (1 - t))}</div></div>)}
    <Track top={930} H={440} zoom={1.55} />
  </>
}

const Race = () => {
  const fr = Math.min(N - 1, useCurrentFrame()), up = rank(fr, DEEG) < rank(fr, JETT), done = fr >= PAY
  const lap = Math.min(R.laps, Math.floor(at(fr)[0][5]) + 1)
  const gap = Math.abs((at(fr).find((q) => q[0] === JETT)[4] ?? 0) - (at(fr).find((q) => q[0] === DEEG)[4] ?? 0))
  let since = 0; while (since < 12 && fr - since - 1 >= SNAP && (rank(fr - since - 1, DEEG) < rank(fr - since - 1, JETT)) === up) since++
  const w = io(fr, PAY + 4, PAY + 30)
  return <>
    <Top text={done ? 'One win. Champion.' : up ? 'Deegan’s through' : 'Two laps to go'} col={up ? C.hot : C.fg} sub={done ? 'Salt Lake City, final result' : `Salt Lake City · lap ${lap} of ${R.laps} · gap ${gap.toFixed(1)} s`} />
    {([[JETT, 'Jett', 13, 'rounds won', HON, 70, !up], [DEEG, 'Deegan', 1, 'round won', YAM, 505, up]] as const).map(([n, name, wins, lab, col, left, lead]) => <div key={n} style={{ position: 'absolute', left, top: 456, width: 415, height: 168, boxSizing: 'border-box', background: lead ? '#3a2214' : C.card, border: `3px solid ${lead ? C.hot : C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', gap: 18, padding: '0 20px' }}>
      <div style={{ width: 16, height: 110, borderRadius: 8, background: col }} />
      <div style={{ flex: 1 }}><div style={{ ...BC, fontSize: 66, lineHeight: 1, color: C.fg }}>{name}</div><div style={{ ...BA, fontSize: 32, color: C.mut }}>{done ? lab : lead ? 'Leading' : 'Chasing'}</div></div>
      <div style={{ ...BC, fontSize: 112, lineHeight: 1, color: lead ? C.hot : C.fg, transform: `scale(${1 + (lead && since < 12 && !done ? 0.25 * Math.max(0, 1 - since / 9) : 0)})` }}>{done ? Math.round(wins * w) : `P${rank(fr, n)}`}</div></div>)}
    <Track top={666} H={700} zoom={done ? 2 : 2.5} />
  </>
}

const Seasons = () => {
  const fr = useCurrentFrame(), COLS = 20, cell = 42.5, n = io(fr, NUM + 22, NUM + 76) * 200
  const seen = P.changed.slice(0, Math.floor(n)).reduce((a, b) => a + b, 0)
  const q = io(fr, NUM + 74, NUM + 86)
  return <>
    <Top text={`${seen} new champions`} col={C.hot} sub="Every square is one 450 Supercross season" />
    <div style={{ position: 'absolute', left: 70, top: 470, width: 850, height: 425 }}>{P.changed.map((c, i) => <div key={i} style={{ position: 'absolute', left: (i % COLS) * cell, top: Math.floor(i / COLS) * cell, width: cell - 6, height: cell - 6, borderRadius: 8, background: i < n && c ? C.hot : '#39424e' }} />)}</div>
    <div style={{ position: 'absolute', left: 70, top: 912, ...BA, fontSize: 34, color: C.mut }}>Orange: the playoff gives the title to someone else</div>
    {([['Jett', 111, 84, HON, C.bad], ['Deegan', 17, 33, YAM, C.good]] as const).map(([name, a, b, col, tone], i) => <div key={name} style={{ position: 'absolute', left: 70, width: 850, top: 990 + i * 176, height: 158, boxSizing: 'border-box', background: C.card, border: `3px solid ${C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', gap: 24, padding: '0 30px', opacity: 0.35 + 0.65 * q }}>
      <div style={{ width: 16, height: 104, borderRadius: 8, background: col }} />
      <div style={{ flex: 1 }}><div style={{ ...BC, fontSize: 70, lineHeight: 1, color: C.fg }}>{name}</div><div style={{ ...BA, fontSize: 32, color: C.mut }}>titles, now and with a playoff</div></div>
      <div style={{ ...BC, fontSize: 84, color: C.mut }}>{a}</div><div style={{ ...BC, fontSize: 70, color: C.mut }}>→</div><div style={{ ...BC, fontSize: 116, color: tone }}>{Math.round(a + (b - a) * q)}</div></div>)}
  </>
}

const End = () => {
  const fr = useCurrentFrame(), A = END + 30, p = io(fr, A, A + 9), q = io(fr, A + 12, A + 20)
  if (fr < A) return null
  return <AbsoluteFill style={{ background: `rgba(14,16,19,${p})` }}>
    <Img src={staticFile('logo.png')} style={{ position: 'absolute', left: -125, top: 340, width: 1200, opacity: p, mixBlendMode: 'lighten', maskImage: 'radial-gradient(ellipse 43% 40% at 56% 50%, #000 78%, transparent 100%)' }} />
    <div style={{ position: 'absolute', left: 90, right: 90, top: 930, height: 190, borderRadius: 28, background: C.hot, display: 'flex', alignItems: 'center', justifyContent: 'center', ...BC, fontSize: 106, color: C.bg, opacity: p }}>PLAY THE FREE DEMO</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1160, textAlign: 'center', ...BA, fontSize: 54, color: C.fg, opacity: q }}>Link in bio</div>
    <div style={{ position: 'absolute', left: 90, right: 90, top: 1265, textAlign: 'center', ...BA, fontSize: 36, lineHeight: 1.3, color: C.mut, opacity: q }}>Plays best on PC.</div>
  </AbsoluteFill>
}

export const Reel = () => { const fr = useCurrentFrame()
  return <AbsoluteFill style={{ background: C.bg }}>
    <Fonts /><style>{`@font-face{font-family:'Barlow Condensed';src:url(${staticFile('fonts/barlow-condensed-latin-700-normal.woff2')});font-weight:700}`}</style>
    <Audio src={staticFile('vo.wav')} />
    {fr < SNAP ? <Table /> : fr < NUM ? <Race /> : <Seasons />}
    <End /><PcNotice /><Captions endKey="end" />
  </AbsoluteFill> }

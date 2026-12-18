// Shared reel building blocks in the game's look (tokens from the game's src/index.css, Barlow fonts).
import React from 'react'
import { AbsoluteFill, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import vo from './vo.json'

export const C = { bg: '#0E1013', card: '#171A1F', line: '#262B33', fg: '#E8ECF1', mut: '#9AA6B4', hot: '#FF6A1A', warn: '#FFC95C', good: '#5BD18B', bad: '#FF9AA0' }
export const FPS = 30
export const f = (s: number) => Math.round(s * FPS)

// latin + latin-ext: names like Růžička need the second file.
const EXT = 'U+0100-024F,U+1E00-1EFF'
const face = (family: string, file: string, weight: number, range = '') =>
  `@font-face{font-family:${family};src:url(${staticFile(`fonts/${file}.woff2`)});font-weight:${weight}${range && `;unicode-range:${range}`}}`
export const Fonts = () => <style>{[
  face('BC', 'barlow-condensed-latin-800-normal', 800), face('BC', 'barlow-condensed-latin-ext-800-normal', 800, EXT),
  face('BC', 'barlow-condensed-latin-700-normal', 700), face('BC', 'barlow-condensed-latin-ext-700-normal', 700, EXT),
  face('Barlow', 'barlow-latin-600-normal', 600), face('Barlow', 'barlow-latin-ext-600-normal', 600, EXT),
  face('Barlow', 'barlow-latin-500-normal', 500), face('Barlow', 'barlow-latin-ext-500-normal', 500, EXT),
].join('\n')}</style>

type Line = { key: string; start: number; dur: number; text: string; words?: { w: string; s: number; e: number }[] }
export const LINES = Object.fromEntries((vo.lines as Line[]).map((l) => [l.key, l])) as Record<string, Line>

/** A scene from one voice-over line's start to the next given line's start (or the end). */
export const Scene: React.FC<{ k: string; until?: string; children: React.ReactNode }> = ({ k, until, children }) => {
  const from = k === vo.lines[0].key ? 0 : f(LINES[k].start)
  const to = until ? f(LINES[until].start) : f(vo.total)
  return <Sequence from={from} durationInFrames={to - from}>{children}</Sequence>
}

export const useIn = (delay = 0) => { const fr = useCurrentFrame(); const { fps } = useVideoConfig(); return spring({ frame: fr - delay, fps, config: { damping: 200 } }) }

/** The on-screen text hook of a beat: at most ~6 words, inside the Reels safe zone (y 250-1536, right 140 px clear). */
export const Head: React.FC<{ text: string; color?: string; sub?: string }> = ({ text, color = C.fg, sub }) => {
  const p = useIn()
  return <div style={{ position: 'absolute', top: 280, left: 70, right: 160, opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
    {sub && <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 40, color: C.mut, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 10 }}>{sub}</div>}
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 118, lineHeight: 0.92, color, textTransform: 'uppercase', borderLeft: `14px solid ${C.hot}`, paddingLeft: 28 }}>{text}</div>
  </div>
}

/** A standings-style row: position, team colour bar, name, sub line, number and a +/- diff. */
export const Row: React.FC<{ pos: number; name: string; sub: string; colors: { primary: string; secondary: string }; value: number; diff?: number; y: number }> = ({ pos, name, sub, colors, value, diff, y }) =>
  <div style={{ position: 'absolute', left: 70, right: 160, top: y, height: 150, background: C.card, border: `2px solid ${pos === 1 ? C.hot : C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', gap: 28, padding: '0 34px' }}>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 70, color: pos === 1 ? C.hot : C.mut, width: 60 }}>{pos}</div>
    <div style={{ width: 22, height: 96, borderRadius: 8, background: `linear-gradient(${colors.primary} 50%, ${colors.secondary} 50%)`, border: `2px solid ${C.line}` }} />
    <div style={{ flex: 1 }}>
      <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 50, color: C.fg }}>{name}</div>
      <div style={{ fontFamily: 'Barlow', fontWeight: 500, fontSize: 32, color: C.mut }}>{sub}</div>
    </div>
    <div style={{ textAlign: 'right' }}>
      <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 76, color: C.fg }}>{Math.round(value)}</div>
      {diff !== undefined && <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 32, color: diff >= 0 ? C.good : C.bad }}>{diff >= 0 ? '+' : '−'}{Math.abs(Math.round(diff))}</div>}
    </div>
  </div>

/** A line of values (one per round) drawn up to `upTo` (fractional index) from `from`, with a dashed zero line. */
export const LineChart: React.FC<{ values: number[]; from: number; upTo: number; min: number; max: number; top?: number; zeroLabel?: string; color?: (last: number) => string }> =
  ({ values, from, upTo, min, max, top = 760, zeroLabel, color = (last) => (last >= 0 ? C.hot : C.bad) }) => {
    const W = 850, H = 520
    const X = (i: number) => ((i - from) / (values.length - 1 - from)) * W
    const Y = (v: number) => H - ((v - min) / (max - min)) * H
    const i0 = Math.floor(upTo), fr = upTo - i0
    const pts = values.slice(from, i0 + 1).map((v, j) => `${X(from + j)},${Y(v)}`)
    if (i0 < values.length - 1 && fr > 0) pts.push(`${X(i0 + fr)},${Y(values[i0] + (values[i0 + 1] - values[i0]) * fr)}`)
    return <svg style={{ position: 'absolute', left: 70, top }} width={W + 60} height={H + 90}>
      <line x1={0} x2={W} y1={Y(0)} y2={Y(0)} stroke={C.mut} strokeWidth={3} strokeDasharray="10 10" />
      {zeroLabel && <text x={0} y={Y(0) - 14} fill={C.mut} fontFamily="Barlow" fontWeight={600} fontSize={30}>{zeroLabel}</text>}
      <polyline points={pts.join(' ')} fill="none" stroke={color(values[Math.min(i0, values.length - 1)])} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
      {[from, values.length - 1].map((i) => <text key={i} x={X(i)} y={H + 60} fill={C.mut} fontFamily="Barlow" fontWeight={600} fontSize={30} textAnchor={i === from ? 'start' : 'end'}>Round {i + 1}</text>)}
    </svg>
  }

/** Eases a number 0..1 (or from..to) over `dur` frames and hands it to the children. */
export const Tween: React.FC<{ from?: number; to?: number; dur: number; children: (t: number) => React.ReactNode }> = ({ from = 0, to = 1, dur, children }) => {
  const fr = useCurrentFrame()
  return <>{children(interpolate(fr, [0, dur], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) }))}</>
}

export const Count: React.FC<{ to: number; dur: number }> = ({ to, dur }) => {
  const fr = useCurrentFrame()
  return <>{Math.round(interpolate(fr, [0, dur], [0, to], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }))}</>
}

/** Burned-in captions, two words at a time, timed by characters within each voice-over line; off during the end card. */
export const Captions: React.FC<{ endKey: string }> = ({ endKey }) => {
  const t = useCurrentFrame() / FPS
  if (t > LINES[endKey].start) return null
  const chunks = (vo.lines as Line[]).flatMap((l) => {
    if (l.words) return l.words.flatMap((w, i) => i % 2 ? [] : [{ c: l.words!.slice(i, i + 2).map((x) => x.w).join(' '), s: w.s, e: (l.words![i + 2]?.s ?? l.words![Math.min(i + 1, l.words!.length - 1)].e + 0.1) }])
    const w = l.text.split(' '), cs: string[] = []
    for (let i = 0; i < w.length; i += 2) cs.push(w.slice(i, i + 2).join(' '))
    const tot = cs.reduce((n, c) => n + c.length, 0); let s = l.start
    return cs.map((c) => { const d = (l.dur * c.length) / tot; const o = { c, s, e: s + d }; s += d; return o })
  })
  const cur = chunks.find((c) => t >= c.s && t < c.e)
  if (!cur) return null
  const p = Math.min(1, (t - cur.s) / 0.12)
  return <div style={{ position: 'absolute', top: 1390, left: 0, right: 140, textAlign: 'center' }}>
    <span style={{ display: 'inline-block', transform: `scale(${0.75 + 0.25 * p})`, fontFamily: 'BC', fontWeight: 800, fontSize: 104, color: '#fff', textTransform: 'uppercase', WebkitTextStroke: '3px #000', paintOrder: 'stroke fill', textShadow: '0 6px 18px rgba(0,0,0,.8)' }}>{cur.c}</span>
  </div>
}

/** Quiet "plays best on PC" line at the top, on screen for the whole reel (Kai, 2026-12-18: many people open the
 *  browser demo on a phone and few download it; keep it subtle). Every reel renders it once, at the root. */
export const PcNotice = () =>
  <div style={{ position: 'absolute', top: 206, left: 70, fontFamily: 'Barlow', fontWeight: 500, fontSize: 30, color: C.mut, opacity: 0.75 }}>Motocross Manager · plays best on PC</div>

/** The closing card; fades in after `delay` frames of the scene. */
export const EndCard: React.FC<{ line: string; delay?: number }> = ({ line, delay = 0 }) => {
  const p = useIn(delay)
  return <AbsoluteFill style={{ background: C.bg, opacity: p, alignItems: 'center', justifyContent: 'center', gap: 36 }}>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 170, lineHeight: 0.9, color: C.hot, textAlign: 'center' }}>MOTOCROSS<br />MANAGER</div>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 50, color: C.fg, textAlign: 'center', maxWidth: 860 }}>{line}</div>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 44, color: C.mut }}>Free demo · link in bio</div>
  </AbsoluteFill>
}

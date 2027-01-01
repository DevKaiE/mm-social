import React from 'react'
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, LINES, PcNotice, Row, Scene, f } from '../components'
import d from '../data/torn.json'

const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const
const W = 850
const ease = (fr: number, a: number, b: number, x = 0, y = 1) => interpolate(fr, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })
// Reel: every 450 contract torn up (Fantasy start, world 2027 pack, AMA rules, seeds 1-200); "before" = the same seeds with the pack's own contracts.
const HON = '#e60012', SUZ = '#f4d000', KTM = '#ff6600', YAM = '#2456d6'
const TEAM: Record<string, string> = { 'PMG Suzuki': SUZ, 'Honda HRC': HON, 'KTM Racing': KTM, 'Yamaha Star Racing': YAM }

/** A contract sheet that tears in two when `p` goes 0 to 1. */
const Sheet: React.FC<{ name: string; team: string; col: string; p: number; w: number; h: number; big: number }> = ({ name, team, col, p, w, h, big }) => {
  const edge = Array.from({ length: 13 }, (_, i) => `${52 + (i % 2 ? 3 : -3)}% ${(i / 12) * 100}%`)
  const half = (left: boolean) => <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', background: C.fg, borderRadius: 18, padding: big * 0.45, color: C.bg, borderTop: `${big * 0.28}px solid ${col}`,
    clipPath: `polygon(${left ? ['0 0', ...edge, '0 100%'].join(',') : ['100% 0', ...edge, '100% 100%'].join(',')})`,
    transform: `translate(${(left ? -1 : 1) * p * w * (big > 80 ? 0.07 : 0.035)}px, ${p * h * 0.06}px) rotate(${(left ? -1 : 1) * p * (big > 80 ? 7 : 4)}deg)`, opacity: 1 - p * 0.3 }}>
    <div style={{ ...BA, fontSize: big * 0.34, color: '#5a6472' }}>Rider contract</div>
    <div style={{ ...BC, fontSize: big, lineHeight: 1, whiteSpace: 'nowrap' }}>{name}</div>
    <div style={{ ...BA, fontSize: big * 0.46, marginTop: big * 0.1 }}>{team}</div>
  </div>
  return <div style={{ position: 'relative', width: w, height: h }}>{half(true)}{half(false)}</div>
}
const Hook = () => {
  const fr = useCurrentFrame()
  return <div style={{ position: 'absolute', left: 90, top: 700 }}><Sheet name="Jett Lawrence" team="Honda HRC" col={HON} p={ease(fr, 20, 38)} w={800} h={400} big={118} /></div>
}
const ALL = [['Hunter Lawrence', 'Honda HRC', HON], ['Haiden Deegan', 'Yamaha', YAM], ['Ken Roczen', 'Suzuki', SUZ], ['Cooper Webb', 'Husqvarna', '#1d3f8f'], ['Chase Sexton', 'Honda', HON], ['Lucas Coenen', 'KTM', KTM], ['Jorge Prado', 'KTM', KTM], ['RJ Hampshire', 'Ducati', '#c8102e']] as const
const Everyone = () => {
  const fr = useCurrentFrame()
  return <>{ALL.map(([n, t, c], i) => <div key={n} style={{ position: 'absolute', left: 70 + (i % 2) * 435, top: 590 + Math.floor(i / 2) * 192 }}><Sheet name={n} team={t} col={c} p={ease(fr, 10 + i * 6, 22 + i * 6)} w={385} h={172} big={54} /></div>)}</>
}
// One square per season, filled in seed order, then sorted by team.
const COUNT = Object.keys(TEAM).map((t) => [t, d.jett.filter((x) => x === t).length] as const)
const sorted = d.jett.map((t, i) => ({ t, i })).sort((a, b) => Object.keys(TEAM).indexOf(a.t) - Object.keys(TEAM).indexOf(b.t) || a.i - b.i)
const slot = new Map(sorted.map((x, k) => [x.i, k]))
const Grid = () => {
  const fr = useCurrentFrame(), D = f(LINES.snap.dur), p = ease(fr, D * 0.3, D * 0.62), at = (k: number) => [(k % 20) * 42.5, Math.floor(k / 20) * 42.5]
  return <>
    {d.jett.map((t, i) => { const [x0, y0] = at(i), [x1, y1] = at(slot.get(i)!)
      return <div key={i} style={{ position: 'absolute', left: 70 + x0 + (x1 - x0) * p, top: 600 + y0 + (y1 - y0) * p, width: 37, height: 37, borderRadius: 7, background: TEAM[t] }} /> })}
    {COUNT.map(([t, n], i) => <div key={t} style={{ position: 'absolute', left: 70 + (i % 2) * 435, top: 1062 + Math.floor(i / 2) * 140, width: 415, height: 124, boxSizing: 'border-box', background: C.card, borderRadius: 20, borderLeft: `18px solid ${TEAM[t]}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px', opacity: ease(fr, D * 0.5 + i * 3, D * 0.5 + i * 3 + 8) }}>
      <div style={{ ...BC, fontSize: 62, color: C.fg }}>{t.replace(/PMG | HRC| Racing| Star/g, '')}</div><div style={{ ...BC, fontSize: 88, color: C.fg }}>{n}</div></div>)}
  </>
}
const Brothers = () => {
  const fr = useCurrentFrame(), D = f(LINES.b1.dur)
  return <>{([['Keeps both', d.both, 0.1, ['Jett', 'Hunter']], ['Keeps one', d.one, 0.4, ['Jett or Hunter']], ['Loses both', d.none, 0.62, []]] as const).map(([l, n, at, who], i) => { const p = ease(fr, D * at, D * at + 12)
    return <div key={l} style={{ position: 'absolute', left: 70, top: 610 + i * 250, width: W, height: 226, opacity: 0.25 + 0.75 * p }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}><div><span style={{ ...BC, fontSize: 80, color: C.fg }}>{l}</span><span style={{ ...BA, fontSize: 36, color: C.mut, marginLeft: 22 }}>{who.join(' and ')}</span></div><div style={{ ...BC, fontSize: 130, lineHeight: 0.95, color: i === 2 ? C.warn : C.fg }}>{Math.round(n * p)}</div></div>
      <div style={{ height: 62, borderRadius: 14, background: C.card, marginTop: 8 }}><div style={{ height: 62, borderRadius: 14, background: i === 2 ? C.warn : HON, width: (n / 120) * W * p }} /></div>
    </div> })}</>
}
const Deegan = () => {
  const fr = useCurrentFrame(), D = f(LINES.b2.dur), p = ease(fr, D * 0.2, D * 0.75), R = 300, L = 2 * Math.PI * R, s = (d.deegan / 200) * p
  return <svg style={{ position: 'absolute', left: 145, top: 620 }} width={700} height={700}>
    <circle cx={350} cy={350} r={R} fill="none" stroke={C.card} strokeWidth={80} /><circle cx={350} cy={350} r={R} fill="none" stroke={YAM} strokeWidth={80} strokeDasharray={`${L * s} ${L}`} transform="rotate(-90 350 350)" />
    <text x={350} y={400} textAnchor="middle" fill={C.fg} fontFamily="BC" fontWeight={800} fontSize={230}>{Math.round(d.deegan * p)}</text>
    <text x={350} y={470} textAnchor="middle" fill={C.mut} fontFamily="Barlow" fontWeight={600} fontSize={40}>of 200 seasons</text>
  </svg>
}
const Title = () => {
  const fr = useCurrentFrame(), D = f(LINES.b3.dur), up = ease(fr, D * 0.15, D * 0.8, 0, 16), i = Math.floor(up), a = d.rounds[i], b = d.rounds[Math.min(16, i + 1)], t = up - i
  const s = a.sexton + (b.sexton - a.sexton) * t, h = a.hunter + (b.hunter - a.hunter) * t, c = { primary: SUZ, secondary: '#1100ff' }
  const y = ease(fr, D * 0.15, D * 0.8) // rows swap only on the lead itself
  const lead = s >= h, X = (k: number) => (k / 16) * 760, Y = (g: number) => 185 - (g / 42) * 165, gap = (k: number) => d.rounds[k].sexton - d.rounds[k].hunter
  return <>
    {[{ n: 'Chase Sexton', v: s, top: lead }, { n: 'Hunter Lawrence', v: h, top: !lead }].map((r) => <Row key={r.n} pos={r.top ? 1 : 2} name={r.n} sub="PMG Suzuki" colors={c} value={r.v} y={r.top ? 610 : 780} />)}
    <svg style={{ position: 'absolute', left: 70, top: 980 }} width={W} height={330}>
      <line x1={0} x2={760} y1={Y(0)} y2={Y(0)} stroke={C.mut} strokeWidth={3} strokeDasharray="10 10" />
      <text x={0} y={255} fill={C.mut} fontFamily="Barlow" fontWeight={600} fontSize={32}>Round 1</text><text x={760} y={255} textAnchor="end" fill={C.mut} fontFamily="Barlow" fontWeight={600} fontSize={32}>Round 17</text>
      <text x={0} y={305} fill={C.fg} fontFamily="Barlow" fontWeight={600} fontSize={36}>{"Sexton's lead over Hunter"}</text>
      <polyline points={[...Array.from({ length: i + 1 }, (_, k) => `${X(k)},${Y(gap(k))}`), `${X(up)},${Y(s - h)}`].join(' ')} fill="none" stroke={C.hot} strokeWidth={9} strokeLinejoin="round" /><circle cx={X(up)} cy={Y(s - h)} r={13} fill={C.hot} />
      {y > 0.05 && <text x={780} y={Y(s - h) + 22} fill={C.hot} fontFamily="BC" fontWeight={800} fontSize={64}>{s - h >= 0 ? '+' : '−'}{Math.abs(Math.round(s - h))}</text>}
    </svg>
  </>
}
const Sum = () => {
  const fr = useCurrentFrame(), D = f(LINES.pay.dur)
  return <div style={{ position: 'absolute', left: 70, top: 580, width: W }}>
    <div style={{ display: 'flex', ...BA, fontSize: 36, color: C.mut, marginBottom: 12 }}><div style={{ width: 400 }}>Titles in 200</div><div style={{ width: 225, textAlign: 'center' }}>Before</div><div style={{ width: 225, textAlign: 'center' }}>After</div></div>
    {(Object.keys(d.before) as (keyof typeof d.before)[]).map((n, i) => <div key={n} style={{ display: 'flex', alignItems: 'center', height: 112, marginBottom: 12, background: C.card, borderRadius: 20, border: `2px solid ${i ? C.card : C.hot}`, boxSizing: 'border-box', opacity: ease(fr, i * 3, i * 3 + 8) }}>
      <div style={{ width: 398, paddingLeft: 32, boxSizing: 'border-box', ...BC, fontSize: 68, color: C.fg }}>{n}</div><div style={{ width: 225, textAlign: 'center', ...BC, fontSize: 76, color: C.mut }}>{d.before[n]}</div><div style={{ width: 225, textAlign: 'center', ...BC, fontSize: 76, color: i ? C.fg : C.hot, opacity: ease(fr, D * 0.35, D * 0.45) }}>{d.after[n]}</div>
    </div>)}
  </div>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Jett, free agent" sub="What if: 450 Supercross 2027" /><Hook /></Scene>
  <Scene k="lean" until="snap"><Head text="Every contract torn up" sub="200 seasons" /><Everyone /></Scene>
  <Scene k="snap" until="b1"><Head text="Where Jett signs" sub="One square, one season" /><Grid /></Scene>
  <Scene k="b1" until="b2"><Head text="Can Honda keep them?" sub="Out of 200 seasons" /><Brothers /></Scene>
  <Scene k="b2" until="b3"><Head text="Deegan stays blue" sub="Back at Yamaha" /><Deegan /></Scene>
  <Scene k="b3" until="pay"><Head text="Sexton by three" color={C.hot} sub="One of the 200" /><Title /></Scene>
  <Scene k="pay" until="end"><Head text="Same champion" sub="Most titles" /><Sum /></Scene>
  <Scene k="end"><EndCard line="Plays best on PC." /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>

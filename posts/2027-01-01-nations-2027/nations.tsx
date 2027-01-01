import React from 'react'
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, LINES, PcNotice, Scene, f } from '../components'
import d from '../data/nations.json'

const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const
const W = 850
const ease = (fr: number, a: number, b: number, x = 0, y = 1) => interpolate(fr, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })
// Reel: the 2027 Motocross of Nations after full AMA and MXGP seasons (world 2027 pack, seeds 1-100), held on the game's
// Dutch sand track (Arnhem). The result shown is seed 20, straight from the sim. Country colours are the game's own.
const COL: Record<string, [string, string, string]> = { AUS: ['#15803d', '#f2c200', 'Australia'], USA: ['#1e3a8a', '#dc2626', 'United States'], BEL: ['#f2c200', '#101010', 'Belgium'] }
const ink = (c: string) => (c === 'BEL' ? '#101010' : '#fff')

const Shirt: React.FC<{ c: string; name: string; x: number; y: number; w: number; h: number; at: number }> = ({ c, name, x, y, w, h, at }) => {
  const p = ease(useCurrentFrame(), at, at + 10)
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 24, background: COL[c][0], borderBottom: `14px solid ${COL[c][1]}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', ...BC, fontSize: 88, color: ink(c), opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>{name}</div>
}
const Team = () => <>
  <div style={{ position: 'absolute', left: 70, top: 590, width: W, ...BC, fontSize: 210, lineHeight: 1, color: COL.AUS[1] }}>AUSTRALIA</div>
  <Shirt c="AUS" name="Jett" x={70} y={850} w={412} h={250} at={0} /><Shirt c="AUS" name="Hunter" x={508} y={850} w={412} h={250} at={5} /><Shirt c="AUS" name="Kayden Minear" x={70} y={1124} w={850} h={170} at={12} />
</>
const Races = () => {
  const fr = useCurrentFrame(), n = d.raceWins.jett + d.raceWins.hunter, u = ease(fr, 6, f(LINES.lean.dur * 0.75))
  return <>
    <div style={{ position: 'absolute', left: 70, top: 600, width: W, display: 'flex', flexWrap: 'wrap', gap: 8 }}>{Array.from({ length: d.races }, (_, i) => <div key={i} style={{ width: 20.3, height: 38, borderRadius: 6, background: i < n * u ? COL.AUS[1] : C.line }} />)}</div>
    <div style={{ position: 'absolute', left: 70, top: 1120, ...BC, fontSize: 190, lineHeight: 1, color: COL.AUS[1] }}>{Math.round(n * u)}<span style={{ ...BA, fontSize: 46, color: C.mut, marginLeft: 24 }}>of {d.races} races</span></div>
  </>
}
const Wins = () => {
  const fr = useCurrentFrame(), D = LINES.snap.dur
  return <>{d.wins.map(([c, v], i) => { const a = f(D * d.winsAt[i]), p = ease(fr, a, a + 14), h = 560 * ((v as number) / d.winsMax) * p; return <div key={c as string} style={{ position: 'absolute', left: 70 + i * 290, bottom: 1920 - 1340, width: 270, textAlign: 'center' }}>
    <div style={{ ...BC, fontSize: 130, lineHeight: 1, color: C.fg, opacity: p }}>{Math.round((v as number) * p)}</div>
    <div style={{ height: h, background: COL[c as string][0], borderTop: `14px solid ${COL[c as string][1] === '#101010' ? '#fff' : COL[c as string][1]}`, borderRadius: '16px 16px 0 0', boxSizing: 'border-box' }} />
    <div style={{ ...BC, fontSize: 64, color: C.fg, background: C.card, padding: '8px 0' }}>{c}</div></div> })}</>
}
type Cell = [number, boolean]
const Card: React.FC<{ c: string; cells: Cell[]; total: number; y: number; at: number; pos?: number }> = ({ c, cells, total, y, at, pos }) => {
  const fr = useCurrentFrame(), p = ease(fr, at, at + 9)
  return <div style={{ position: 'absolute', left: 70, top: y, width: W, height: 236, borderRadius: 26, background: C.card, border: `3px solid ${pos === 1 ? C.hot : C.line}`, boxSizing: 'border-box', opacity: p, transform: `translateX(${(1 - p) * 80}px)`, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 20, height: '100%', background: `linear-gradient(${COL[c][0]} 60%, ${COL[c][1]} 60%)` }} />
    <div style={{ position: 'absolute', left: 48, top: 14, ...BC, fontSize: 78, color: C.fg }}>{pos ? `${pos}  ` : ''}{COL[c][2]}</div>
    <div style={{ position: 'absolute', right: 30, top: 24, ...BC, fontSize: 190, lineHeight: 1, color: pos === 1 ? C.hot : C.fg }}>{total}</div>
    <div style={{ position: 'absolute', left: 48, bottom: 20, display: 'flex', gap: 10 }}>{cells.map(([v, ok], i) => { const q = ease(fr, at + 6 + i * 3, at + 11 + i * 3); return <div key={i} style={{ width: 82, height: 92, borderRadius: 14, background: !ok ? 'transparent' : v === 1 ? C.hot : C.line, border: `2px solid ${v === 1 && ok ? C.hot : C.line}`, boxSizing: 'border-box', ...BC, fontSize: 66, lineHeight: '86px', textAlign: 'center', color: !ok ? C.mut : v === 1 ? C.bg : C.fg, opacity: q * (ok ? 1 : 0.55), textDecoration: ok ? 'none' : 'line-through' }}>{v}</div> })}</div>
  </div>
}
const Rule = () => {
  const fr = useCurrentFrame(), D = LINES.b1.dur
  return <><div style={{ position: 'absolute', left: 70, top: 640, width: W, display: 'flex', gap: 24 }}>{['3 riders', '3 races'].map((t, i) => <div key={t} style={{ flex: 1, height: 220, borderRadius: 26, background: C.card, border: `3px solid ${C.line}`, ...BC, fontSize: 110, lineHeight: '214px', textAlign: 'center', color: C.fg, opacity: ease(fr, i * 5, i * 5 + 8) }}>{t}</div>)}</div>
    <div style={{ position: 'absolute', left: 70, top: 920, display: 'flex', gap: 14 }}>{Array.from({ length: 6 }, (_, i) => { const a = f(D * 0.3) + i * 3, p = ease(fr, a, a + 6), x = i === 5 ? ease(fr, f(D * 0.55), f(D * 0.55) + 8) : 0; return <div key={i} style={{ width: 130, height: 170, borderRadius: 20, background: x > 0.5 ? 'transparent' : C.hot, border: `4px solid ${x > 0.5 ? C.bad : C.hot}`, boxSizing: 'border-box', opacity: p, ...BC, fontSize: 130, lineHeight: '156px', textAlign: 'center', color: C.bad }}>{x > 0.5 ? '×' : ''}</div> })}</div>
    <div style={{ position: 'absolute', left: 70, top: 1130, ...BA, fontSize: 46, color: C.mut, opacity: ease(fr, f(D * 0.6), f(D * 0.6) + 8) }}>Best five places count. Lowest total wins.</div></>
}
const cells = (c: 'AUS' | 'USA' | 'BEL') => d.seed20[c].cells as Cell[]
const Seed: React.FC<{ all?: boolean }> = ({ all }) => <>
  {all && <Card c="BEL" cells={cells('BEL')} total={18} y={600} at={f(LINES.b3.dur * 0.45)} pos={1} />}
  {all && <Card c="USA" cells={cells('USA')} total={19} y={852} at={f(LINES.b3.dur * 0.05)} pos={2} />}
  <Card c="AUS" cells={cells('AUS')} total={20} y={1104} at={all ? -40 : 4} pos={all ? 3 : undefined} />
  {!all && <><Shirt c="AUS" name="Hunter wins race 2" x={70} y={620} w={850} h={190} at={f(LINES.b2.dur * 0.1)} /><Shirt c="AUS" name="Jett wins race 3" x={70} y={840} w={850} h={190} at={f(LINES.b2.dur * 0.38)} /></>}
</>
const Pick = () => <><Shirt c="AUS" name="Australia" x={70} y={640} w={850} h={200} at={0} /><Shirt c="USA" name="United States" x={70} y={864} w={850} h={200} at={4} /><Shirt c="BEL" name="Belgium" x={70} y={1088} w={850} h={200} at={8} /></>

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Beat Belgium?" sub="Motocross of Nations 2027" /><Team /></Scene>
  <Scene k="lean" until="snap"><Head text="Jett and Hunter" sub="Races they win" /><Races /></Scene>
  <Scene k="snap" until="b1"><Head text="Who wins it" sub="Nations wins, run 100 times" /><Wins /></Scene>
  <Scene k="b1" until="b2"><Head text="Best five count" sub="How the Nations works" /><Rule /></Scene>
  <Scene k="b2" until="b3"><Head text="Two race wins" sub="Australia, one of the 100" /><Seed /></Scene>
  <Scene k="b3" until="pay"><Head text="They’re third" color={C.bad} sub="18, 19, 20" /><Seed all /></Scene>
  <Scene k="pay" until="end"><Head text="Who’s your pick?" sub="Assen, October 2027" /><Pick /></Scene>
  <Scene k="end"><EndCard line="Plays best on PC." /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>

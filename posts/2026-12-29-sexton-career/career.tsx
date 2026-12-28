// Reel: should Chase Sexton leave Quad Lock Honda? (world 2027 pack, AMA rules, 100 whole careers from 2027 to retirement,
// seeds 1-100; the best one = seed 21). data/career.json comes straight from the simulated careers.
import React from 'react'
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, PcNotice, Scene, f, useIn } from '../components'
import d from '../data/career.json'

const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const
const HONDA = '#fe0000'
const W = 850
const won = (c: (typeof d.careers)[number]) => c.ys.some((y) => y.t)
const stayed = d.careers.filter((c) => !c.left), gone = d.careers.filter((c) => c.left)

/** The question as two doors. The counts under them come in when `counts` is set. */
const Doors: React.FC<{ counts?: boolean }> = ({ counts }) => {
  const a = useIn(2), b = useIn(10)
  return <>{([['Stay', 'Quad Lock Honda', stayed, a, HONDA], ['Go', 'Any other team', gone, b, C.hot]] as const).map(([h, s, cs, p, c], i) =>
    <div key={h} style={{ position: 'absolute', left: 74 + i * 435, top: 680, width: 415, height: 600, opacity: p, transform: `translateY(${(1 - p) * 60}px)`, background: C.card, border: `2px solid ${C.line}`, borderRadius: 28, overflow: 'hidden' }}>
      <div style={{ height: 26, background: c }} />
      <div style={{ padding: '36px 38px' }}>
        <div style={{ ...BC, fontSize: 170, lineHeight: 0.9, color: C.fg, textTransform: 'uppercase' }}>{h}</div>
        <div style={{ ...BA, fontSize: 38, color: C.mut, marginTop: 14 }}>{s}</div>
        {!counts && <div style={{ ...BC, fontSize: 260, lineHeight: 0.85, color: c, marginTop: 50 }}>?</div>}
        {counts && <div style={{ marginTop: 40 }}><div style={{ ...BC, fontSize: 170, lineHeight: 0.85, color: cs.some(won) ? C.hot : C.fg }}>{cs.filter(won).length}</div>
          <div style={{ ...BA, fontSize: 36, lineHeight: 1.2, color: C.fg, marginTop: 14 }}>with a new title<br /><span style={{ color: C.mut }}>of {cs.length} careers</span></div></div>}
      </div>
    </div>)}</>
}

/** Every career as a strip of seasons, 2027 at the bottom: red on Quad Lock Honda, grey elsewhere, bright for a title year. */
const Careers: React.FC = () => {
  const fr = useCurrentFrame()
  return <div style={{ position: 'absolute', left: 74, top: 580, width: W }}>
    {[0, 50].map((from) => <div key={from} style={{ display: 'flex', alignItems: 'flex-end', gap: 5, height: 320, marginBottom: 24 }}>
      {d.careers.slice(from, from + 50).map((c, i) => <div key={c.seed} style={{ width: 12, display: 'flex', flexDirection: 'column-reverse', gap: 4 }}>
        {c.ys.map((y, k) => <div key={k} style={{ height: 20, borderRadius: 4, opacity: fr > k * 3 + i * 0.3 ? 1 : 0, background: y.t && fr > f(1.4) ? '#fff' : y.q ? HONDA : '#56606d', boxShadow: y.t && fr > f(1.4) ? '0 0 22px 6px #fff' : 'none' }} />)}
      </div>)}
    </div>)}
    <div style={{ display: 'flex', gap: 34, ...BA, fontSize: 32, color: C.mut }}>
      {[[HONDA, 'Quad Lock Honda'], ['#56606d', 'Another team'], ['#fff', 'Title year']].map(([c, l]) => <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 12 }}><i style={{ width: 24, height: 24, borderRadius: 5, background: c }} />{l}</span>)}
    </div>
  </div>
}

const NAMES: Record<string, string> = { 'Red Bull Ducati Racing': 'Red Bull Ducati' , 'PMG Suzuki': 'PMG Suzuki', Kawasaki: 'Factory Kawasaki' }
const Four: React.FC = () => {
  const fr = useCurrentFrame()
  return <>{d.champs.map((c, i) => {
    const t = interpolate(fr, [4 + i * 9, 16 + i * 9], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    return <div key={c.seed} style={{ position: 'absolute', left: 74, width: W, top: 650 + i * 168, height: 148, opacity: t, transform: `translateX(${(1 - t) * 60}px)`, background: C.card, border: `2px solid ${C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', gap: 28, padding: '0 34px', boxSizing: 'border-box' }}>
      <div style={{ width: 22, height: 96, borderRadius: 8, background: `linear-gradient(${c.colors[0]} 50%, ${c.colors[1]} 50%)`, border: `2px solid ${C.line}` }} />
      <div style={{ flex: 1, ...BA, fontSize: 50, color: C.fg }}>{NAMES[c.team]}</div>
      <div style={{ textAlign: 'right', ...BA, fontSize: 36, lineHeight: 1.3, color: C.hot }}>{c.titles.map(([y, s]) => <div key={y}>{y} {s === 'SX' ? 'Supercross' : 'Outdoors'}</div>)}</div>
    </div>
  })}</>
}

/** The best career, one row a year up to `to`; rows after `from` come in one by one. */
const Best: React.FC<{ from: number; to: number; step?: number; focus?: string; note?: string }> = ({ from, to, step = 10, focus, note }) => {
  const fr = useCurrentFrame()
  const cell = (y: number, k: 'SX' | 'MX', p: number) => {
    const hit = focus === `${y}${k}`
    return <div style={{ width: 128, height: 72, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', ...BC, fontSize: 54, color: p === 1 ? C.bg : hit ? C.bad : C.fg, background: p === 1 ? C.hot : 'transparent', border: `3px solid ${p === 1 ? C.hot : hit ? C.bad : C.line}`, boxSizing: 'border-box' }}>{p}</div>
  }
  return <div style={{ position: 'absolute', left: 74, top: 610, width: W }}>
    <div style={{ display: 'flex', gap: 18, ...BA, fontSize: 30, color: C.mut, paddingRight: 20, marginBottom: 8 }}><span style={{ flex: 1 }}>Championship finish</span><span style={{ width: 128, textAlign: 'center' }}>SX</span><span style={{ width: 128, textAlign: 'center' }}>MX</span></div>
    {d.best.slice(0, to).map((s, i) => {
      const t = i < from ? 1 : interpolate(fr, [2 + (i - from) * step, 12 + (i - from) * step], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      return <div key={s.year} style={{ height: 90, marginBottom: 8, opacity: t, transform: `translateY(${(1 - t) * 24}px)`, background: C.card, borderRadius: 18, display: 'flex', alignItems: 'center', gap: 18, padding: '0 20px 0 0', overflow: 'hidden' }}>
        <div style={{ width: 16, height: '100%', background: `linear-gradient(${s.colors[0]} 50%, ${s.colors[1]} 50%)` }} />
        <div style={{ ...BC, fontSize: 56, color: C.fg, width: 112 }}>{s.year}</div>
        <div style={{ flex: 1, ...BA, fontSize: 36, color: C.fg, whiteSpace: 'nowrap' }}>{s.team}</div>
        {cell(s.year, 'SX', s.sx)}{cell(s.year, 'MX', s.mx)}
      </div>
    })}
    {note && <div style={{ ...BA, fontSize: 38, color: C.bad, marginTop: 14, textAlign: 'right' }}>{note}</div>}
  </div>
}

const [jett, chase] = d.race2031 as [string, number, string][]
export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Should Chase leave Honda?" sub="100 simulated careers" /><Doors /></Scene>
  <Scene k="lean" until="snap"><Head text="96 with no new title" sub="One strip = one career" /><Careers /></Scene>
  <Scene k="snap" until="b1"><Head text="The four that do" color={C.hot} sub="Team he won it with" /><Four /></Scene>
  <Scene k="b1" until="b2"><Head text="Ducati calls" sub="His best career" /><Best from={0} to={2} /></Scene>
  <Scene k="b2" until="b3"><Head text="Outdoor champion" color={C.hot} sub="2029" /><Best from={2} to={3} /></Scene>
  <Scene k="b3" until="b4"><Head text="Beaten by five points" color={C.bad} sub="2031" /><Best from={3} to={5} focus="2031MX" note={`Jett ${jett[1]}, Chase ${chase[1]}`} /></Scene>
  <Scene k="b4" until="pay"><Head text="Supercross champion" color={C.hot} sub="2032 · age 32" /><Best from={5} to={6} /></Scene>
  <Scene k="pay" until="end"><Head text="Stay or go?" /><Doors counts /></Scene>
  <Scene k="end"><EndCard line="Plays best on PC." /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>

// Reel: RJ Hampshire wins the 450 Pro Motocross title from 31 points down (world 2027 pack, AMA rules, seed 301).
// data/rj.json comes straight from the simulated season: points after each round and the finish in every moto.
import React from 'react'
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, Count, EndCard, Fonts, Head, PcNotice, Row, Scene, Tween, f, useIn } from '../components'
import d from '../data/rj.json'

type Name = keyof typeof d.riders
const RJ: Name = 'RJ Hampshire', HUNTER: Name = 'Hunter Lawrence', JETT: Name = 'Jett Lawrence', DEEGAN: Name = 'Haiden Deegan'
const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const

/** 140 seasons as dots; the one RJ wins lights up. */
const Dots: React.FC = () => {
  const fr = useCurrentFrame()
  const lit = fr > 24
  return <div style={{ position: 'absolute', top: 690, left: 74, width: 850, display: 'flex', flexWrap: 'wrap', gap: 17 }}>
    {Array.from({ length: 140 }, (_, i) => {
      const win = i === 87
      return <div key={i} style={{ width: 44, height: 44, borderRadius: 22, background: win && lit ? C.hot : C.line, border: `3px solid ${win && lit ? C.hot : "#3a424e"}`,
        transform: `scale(${win && lit ? 1 + 0.55 * Math.min(1, (fr - 24) / 8) : 1})`, boxShadow: win && lit ? `0 0 40px ${C.hot}` : 'none' }} />
    })}
  </div>
}

const Big: React.FC<{ children: React.ReactNode; label: string; color?: string }> = ({ children, label, color = C.hot }) => <div style={{ position: 'absolute', top: 740, left: 80 }}>
  <div style={{ ...BC, fontSize: 380, lineHeight: 0.85, color }}>{children}</div>
  <div style={{ ...BA, fontSize: 54, color: C.fg, marginTop: 34 }}>{label}</div>
</div>

/** RJ and Hunter on one points bar each: the gap is what you see. */
const Duel: React.FC<{ rj: number; hunter: number }> = ({ rj, hunter }) => {
  const max = 310
  return <div style={{ position: 'absolute', top: 700, left: 74, right: 160 }}>
    {([[HUNTER, hunter], [RJ, rj]] as const).map(([n, v]) => <div key={n} style={{ marginBottom: 46 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', ...BA, fontSize: 50, color: C.fg }}><div>{n}</div><div style={{ ...BC, fontSize: 88, color: n === RJ ? C.hot : C.fg }}>{Math.round(v)}</div></div>
      <div style={{ height: 54, borderRadius: 14, background: C.card, border: `2px solid ${C.line}`, overflow: 'hidden' }}><div style={{ height: '100%', width: `${(v / max) * 100}%`, background: n === RJ ? C.hot : C.mut }} /></div>
    </div>)}
  </div>
}

/** Washougal moto 1, one card per rider. */
const Moto: React.FC = () => {
  const rows = [{ n: HUNTER, out: true }, { n: DEEGAN, out: true }, { n: RJ, out: false }]
  return <>{rows.map((r, i) => <MotoRow key={r.n} {...r} y={700 + i * 200} delay={f([1.5, 1.9, 3.5][i])} />)}</>
}
const MotoRow: React.FC<{ n: Name; out: boolean; y: number; delay: number }> = ({ n, out, y, delay }) => {
  const p = useIn(delay), c = d.riders[n].colors
  return <div style={{ position: 'absolute', left: 70, right: 160, top: y, height: 170, background: C.card, border: `3px solid ${p > 0.5 ? (out ? C.bad : C.hot) : C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', gap: 28, padding: '0 34px' }}>
    <div style={{ width: 22, height: 100, borderRadius: 8, background: `linear-gradient(${c.primary} 50%, ${c.secondary} 50%)`, border: `2px solid ${C.line}` }} />
    <div style={{ flex: 1, ...BA, fontSize: 52, color: C.fg }}>{n}<div style={{ fontWeight: 500, fontSize: 32, color: C.mut }}>{d.riders[n].team}</div></div>
    <div style={{ ...BC, fontSize: out ? 74 : 104, color: out ? C.bad : C.hot, opacity: p, transform: `scale(${1.4 - 0.4 * p})` }}>{out ? 'CRASH' : '2nd'}</div>
  </div>
}

/** Every moto of the summer: a finish per tile, red where the rider scored nothing. */
const Grid: React.FC = () => {
  const fr = useCurrentFrame()
  return <div style={{ position: 'absolute', top: 680, left: 74, width: 850 }}>
    {[RJ, HUNTER].map((n) => <div key={n} style={{ marginBottom: 40 }}>
      <div style={{ ...BA, fontSize: 46, color: n === RJ ? C.hot : C.fg, marginBottom: 14 }}>{n}</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(11, 1fr)', gap: 8 }}>
        {(d.motos[n] as (number | null)[]).map((p, i) => {
          const zero = p === null || p > 20, on = fr > i * 3, win = p === 1
          return <div key={i} style={{ height: 92, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', ...BC, fontSize: 52, opacity: on ? 1 : 0.15,
            background: zero ? 'rgba(255,154,160,.16)' : win ? C.hot : C.card, border: `2px solid ${zero ? C.bad : win ? C.hot : C.line}`, color: zero ? C.bad : win ? C.bg : C.fg }}>{zero ? '0' : p}</div>
        })}
      </div>
    </div>)}
    <div style={{ ...BA, fontWeight: 500, fontSize: 32, color: C.mut }}>Finish per moto · 0 = no points</div>
  </div>
}

const Final: React.FC = () => <>{([RJ, HUNTER, JETT] as Name[]).map((n, i) => { const r = d.riders[n], v = d.pts[n][10]; return <Row key={n} pos={i + 1} name={n} sub={r.team} colors={r.colors} value={v} diff={i ? v - d.pts[RJ][10] : undefined} y={720 + i * 175} /> })}</>

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="RJ beats both Lawrences" sub="450 Pro Motocross · 140 seasons" /><Dots /></Scene>
  <Scene k="lean" until="snap"><Head text="Hurt twice" sub="450 Supercross" /><Big label="in the Supercross standings" color={C.fg}><Count to={15} dur={20} />th</Big></Scene>
  <Scene k="snap" until="b1"><Head text="31 points down" color={C.bad} sub="Outdoors · 4 rounds left" /><Tween dur={f(1)}>{(t) => <Duel hunter={d.pts[HUNTER][6] * t} rj={d.pts[RJ][6] * t} />}</Tween></Scene>
  <Scene k="b1" until="b2"><Head text="Wet Washougal" sub="Round 8 · moto 1" /><Moto /></Scene>
  <Scene k="b2" until="b3"><Head text="9 points up" color={C.hot} sub="After Washougal" /><Tween dur={f(0.9)}>{(t) => <Duel hunter={d.pts[HUNTER][7]} rj={d.pts[RJ][6] + (d.pts[RJ][7] - d.pts[RJ][6]) * t} />}</Tween></Scene>
  <Scene k="b3" until="pay"><Head text="Scored every time" sub="All 22 motos" /><Grid /></Scene>
  <Scene k="pay" until="end"><Head text="Champion by 17" color={C.hot} sub="450 Pro Motocross · final" /><Final /></Scene>
  <Scene k="end"><EndCard line="Plays best on PC." /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>

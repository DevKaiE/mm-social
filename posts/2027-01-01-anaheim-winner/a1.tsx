import React from 'react'
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, LINES, PcNotice, Scene, f } from '../components'
import d from '../data/a1.json'

// Reel: does the Anaheim 1 winner take the 450 Supercross title (world 2027 pack, AMA rules, seeds 1-200; the story season is seed 193).
const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const
const W = 850
const ease = (fr: number, a: number, b: number, x = 0, y = 1) => interpolate(fr, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })
const sum = (a: number[]) => a.reduce((n, x) => n + x, 0)

// An event ticket for the opener, then a stamp asking the question.
const Ticket = () => {
  const fr = useCurrentFrame(), D = f(LINES.hook.dur), inn = ease(fr, 0, 9, 0.75, 1), s = ease(fr, D * 0.34, D * 0.34 + 7)
  return <div style={{ position: 'absolute', left: 70, top: 640, width: W, height: 560, transform: `scale(${inn}) rotate(-2deg)`, background: C.fg, borderRadius: 30, display: 'flex', overflow: 'hidden', color: C.bg }}>
    <div style={{ flex: 1, padding: '40px 44px' }}>
      <div style={{ ...BA, fontSize: 36 }}>450 Supercross · Round 1</div>
      <div style={{ ...BC, fontSize: 156, lineHeight: 0.95, marginTop: 10, whiteSpace: "nowrap" }}>ANAHEIM 1</div>
      <div style={{ ...BA, fontSize: 36, marginTop: 6 }}>9 January 2027</div>
      <div style={{ ...BA, fontSize: 34, marginTop: 52 }}>Winner</div>
      <div style={{ ...BC, fontSize: 92, lineHeight: 1 }}>JETT LAWRENCE</div>
    </div>
    <div style={{ width: 150, borderLeft: `6px dashed ${C.bg}`, background: C.hot, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ ...BC, fontSize: 96, transform: 'rotate(-90deg)', whiteSpace: 'nowrap', opacity: s, scale: String(2 - s) }}>CHAMPION?</div>
    </div>
  </div>
}
// One square per season in which this rider won the opener; lit when he also won the title.
const Grid: React.FC<{ v: number[]; cols: number; size: number; k: string; hit: string; miss: string; color: string }> = ({ v, cols, size, k, hit, miss, color }) => {
  const fr = useCurrentFrame(), D = f(LINES[k].dur), n = sum(v), fill = ease(fr, 2, D * 0.4, 0, v.length), lit = ease(fr, D * 0.48, D * 0.88, 0, n), gap = 10
  return <>
    <div style={{ position: 'absolute', left: 70, top: 600, width: W, display: 'flex', flexWrap: 'wrap', gap }}>
      {v.map((_, i) => <div key={i} style={{ width: size, height: size, borderRadius: 12, background: i < lit ? color : C.line, opacity: i < fill ? 1 : 0 }} />)}
    </div>
    <div style={{ position: 'absolute', left: 70, top: 600 + Math.ceil(v.length / cols) * (size + gap) + 20, width: W, display: 'flex', alignItems: 'baseline', gap: 24 }}>
      <div style={{ ...BC, fontSize: 130, lineHeight: 1, color }}>{Math.round(lit)}</div><div style={{ ...BA, fontSize: 40, color: C.fg }}>{hit}</div>
      <div style={{ ...BC, fontSize: 130, lineHeight: 1, color: C.mut, marginLeft: 30 }}>{v.length - Math.round(lit)}</div><div style={{ ...BA, fontSize: 40, color: C.mut }}>{miss}</div>
    </div>
  </>
}
// Real results, checked on Wikipedia 2027-01-01.
const REAL = [['2022', 'Roczen', 'Tomac'], ['2023', 'Tomac', 'Sexton'], ['2024', 'Jett', 'Jett'], ['2025', 'Sexton', 'Webb'], ['2026', 'Tomac', 'Roczen']]
const Real = () => {
  const fr = useCurrentFrame(), D = f(LINES.b1.dur), hot = ease(fr, D * 0.72, D * 0.72 + 8)
  return <div style={{ position: 'absolute', left: 70, top: 580, width: W }}>
    <div style={{ display: 'flex', ...BA, fontSize: 36, color: C.mut, marginBottom: 14 }}><div style={{ width: 190 }} /><div style={{ width: 330 }}>Won Anaheim 1</div><div>Champion</div></div>
    {REAL.map(([y, a, b], i) => { const p = ease(fr, i * 5, i * 5 + 9), same = a === b
      return <div key={y} style={{ display: 'flex', alignItems: 'center', height: 128, marginBottom: 14, borderRadius: 22, background: same && hot > 0.5 ? C.hot : C.card, color: same && hot > 0.5 ? C.bg : C.fg, opacity: p * (same ? 1 : 1 - 0.55 * hot), ...BC, fontSize: 78 }}>
        <div style={{ width: 190, paddingLeft: 30, boxSizing: 'border-box', fontSize: 56 }}>{y}</div><div style={{ width: 330 }}>{a}</div><div>{b}</div>
      </div> })}
  </div>
}
const First = () => {
  const fr = useCurrentFrame(), D = f(LINES.b2.dur), down = ease(fr, D * 0.8, D * 0.8 + 8)
  const cell = (k: string, t: string, s: string, at: number, bad = false) => { const p = ease(fr, D * at, D * at + 8)
    return <div key={k} style={{ width: 275, height: 230, borderRadius: 22, background: C.card, border: `3px solid ${bad ? C.bad : C.good}`, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ ...BC, fontSize: bad ? 92 : 120, lineHeight: 1, color: bad ? C.bad : C.good }}>{t}</div><div style={{ ...BA, fontSize: 36, color: C.mut, marginTop: 8 }}>{s}</div></div> }
  const name = (n: string) => <div style={{ width: 260, ...BC, fontSize: 88, color: C.fg }}>{n}</div>
  return <div style={{ position: 'absolute', left: 70, top: 580, width: W }}>
    <div style={{ display: 'flex', ...BA, fontSize: 38, color: C.mut, marginBottom: 16 }}><div style={{ width: 260 }} /><div style={{ width: 295, textAlign: 'center' }}>Anaheim 1</div><div style={{ width: 295, textAlign: 'center' }}>San Diego</div></div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>{name('Jett')}{cell('a', '1st', '25 points', 0.16)}{cell('b', '1st', '25 points', 0.24)}</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>{name('Hunter')}{cell('c', 'HURT', '0 points', 0.44, true)}{cell('d', 'OUT', '0 points', 0.56, true)}</div>
    <div style={{ ...BC, fontSize: 120, color: C.bad, marginTop: 28, opacity: down }}>−{d.rounds[1].jett - d.rounds[1].hunter} points</div>
  </div>
}
const KEYS = [['hunter', 'Hunter', C.hot], ['jett', 'Jett', C.fg], ['roczen', 'Roczen', C.warn]] as const
// Points bars round by round; at the end the gap.
const Bars = () => {
  const fr = useCurrentFrame(), D = f(LINES.b3.dur), t = fr < D * 0.36 ? ease(fr, 0, D * 0.32, 1, 9) : ease(fr, D * 0.42, D * 0.8, 9, 16), i = Math.min(15, Math.floor(t)), q = t - i
  const val = (k: 'hunter' | 'jett' | 'roczen') => d.rounds[i][k] + (d.rounds[i + 1][k] - d.rounds[i][k]) * q
  const rank = (k: string, j: number) => KEYS.filter(([o]) => d.rounds[j][o] > d.rounds[j][k as 'jett']).length
  const gap = ease(fr, D * 0.84, D * 0.84 + 8)
  return <>
    <div style={{ position: 'absolute', left: 70, top: 580, ...BC, fontSize: 84, color: C.mut }}>Round {Math.floor(t + 0.001) + 1}</div>
    {KEYS.map(([k, n, col]) => { const y = rank(k, i) + (rank(k, i + 1) - rank(k, i)) * q, v = val(k)
      return <div key={k} style={{ position: 'absolute', left: 70, top: 710 + y * 170, width: W }}>
        <div style={{ ...BC, fontSize: 56, color: C.fg, lineHeight: 1 }}>{n}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 6 }}><div style={{ height: 76, width: (v / 328) * 680, background: col, borderRadius: 12 }} /><div style={{ ...BC, fontSize: 76, lineHeight: 1, color: C.fg }}>{Math.round(v)}</div></div>
      </div> })}
    <div style={{ position: 'absolute', left: 70, top: 1230, ...BC, fontSize: 110, color: C.good, opacity: gap }}>+{d.rounds[16].hunter - d.rounds[16].jett} over Jett</div>
  </>
}
const Odds = () => {
  const fr = useCurrentFrame(), D = f(LINES.pay.dur)
  return <>{[1, 1, 0].map((w, i) => { const p = ease(fr, D * 0.3 + i * 7, D * 0.3 + i * 7 + 9)
    return <div key={i} style={{ position: 'absolute', left: 70 + i * 290, top: 660, width: 270, height: 420, borderRadius: 26, background: w ? C.hot : C.card, border: `3px solid ${w ? C.hot : C.line}`, color: w ? C.bg : C.mut, opacity: p, transform: `translateY(${(1 - p) * 40}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
      <div style={{ ...BC, fontSize: 200, lineHeight: 0.9 }}>1</div><div style={{ ...BC, fontSize: 52, textAlign: 'center', lineHeight: 1 }}>{w ? 'CHAMPION' : 'BEATEN'}</div></div> })}
    <div style={{ position: 'absolute', left: 70, top: 1120, ...BA, fontSize: 40, color: C.mut }}>Jett after winning Anaheim 1: {sum(d.jett)} titles from {d.jett.length}</div>
  </>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Win Anaheim 1, win the title?" sub="200 seasons" /><Ticket /></Scene>
  <Scene k="lean" until="snap"><Head text="Jett wins Anaheim" sub={`${d.jett.length} of 200 seasons`} /><Grid v={d.jett} cols={14} size={51} k="lean" hit="champion" miss="not" color={C.hot} /></Scene>
  <Scene k="snap" until="b1"><Head text="Anyone else wins" sub={`${d.other.length} of 200 seasons`} /><Grid v={d.other} cols={14} size={51} k="snap" hit="champion" miss="not" color={C.warn} /></Scene>
  <Scene k="b1" until="b2"><Head text="Real life: 1 in 5" sub="450 Supercross" /><Real /></Scene>
  <Scene k="b2" until="b3"><Head text="Jett starts perfect" sub="One simulated season" /><First /></Scene>
  <Scene k="b3" until="pay"><Head text="Hunter's champion" color={C.hot} sub="The same season" /><Bars /></Scene>
  <Scene k="pay" until="end"><Head text="Two in three" sub="Jett's title odds" /><Odds /></Scene>
  <Scene k="end"><EndCard line="Plays best on PC." /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>

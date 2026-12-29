// Reel: Haiden Deegan joins both Lawrences at Honda HRC (world 2027 pack, AMA rules, seeds 1-100, four seasons each).
// data/superteam.json comes straight from those worlds; the story is seed 31.
import React from 'react'
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, Count, EndCard, Fonts, Head, PcNotice, Row, Scene, f, useIn } from '../components'
import d from '../data/superteam.json'

const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const
const W = 850
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) }
const col = ([primary, secondary]: string[]) => ({ primary, secondary })

const Stripe: React.FC<{ colors: string[] }> = ({ colors }) => <div style={{ height: 24, background: `linear-gradient(90deg, ${colors[0]} 65%, ${colors[1]} 65%)` }} />

const Rider: React.FC<{ first: string; last: string; hot?: boolean; style?: React.CSSProperties }> = ({ first, last, hot, style }) =>
  <div style={{ position: 'absolute', height: 150, borderRadius: 20, background: hot ? C.hot : '#2B323C', color: hot ? C.bg : C.fg, display: 'flex', alignItems: 'baseline', gap: 18, padding: '34px 34px 0', boxSizing: 'border-box', boxShadow: '0 14px 40px rgba(0,0,0,.45)', ...style }}>
    <span style={{ ...BA, fontSize: 42 }}>{first}</span><span style={{ ...BC, fontSize: 84, lineHeight: 1 }}>{last}</span>
  </div>

/** Honda's three 450 seats; Deegan drops into the third. */
const Garage: React.FC = () => {
  const t = interpolate(useCurrentFrame(), [f(0.5), f(1.3)], [0, 1], ease)
  return <div style={{ position: 'absolute', left: 74, top: 600, width: W, height: 700, background: C.card, border: `2px solid ${C.line}`, borderRadius: 26 }}>
    <div style={{ borderRadius: '24px 24px 0 0', overflow: 'hidden' }}><Stripe colors={d.colors.honda} /></div>
    <div style={{ ...BC, fontSize: 76, color: C.fg, padding: '22px 34px 0', lineHeight: 1 }}>Honda HRC</div>
    {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 30, right: 30, top: 150 + i * 178, height: 150, borderRadius: 20, border: `3px dashed ${C.line}`, boxSizing: 'border-box' }} />)}
    <Rider first="Jett" last="Lawrence" style={{ left: 30, right: 30, top: 150 }} />
    <Rider first="Hunter" last="Lawrence" style={{ left: 30, right: 30, top: 328 }} />
    <Rider first="Haiden" last="Deegan" hot style={{ left: 30, right: 30, top: 506, transform: `translateX(${(1 - t) * 1000}px) rotate(${(1 - t) * 6}deg)` }} />
  </div>
}

/** One dot per world. */
const Dots: React.FC<{ n: number; color: string; label: string; sub: string }> = ({ n, color, label, sub }) => {
  const lit = Math.min(n, Math.round(useCurrentFrame() * 2.4))
  return <div style={{ position: 'absolute', top: 620, left: 74, width: W }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 34, marginBottom: 40 }}>
      <div style={{ ...BC, fontSize: 220, lineHeight: 0.85, color, minWidth: 190 }}>{lit}</div>
      <div style={{ ...BA, fontSize: 46, lineHeight: 1.2, color: C.fg }}>{label}<br /><span style={{ color: C.mut }}>{sub}</span></div>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(20, 1fr)', gap: 12 }}>
      {Array.from({ length: d.seasons }, (_, i) => <div key={i} style={{ aspectRatio: '1', borderRadius: '50%', background: i < lit ? color : 'transparent', border: `3px solid ${i < lit ? color : C.line}`, boxSizing: 'border-box' }} />)}
    </div>
  </div>
}

const First: React.FC = () => {
  const p = useIn(4), max = Number(d.first[0][1])
  return <div style={{ position: 'absolute', top: 640, left: 74, width: W }}>
    {d.first.map(([n, v], i) => <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 22, height: 150 }}>
      <div style={{ ...BA, fontSize: i === 3 ? 38 : 48, color: i ? C.mut : C.fg, width: 220 }}>{n}</div>
      <div style={{ height: 92, borderRadius: 14, width: (Number(v) / max) * 480 * p, background: i ? '#3A434F' : C.hot }} />
      <div style={{ ...BC, fontSize: 84, color: i ? C.fg : C.hot }}><Count to={Number(v)} dur={22} /></div>
    </div>)}
  </div>
}

const money = (v: number) => `$${(v / 1e6).toFixed(2)}M`
/** Deegan's card leaves Honda's third seat for Triumph's first. */
const Move: React.FC = () => {
  const t = interpolate(useCurrentFrame(), [f(0.5), f(1.3)], [0, 1], ease)
  const Deal: React.FC<{ top: number; team: string; colors: string[]; seat: string; pay: number; on: boolean }> = ({ top, team, colors, seat, pay, on }) =>
    <div style={{ position: 'absolute', left: 74, top, width: W, height: 350, background: C.card, border: `3px solid ${on ? C.hot : C.line}`, borderRadius: 26, overflow: 'hidden', boxSizing: 'border-box' }}>
      <Stripe colors={colors} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '14px 34px' }}>
        <div><div style={{ ...BC, fontSize: 66, lineHeight: 1, color: C.fg }}>{team}</div><div style={{ ...BA, fontSize: 38, color: on ? C.hot : C.mut, marginTop: 6 }}>{seat}</div></div>
        <div style={{ textAlign: 'right' }}><div style={{ ...BC, fontSize: 84, lineHeight: 1, color: on ? C.hot : C.fg }}>{money(pay)}</div><div style={{ ...BA, fontSize: 32, color: C.mut }}>a season</div></div>
      </div>
    </div>
  return <>
    <Deal top={560} team="Honda HRC" colors={d.colors.honda} seat="Third rider" pay={d.salary.honda} on={t < 0.5} />
    <Deal top={960} team="Triumph Racing" colors={d.colors.triumph} seat="Number one" pay={d.salary.triumph} on={t >= 0.5} />
    <Rider first="Haiden" last="Deegan" hot style={{ left: 104, width: W - 60, top: 742 + 400 * t, transform: `rotate(${Math.sin(t * Math.PI) * 4}deg)` }} />
  </>
}

const Seat: React.FC = () => {
  const fr = useCurrentFrame(), on = Math.floor(fr / 12) % 3, p = useIn(2)
  return <div style={{ position: 'absolute', left: 74, top: 600, width: W, opacity: p }}>
    <div style={{ height: 170, borderRadius: 26, border: `4px dashed ${C.hot}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...BC, fontSize: 96, color: C.hot }}>#1 SEAT</div>
    {[['Jett', 'Lawrence'], ['Hunter', 'Lawrence'], ['Haiden', 'Deegan']].map(([a, b], i) => <Rider key={a} first={a} last={b} hot={on === i} style={{ left: 0, right: 0, top: 215 + i * 175 }} />)}
  </div>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Deegan joins the Lawrences" sub="Who leaves first?" /><Garage /></Scene>
  <Scene k="lean" until="snap"><Head text="Hardly anyone beats them" sub="Season one" /><Dots n={d.yearOneTitles} color={C.hot} label="Supercross titles" sub="in 100 simulated worlds" /></Scene>
  <Scene k="snap" until="b1"><Head text="It doesn’t last" color={C.bad} sub="Within four seasons" /><Dots n={d.split} color={C.bad} label="teams broken up" sub="in the same 100 worlds" /></Scene>
  <Scene k="b1" until="b2"><Head text="First one out" sub="78 break-ups" /><First /></Scene>
  <Scene k="b2" until="b3"><Head text="Champion. Still third in line." sub="2028 Supercross, one of the 100" />{d.sx2028.map(([n, v, s], i) => <Row key={String(n)} pos={i + 1} name={String(n)} sub={`Honda HRC · #${s} seat`} colors={col(d.colors.honda)} value={Number(v)} diff={i ? Number(v) - Number(d.sx2028[0][1]) : undefined} y={720 + i * 175} />)}</Scene>
  <Scene k="b3" until="b4"><Head text="Triumph calls" sub="Silly season 2028" /><Move /></Scene>
  <Scene k="b4" until="pay"><Head text="Beats them both" color={C.hot} sub="2029 Supercross" />{d.sx2029.map(([n, t, v], i) => <Row key={String(n)} pos={i + 1} name={String(n)} sub={String(t)} colors={col(i ? d.colors.honda : d.colors.triumph)} value={Number(v)} diff={i ? Number(v) - Number(d.sx2029[0][2]) : undefined} y={720 + i * 175} />)}</Scene>
  <Scene k="pay" until="end"><Head text="One top seat" sub="Your call" /><Seat /></Scene>
  <Scene k="end"><EndCard line="Plays best on PC." /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>

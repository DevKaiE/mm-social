// Reel: when does Haiden Deegan win his first 450 Supercross (world 2027 pack, AMA rules, seeds 1-100).
// data/firstwin.json comes straight from those seasons: first = round of his first win (0 = none); the story is seed 41.
import React from 'react'
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, LINES, PcNotice, Row, Scene, f } from '../components'
import d from '../data/firstwin.json'

const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const
const W = 850
const ease = (fr: number, a: number, b: number, x: number, y: number) => interpolate(fr, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })
const NAMES = ['Anaheim 1', 'San Diego', 'Anaheim 2', 'San Antonio', 'Tampa', 'Glendale', 'Detroit', 'Arlington', 'Daytona', 'Indianapolis', 'Seattle', 'Foxborough', 'Baltimore', 'E. Rutherford', 'Pittsburgh', 'Denver', 'Salt Lake City']
const YAMAHA = { primary: '#1239a0', secondary: '#000000' }, HONDA = { primary: '#e60012', secondary: '#ffffff' }

// Seasons in the order of his first win, the winless ones last.
const ORDER = d.first.map((n, i) => ({ n: n || 99, title: d.title[i] })).sort((a, b) => a.n - b.n)

/** One tile per season. `upTo` = the round reached (tiles with a first win by then are lit). */
const Grid: React.FC<{ upTo: (fr: number) => number; none?: boolean; titles?: number; pop?: boolean }> = ({ upTo, none, titles, pop }) => {
  const fr = useCurrentFrame(), r = upTo(fr)
  return <div style={{ position: 'absolute', top: 640, left: 74, width: W, display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 10 }}>
    {ORDER.map((s, i) => {
      const won = s.n <= r, lost = none && s.n === 99, champ = titles !== undefined && s.title && fr >= titles
      const p = pop ? ease(fr, i * 0.6, i * 0.6 + 8, 0, 1) : 1
      const dim = titles !== undefined
      const bg = champ ? C.warn : lost ? C.bad : won ? (dim ? '#5A3420' : C.hot) : C.card
      return <div key={i} style={{ height: 66, borderRadius: 12, background: bg, border: `2px solid ${champ ? C.warn : won || lost ? 'transparent' : C.line}`, boxSizing: 'border-box', opacity: p, transform: `scale(${champ ? 1.12 : p})`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...BC, fontSize: 42, color: champ || won || lost ? C.bg : C.mut }}>
        {champ ? '1' : lost ? '×' : won ? (dim ? '' : s.n) : pop ? '?' : ''}
      </div>
    })}
  </div>
}

const Tally: React.FC<{ n: (fr: number) => number; label: (fr: number) => string; color: string }> = ({ n, label, color }) => {
  const fr = useCurrentFrame()
  return <div style={{ position: 'absolute', top: 482, left: 74, display: 'flex', alignItems: 'baseline', gap: 24 }}>
    <div style={{ ...BC, fontSize: 140, lineHeight: 0.9, color }}>{n(fr)}</div><div style={{ ...BA, fontSize: 42, color: C.mut }}>{label(fr)}</div>
  </div>
}

/** Seed 41: his finish at each round, revealed one by one; the win lands on "finally wins". */
const Wait: React.FC<{ winAt: number }> = ({ winAt }) => {
  const fr = useCurrentFrame()
  return <div style={{ position: 'absolute', top: 600, left: 74, width: W, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
    {d.pos.slice(0, 16).map((n, i) => {
      const at = i === 15 ? winAt : 8 + (i * (winAt - 24)) / 15, p = ease(fr, at, at + 8, 0, 1), win = n === 1, sec = n === 2
      return <div key={i} style={{ height: 184, borderRadius: 18, background: win && p > 0.5 ? C.hot : C.card, border: `3px solid ${p > 0.5 && sec ? C.fg : C.line}`, boxSizing: 'border-box', padding: '12px 18px', transform: win ? `scale(${1 + 0.08 * p})` : undefined }}>
        <div style={{ ...BA, fontSize: 27, whiteSpace: 'nowrap', color: win && p > 0.5 ? C.bg : C.mut }}>{NAMES[i]}</div>
        <div style={{ ...BC, fontSize: 112, lineHeight: 1.05, opacity: p, color: win ? C.bg : sec ? C.fg : '#5C6673' }}>{n}</div>
      </div>
    })}
  </div>
}

const sum = (a: number[], n: number) => a.slice(0, n).reduce((x, y) => x + y, 0)
const Points: React.FC<{ a: number; b: number; from: number; to: number }> = ({ a, b, from, to }) => {
  const fr = useCurrentFrame(), p = ease(fr, from, to, 0, 1)
  const h = Math.round(sum(d.hunter, a) + (sum(d.hunter, b) - sum(d.hunter, a)) * p), g = Math.round(sum(d.deegan, a) + (sum(d.deegan, b) - sum(d.deegan, a)) * p)
  return <>
    <div style={{ position: 'absolute', top: 640, left: 74, display: 'flex', alignItems: 'baseline', gap: 24 }}><div style={{ ...BC, fontSize: 210, lineHeight: 0.9, color: C.bad }}>−{h - g}</div><div style={{ ...BA, fontSize: 42, color: C.mut }}>Deegan to the lead</div></div>
    <Row pos={1} name="Hunter Lawrence" sub="Honda HRC" colors={HONDA} value={h} y={920} />
    <Row pos={2} name="Haiden Deegan" sub="Yamaha Star Racing" colors={YAMAHA} value={g} diff={g - h} y={1095} />
  </>
}

// Rounds reached while the lean line is spoken: Anaheim first, then on to round five.
const TURN = f(LINES.lean.dur * 0.55)
const reached = (fr: number) => (fr < 10 ? 0 : fr < TURN ? 1 : Math.min(5, 1 + Math.floor((fr - TURN) / 9)))
const count = (r: number) => ORDER.filter((s) => s.n <= r).length
const T4 = f(LINES.pay.dur * 0.62)

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Deegan’s first 450 win?" sub="AMA Supercross 2027" /><Grid upTo={() => 0} pop /></Scene>
  <Scene k="lean" until="snap"><Head text="First win by…" sub="100 seasons, round he first wins" /><Tally n={(fr) => count(reached(fr))} label={(fr) => (reached(fr) < 2 ? 'seasons: Anaheim 1' : `seasons: round ${reached(fr)}`)} color={C.hot} /><Grid upTo={reached} /></Scene>
  <Scene k="snap" until="b1"><Head text="No win at all" color={C.bad} sub="All 17 rounds" /><Tally n={() => 17} label={() => 'seasons'} color={C.bad} /><Grid upTo={(fr) => Math.min(17, 5 + Math.floor(fr / 2))} none /></Scene>
  <Scene k="b1" until="b2"><Head text="The longest wait" sub="Deegan’s finishes" /><Wait winAt={f(LINES.b1.dur * 0.62)} /></Scene>
  <Scene k="b2" until="b3"><Head text="Hunter stops scoring" sub="After round 15, then 16" /><Points a={15} b={16} from={f(2.2)} to={f(3.2)} /></Scene>
  <Scene k="b3" until="pay"><Head text="Four points short" color={C.bad} sub="Final round, Salt Lake City" /><Points a={16} b={17} from={6} to={f(1.2)} /></Scene>
  <Scene k="pay" until="end"><Head text="Year-one titles" sub="100 simulated seasons" /><Tally n={(fr) => (fr < T4 ? 0 : 4)} label={() => 'titles'} color={C.warn} /><Grid upTo={() => 17} titles={T4} /></Scene>
  <Scene k="end"><EndCard line="Plays best on PC." /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>

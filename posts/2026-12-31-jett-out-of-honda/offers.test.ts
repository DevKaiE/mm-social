import { it } from 'vitest'
import { writeFileSync, appendFileSync, readFileSync } from 'node:fs'
import { gameData, builtInPacksOf, parsePack, combinePacks } from '@/data'
import { testGame, raceRound } from '@/test/helpers'
import { playerSeason, findRuleset, riderContract } from '@/game/core'
import * as offers from '@/game/contracts/offers'
import * as pre from '@/game/contracts/preContracts'
import * as talks from '@/game/contracts/staying'
import * as people from '@/game/contracts/people'
import * as roster from '@/game/core'
import * as C from '@/game/contracts'
const pick = (n: string): any => { if (n === 'seatsInX') return (t: any) => (roster as any).seatsIn(t, '450'); for (const m of [offers, pre, talks, people, C, roster] as any[]) if (m[n]) return m[n]; throw new Error('no ' + n) }
it('price', () => {
  const builtIns = builtInPacksOf(gameData)
  const parsed = parsePack(readFileSync('packs/world-2027-v1.json', 'utf8'), builtIns)
  if ('problems' in parsed) throw new Error('x')
  const comb = combinePacks([parsed.pack.id], [...builtIns, parsed.pack])
  if ('problems' in comb) throw new Error('y')
  const data = comb.data, packs = [{ id: parsed.pack.id, version: parsed.pack.version } as never]
  const mfr = findRuleset('ama', data).manufacturerIds?.[0], out = process.env.OUT!
  writeFileSync(out, '')
  for (let seed = Number(process.env.FROM); seed <= Number(process.env.TO); seed += 4) {
    let g: any = testGame({ seed, rulesetId: 'ama', ...(mfr && { manufacturerId: mfr }), packs }, data)
    // The same season twice: Honda's 450 seats set to Jett first, or both equal; nothing else differs.
    { const j = (Object.values(g.riders) as any[]).find((x) => x.name === 'Jett Lawrence')!, c: any = riderContract(g, j.id), h = g.teams[c.teamId]
      g = { ...g, teams: { ...g.teams, [h.id]: { ...h, seats: { ...h.seats, ['450']: pick('seatsInX')(h).map((s: any) => ({ ...s, rank: process.env.SEAT === '1' ? (s.id === c.seatId ? 1 : 2) : 'equal' })) } } } } }
    while (!pick('isSillySeason')(g, data)) g = raceRound(g, data)
    const row: any = { seed, rounds: playerSeason(g).rounds.length, riders: {} }
    const force = (w: any, ids: string[]) => { const f = (x: any) => (ids.includes(x.riderId ?? x.personId) ? { ...x, seasonsRemaining: 1 } : x); return { ...w, contracts: Array.isArray(w.contracts) ? w.contracts.map(f) : Object.fromEntries(Object.entries(w.contracts).map(([k, x]) => [k, f(x)])) } }
    for (const n of ['Jett Lawrence']) {
      const r = (Object.values(g.riders) as any[]).find((x) => x.name === n)!, c: any = riderContract(g, r.id), o = pick('asOutsider')(r), t: any = {}
      row.riders[n] = { seat: pick('seatsInX')(g.teams[c.teamId]).find((s: any) => s.id === c.seatId)?.rank, amb: r.ambitions, left: c?.seasonsRemaining, sal: c?.salaryPerSeason, hurt: r.injury?.roundsOut ?? 0, morale: Math.round(r.morale ?? -1), t }
      for (const team of Object.values(g.teams) as any[]) {
        if (team.seriesId !== g.player.seriesId || team.id === c?.teamId || team.isPlayer) continue
        const seats = pick('seatsInX')(team), seat = seats.find((s: any) => s.rank === 1) ?? seats[0]; if (!seat) continue
        // His deal and the bidder's 450 deals run out this season; the bidder offers its number one seat.
        const T = { ...team, seats: { ...team.seats, ['450']: seats.map((s: any) => (s === seat ? { ...s, rank: 1 } : s)) } }
        const holders = (Object.values(g.contracts) as any[]).filter((x) => x.teamId === team.id).map((x) => x.riderId ?? x.personId)
        const w = force({ ...g, teams: { ...g.teams, [T.id]: T } }, [r.id, ...holders])
        const base = { seatId: seat.id, seasons: 2, nextClassSalary: null, clauses: [] }
        const ask = pick('seatAsking')(o, T, base, w, data), th = pick('preContractThreshold')(w, r.id, T, data)
        const tot = pick('offerScoreBreakdown')(o, T, { ...base, salaryPerSeason: Math.round(ask) }, 2, w, data)
        const sum = (tot.terms ?? tot).reduce((s: number, x: any) => s + x.value, 0), ratio = Math.max(1, 1 + (th - sum) / 60)
        const e: any = { ask: Math.round(ask), ratio: +ratio.toFixed(2) }
        if (ratio <= 1.5 && /Suzuki|KTM Racing/.test(team.baseName)) for (const [k, q] of [['max', 1.5]] as const) {
          let d: any = { ...w, negotiations: [...w.negotiations] }
          pick('offerPreContract')(d, T.id, r.id, { ...base, salaryPerSeason: Math.round(ask * q) })
          d = raceRound(d, data)
          const p1: any = pick('preContractOf')(d, r.id)
          d = raceRound(d, data)
          const p: any = pick('preContractOf')(d, r.id), nc: any = riderContract(d, r.id)
          e[k] = [p1 ? d.teams[p1.teamId].baseName : null, p ? d.teams[p.teamId].baseName + ':' + p.status : null, nc.seasonsRemaining, nc.salaryPerSeason]
        }
        t[team.baseName + '|' + team.id] = e
      }
    }
    appendFileSync(out, JSON.stringify(row) + '\n')
  }
}, 30000000)

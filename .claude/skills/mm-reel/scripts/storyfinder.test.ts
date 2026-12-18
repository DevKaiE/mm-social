// Story finder for mm-reel (temporary in the game repo's src/, never commit). Plays whole seasons with the game's engine
// and the off-season after, and writes what a reel could tell: title races per championship/division, race-night
// events (injuries, LCQ to the front, charges from the back), countback ties and market moves.
// Env: SEEDS (6), FROM (1), RULESET (world | ama ...), PACK (a packs/*.json file; empty = built-in world), OUT.
import { it } from 'vitest'
import { writeFileSync, readFileSync } from 'node:fs'
import { gameData, builtInPacksOf, parsePack, combinePacks, type GameData } from '@/data'
import { testGame, playSeason, endOfSeason } from '@/test/helpers'
import { playerSeason, findRuleset } from '@/game/core'
import { riderStandings } from '@/game/racing'

function load(): { data: GameData; packs?: never[] } {
  if (!process.env.PACK) return { data: gameData }
  const builtIns = builtInPacksOf(gameData)
  const parsed = parsePack(readFileSync(process.env.PACK, 'utf8'), builtIns)
  if ('problems' in parsed) throw new Error(parsed.problems.join('; '))
  const comb = combinePacks([parsed.pack.id], [...builtIns, parsed.pack])
  if ('problems' in comb) throw new Error(comb.problems.join('; '))
  return { data: comb.data, packs: [{ id: parsed.pack.id, version: parsed.pack.version } as never] }
}

it('finds stories', () => {
  const { data, packs } = load()
  const rulesetId = process.env.RULESET ?? 'world'
  const mfr = findRuleset(rulesetId, data).manufacturerIds?.[0]
  const out: unknown[] = []
  const from = Number(process.env.FROM ?? 1)
  for (let seed = from; seed < from + Number(process.env.SEEDS ?? 6); seed++) {
    const end = playSeason(testGame({ seed, rulesetId, ...(mfr && { manufacturerId: mfr }), ...(packs && { packs }) }, data), data)
    const season = playerSeason(end)
    const after = endOfSeason(end, data).state
    const ids = new Set<string>()
    const name = (i: number) => season.calendar[i].venueId
    // Title races: one per class and championship, or per division where the class has them.
    const titles = [...new Set(season.calendar.map((c) => c.championshipId))].flatMap((champ) => {
      const idx = season.calendar.flatMap((c, i) => (c.championshipId === champ ? [i] : []))
      return season.rounds[idx[0]].classes.flatMap(({ classId }) => {
        const divs = [...new Set(idx.flatMap((i) => season.rounds[i].classes.find((c) => c.classId === classId)?.entries.flatMap((e) => e.divisionId ?? []) ?? []))]
        return (divs.length ? divs : [champ]).map((scope) => {
          const per = idx.map((i) => riderStandings({ ...season, rounds: season.rounds.slice(0, i + 1) }, classId, scope).slice(0, 5)).filter((p) => p.length)
          per.flat().forEach((r) => ids.add(r.id))
          const fin = per.at(-1)!, champId = fin[0].id, leaders = per.map((p) => p[0].id)
          return { classId, scope, rounds: per.length, leaderChanges: leaders.filter((l, i) => i > 0 && l !== leaders[i - 1]).length,
            gap: fin[0].points - (fin[1]?.points ?? 0), countbackTie: fin[0].points === fin[1]?.points,
            champRanks: per.map((p) => p.findIndex((r) => r.id === champId) + 1 || 99), per }
        })
      })
    })
    // Race nights: the scoring race's podium, injuries, riders from the LCQ in the top 5, charges of 10+ places to the podium.
    const nights = season.rounds.map((r, i) => ({ round: i + 1, venue: name(i), championship: season.calendar[i].championshipId, wet: r.isWet, classes: r.classes.map((c) => {
      const main = c.races.filter((s) => s.overall).at(-1)?.rows ?? []
      const lcq = new Set(c.races.find((s) => s.sessionId === 'lcq')?.rows.map((x) => x.riderId))
      const top = main.slice(0, 3).map((x) => x.riderId)
      const injuries = c.races.flatMap((s) => s.rows.filter((x) => x.injuryRoundsOut).map((x) => ({ session: s.sessionId, rider: x.riderId, roundsOut: x.injuryRoundsOut })))
      const lcqTop5 = main.filter((x) => x.position <= 5 && lcq.has(x.riderId)).map((x) => ({ rider: x.riderId, position: x.position }))
      const charges = main.filter((x) => x.startPosition && x.position <= 3 && x.startPosition - x.position >= 10).map((x) => ({ rider: x.riderId, start: x.startPosition, position: x.position }))
      ;[...top, ...injuries.map((x) => x.rider), ...lcqTop5.map((x) => x.rider), ...charges.map((x) => x.rider)].forEach((x) => ids.add(x))
      return { classId: c.classId, podium: top, injuries, lcqTop5, charges }
    }) }))
    // Market moves in the off-season after (pre-contracts agreed during the season join here; finalPosition = the rider's
    // place in the year's standings): signings (contested, between series), pre-contracts, promotions, move-ups.
    const lastTeam = (rid: string) => season.rounds.flatMap((r) => r.classes).flatMap((c) => c.entries).filter((e) => e.riderId === rid).at(-1)?.teamId ?? null
    const market = after.log.flatMap(({ season: year, when, event: e }) => {
      if (!['riderSigning', 'preContract', 'promoted', 'movedUp', 'renewed'].includes(e.type) || !('riderId' in e)) return []
      ids.add(e.riderId)
      return [{ year, when, ...e, fromTeamId: lastTeam(e.riderId) }]
    })
    const teamName = (t: string | null) => (t ? (after.teams[t] ?? end.teams[t])?.baseName ?? null : null)
    const yearPos = (rid: string, classId: string) => riderStandings(season, classId).find((r) => r.id === rid)?.position ?? null
    const riders = Object.fromEntries([...ids].map((id) => {
      const r = after.riders[id] ?? end.riders[id], t = end.teams[lastTeam(id) ?? '']
      return [id, { name: r?.name, age: r?.age, nat: r?.nationality, team: t?.baseName ?? null, colors: t?.colors ?? null, isPlayer: t?.isPlayer ?? false }]
    }))
    out.push({ seed, rulesetId, pack: process.env.PACK ?? null, venues: season.calendar.map((c) => c.venueId), titles, nights,
      market: market.map((m) => ({ ...m, team: teamName('teamId' in m ? m.teamId : null), fromTeam: teamName(m.fromTeamId), finalPosition: yearPos(m.riderId, 'classId' in m ? m.classId : m.fromClassId) })), riders })
  }
  writeFileSync(process.env.OUT ?? '/tmp/stories.json', JSON.stringify(out))
}, 900000)

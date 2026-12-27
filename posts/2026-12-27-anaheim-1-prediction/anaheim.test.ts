import { it } from 'vitest'
import { writeFileSync, readFileSync } from 'node:fs'
import { gameData, builtInPacksOf, parsePack, combinePacks } from '@/data'
import { testGame, raceRound } from '@/test/helpers'
import { playerSeason, findRuleset } from '@/game/core'

it('anaheim', () => {
  const builtIns = builtInPacksOf(gameData)
  const parsed = parsePack(readFileSync('packs/world-2027-v1.json', 'utf8'), builtIns)
  if ('problems' in parsed) throw new Error(parsed.problems.join('; '))
  const comb = combinePacks([parsed.pack.id], [...builtIns, parsed.pack])
  if ('problems' in comb) throw new Error(comb.problems.join('; '))
  const data = comb.data
  const packs = [{ id: parsed.pack.id, version: parsed.pack.version } as never]
  const mfr = findRuleset('ama', data).manufacturerIds?.[0]
  const out: unknown[] = []
  for (let seed = 1; seed <= Number(process.env.SEEDS ?? 100); seed++) {
    const s = raceRound(testGame({ seed, rulesetId: 'ama', ...(mfr && { manufacturerId: mfr }), packs }, data), data)
    const season = playerSeason(s)
    const r = season.rounds[0]
    out.push({ seed, venue: season.calendar[0].venueId, classes: r.classes.map((c) => {
      const main = c.races.filter((x) => x.overall).at(-1)?.rows ?? []
      const qual = c.races.find((x) => x.sessionId.includes('qual'))
      return { classId: c.classId, podium: main.slice(0, 5).map((x) => [s.riders[x.riderId]?.name, x.position, s.teams[c.entries.find((e) => e.riderId === x.riderId)?.teamId ?? '']?.baseName]), sessions: c.races.map((x) => x.sessionId) }
    }) })
  }
  writeFileSync('/tmp/anaheim.json', JSON.stringify(out))
}, 900000)

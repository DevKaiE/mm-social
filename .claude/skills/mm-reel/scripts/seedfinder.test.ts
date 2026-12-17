import { it } from 'vitest'
import { writeFileSync } from 'node:fs'
import { testGame, playSeason } from '@/test/helpers'
import { playerSeason } from '@/game/core'
import { riderStandings } from '@/game/racing'

it('finds an interesting seed', () => {
  const out: unknown[] = []
  for (let seed = 1; seed <= Number(process.env.SEEDS ?? 8); seed++) {
    const end = playSeason(testGame({ seed }))
    const season = playerSeason(end)
    const n = season.rounds.length
    for (const classId of ['450', '250']) {
      const per = Array.from({ length: n }, (_, k) => riderStandings({ ...season, rounds: season.rounds.slice(0, k + 1) }, classId).slice(0, 6))
      const leaders = per.map((p) => p[0]?.id)
      const changes = leaders.filter((l, i) => i > 0 && l !== leaders[i - 1]).length
      const fin = per[n - 1], pen = per[n - 2]
      const gap = fin[0].points - fin[1].points
      const champ = fin[0].id
      const champRanks = per.map((p) => (p.findIndex((r) => r.id === champ) + 1) || 99)
      const ids = new Set(per.flat().map((r) => r.id))
      const team = (rid: string) => season.rounds.flatMap((r) => r.classes).flatMap((c) => c.entries).find((e) => e.riderId === rid)?.teamId
      const riders = Object.fromEntries([...ids].map((id) => {
        const r = end.riders[id]; const t = end.teams[team(id) ?? ''] as { baseName?: string; colors?: unknown; isPlayer?: boolean } | undefined
        return [id, { name: r?.name, age: r?.age, nat: r?.nationality, team: t?.baseName, colors: t?.colors, isPlayer: t?.isPlayer }]
      }))
      out.push({ seed, classId, n, changes, gap, leaderBeforeLast: pen[0].id, champ, champRanks, venues: season.calendar.map((c) => (c as { venueId?: string }).venueId), per, riders })
    }
  }
  writeFileSync(process.env.OUT ?? '/tmp/seeds.json', JSON.stringify(out))
}, 600000)

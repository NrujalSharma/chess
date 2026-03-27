import Dexie, { type EntityTable } from 'dexie'

export interface GameRecord {
  id?: number
  timestamp: number
  pgn: string
  fen: string
  result: string // '1-0', '0-1', '1/2-1/2', '*'
  difficulty: number
  timeControl: string
}

const db = new Dexie('GrandmasterOfflineDB') as Dexie & {
  games: EntityTable<GameRecord, 'id'>
}

db.version(1).stores({
  games: '++id, timestamp'
})

export const saveGame = async (game: Omit<GameRecord, 'id' | 'timestamp'>) => {
  const count = await db.games.count()
  if (count >= 50) {
    // Delete oldest games to keep under 50
    const oldest = await db.games.orderBy('timestamp').limit(count - 49).toArray()
    const idsToDelete = oldest.map(g => g.id).filter((id): id is number => id !== undefined)
    await db.games.bulkDelete(idsToDelete)
  }

  await db.games.add({
    ...game,
    timestamp: Date.now()
  })
}

export const getGames = async () => {
  return await db.games.orderBy('timestamp').reverse().toArray()
}

export { db }

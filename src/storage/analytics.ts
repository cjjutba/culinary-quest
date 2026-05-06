import { openDB, type IDBPDatabase } from 'idb';
import type {
  AttemptRecord,
  LevelId,
  SessionRecord,
} from '@/types';
import {
  ANALYTICS_DB,
  ANALYTICS_DB_VERSION,
  STORE_ATTEMPTS,
  STORE_SESSIONS,
} from './schema';

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDB(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(ANALYTICS_DB, ANALYTICS_DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_ATTEMPTS)) {
          const attempts = db.createObjectStore(STORE_ATTEMPTS, {
            keyPath: 'id',
            autoIncrement: true,
          });
          attempts.createIndex('saveSlotIndex', 'saveSlotIndex');
          attempts.createIndex('levelId', 'levelId');
        }
        if (!db.objectStoreNames.contains(STORE_SESSIONS)) {
          const sessions = db.createObjectStore(STORE_SESSIONS, {
            keyPath: 'id',
            autoIncrement: true,
          });
          sessions.createIndex('saveSlotIndex', 'saveSlotIndex');
        }
      },
    });
  }
  return dbPromise;
}

export async function logAttempt(
  record: Omit<AttemptRecord, 'id'>,
): Promise<number> {
  const db = await getDB();
  const id = await db.add(STORE_ATTEMPTS, record);
  return Number(id);
}

export async function startSession(saveSlotIndex: number): Promise<number> {
  const db = await getDB();
  const session: Omit<SessionRecord, 'id'> = {
    saveSlotIndex,
    startedAt: Date.now(),
    endedAt: null,
    levelsPlayed: [],
    scoreGained: 0,
  };
  const id = await db.add(STORE_SESSIONS, session);
  return Number(id);
}

export async function endSession(
  sessionId: number,
  levelsPlayed: LevelId[],
  scoreGained: number,
): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(STORE_SESSIONS, 'readwrite');
  const existing = (await tx.store.get(sessionId)) as SessionRecord | undefined;
  if (!existing) {
    await tx.done;
    return;
  }
  const updated: SessionRecord = {
    ...existing,
    endedAt: Date.now(),
    levelsPlayed,
    scoreGained,
  };
  await tx.store.put(updated);
  await tx.done;
}

export async function getAllAttempts(): Promise<AttemptRecord[]> {
  const db = await getDB();
  return (await db.getAll(STORE_ATTEMPTS)) as AttemptRecord[];
}

export async function getAllSessions(): Promise<SessionRecord[]> {
  const db = await getDB();
  return (await db.getAll(STORE_SESSIONS)) as SessionRecord[];
}

export async function clearAllData(): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(
    [STORE_ATTEMPTS, STORE_SESSIONS],
    'readwrite',
  );
  await tx.objectStore(STORE_ATTEMPTS).clear();
  await tx.objectStore(STORE_SESSIONS).clear();
  await tx.done;
}

export async function getStorageInfo(): Promise<{
  attempts: number;
  sessions: number;
}> {
  const db = await getDB();
  const attempts = await db.count(STORE_ATTEMPTS);
  const sessions = await db.count(STORE_SESSIONS);
  return { attempts, sessions };
}

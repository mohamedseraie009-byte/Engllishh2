// keyVault.ts — local encrypted storage for the user's own Gemini API key(s).
// AES-GCM 256 with a NON-EXTRACTABLE CryptoKey kept in IndexedDB.
// The plain key is only ever decrypted in memory, right before a request.

export type KeySlot = 'primary' | 'backup';

const DB_NAME = 'lk-vault';
const STORE = 'kv';

interface StoredKey {
  iv: Uint8Array;
  data: ArrayBuffer;
  mask: string; // e.g. "AQ.A••••••12tQ" (safe to display)
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet<T>(key: string): Promise<T | undefined> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const r = db.transaction(STORE, 'readonly').objectStore(STORE).get(key);
    r.onsuccess = () => resolve(r.result as T | undefined);
    r.onerror = () => reject(r.error);
  });
}

async function idbSet(key: string, value: unknown): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbDel(key: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

let masterPromise: Promise<CryptoKey> | null = null;

function getMasterKey(): Promise<CryptoKey> {
  masterPromise ??= (async () => {
    let key = await idbGet<CryptoKey>('master');
    if (!key) {
      key = await crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        false, // non-extractable: the raw key material can never be read back
        ['encrypt', 'decrypt']
      );
      await idbSet('master', key);
    }
    return key;
  })();
  return masterPromise;
}

export function makeMask(plain: string): string {
  const k = plain.trim();
  if (k.length <= 8) return '••••••••';
  return `${k.slice(0, 4)}••••••${k.slice(-4)}`;
}

/** Light sanity check only (key formats change over time, so no strict regex). */
export function looksLikeApiKey(value: string): boolean {
  const k = value.trim();
  return k.length >= 20 && k.length <= 200 && !/\s/.test(k);
}

export async function saveKey(slot: KeySlot, plain: string): Promise<void> {
  const key = plain.trim();
  if (!looksLikeApiKey(key)) throw new Error('invalid_format');
  const master = await getMasterKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    master,
    new TextEncoder().encode(key)
  );
  const record: StoredKey = { iv, data, mask: makeMask(key) };
  await idbSet(`key:${slot}`, record);
}

export async function loadKey(slot: KeySlot): Promise<string | null> {
  const rec = await idbGet<StoredKey>(`key:${slot}`);
  if (!rec) return null;
  try {
    const master = await getMasterKey();
    const buf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: rec.iv as BufferSource }, master, rec.data);
    return new TextDecoder().decode(buf);
  } catch {
    // Corrupted record or lost master key: treat as no key.
    await idbDel(`key:${slot}`);
    return null;
  }
}

export async function getKeyMask(slot: KeySlot): Promise<string | null> {
  const rec = await idbGet<StoredKey>(`key:${slot}`);
  return rec?.mask ?? null;
}

export async function hasKey(slot: KeySlot = 'primary'): Promise<boolean> {
  return (await idbGet<StoredKey>(`key:${slot}`)) !== undefined;
}

export async function deleteKey(slot: KeySlot): Promise<void> {
  await idbDel(`key:${slot}`);
}

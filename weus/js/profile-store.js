const profiles = new Map();
export async function loadProfile(db, getDoc, doc, uid) {
  if (!uid) return {};
  if (profiles.has(uid)) return profiles.get(uid);
  try { const snapshot = await getDoc(doc(db, 'users', uid)); const profile = snapshot.exists() ? snapshot.data() : {}; profiles.set(uid, profile); return profile; } catch { profiles.set(uid, {}); return {}; }
}
export function cacheProfile(uid, profile) { if (uid) profiles.set(uid, profile || {}); }
export function clearProfile(uid) { if (uid) profiles.delete(uid); }

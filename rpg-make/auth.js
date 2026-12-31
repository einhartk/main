// ===== Firebase Google 로그인 · Firestore 클라우드 저장 · 주간 수호신 랭킹보드 =====
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.4/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/10.12.4/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.4/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

const SAVE_KEY = 'rpg-make-save';
const $ = id => document.getElementById(id);

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

let currentUser = null;
let lastSyncedJson = '';
let lastSubmittedKey = '';
let syncTimer = null;

function setAuthUI(user) {
  const loginBtn = $('loginButton');
  const logoutBtn = $('logoutButton');
  const img = $('profileImage');
  const name = $('profileName');
  if (user) {
    if (loginBtn) loginBtn.classList.add('hidden');
    if (logoutBtn) logoutBtn.classList.remove('hidden');
    if (img) {
      img.src = user.photoURL || 'assets/hero-default.png';
      img.alt = user.displayName || '프로필';
    }
    if (name) name.textContent = user.displayName || user.email || '용사';
  } else {
    if (loginBtn) loginBtn.classList.remove('hidden');
    if (logoutBtn) logoutBtn.classList.add('hidden');
    if (img) img.src = '';
    if (name) name.textContent = '';
  }
}

async function pushCloudSave(uid, jsonStr) {
  if (!uid || !jsonStr || jsonStr === lastSyncedJson) return;
  try {
    await setDoc(
      doc(db, 'users', uid),
      { game: jsonStr, updatedAt: serverTimestamp() },
      { merge: true }
    );
    lastSyncedJson = jsonStr;
  } catch (err) {
    console.warn('[auth] 클라우드 저장 실패:', err);
  }
}

async function submitGuardianScore(weekKey, bestDmg, skinId = 'default', stage = 1, force = false) {
  if (!currentUser || !weekKey) return false;
  const dmg = Math.floor(Number(bestDmg) || 0);
  if (dmg <= 0) return false;
  const dedupKey = `${currentUser.uid}:${weekKey}:${dmg}`;
  if (!force && dedupKey === lastSubmittedKey) return false;
  try {
    const entryRef = doc(db, 'guardian_leaderboard', weekKey, 'entries', currentUser.uid);
    const existing = await getDoc(entryRef);
    const prevBest = existing.exists() ? Math.floor(Number(existing.data().bestDmg) || 0) : 0;
    if (dmg <= prevBest) {
      lastSubmittedKey = dedupKey;
      return false;
    }
    await setDoc(entryRef, {
      uid: currentUser.uid,
      name: currentUser.displayName || (currentUser.email ? currentUser.email.split('@')[0] : '익명 용사'),
      photoURL: currentUser.photoURL || '',
      skinId: String(skinId || 'default'),
      stage: Math.max(1, Math.floor(Number(stage) || 1)),
      bestDmg: dmg,
      weekKey,
      updatedAt: serverTimestamp()
    }, { merge: true });
    lastSubmittedKey = dedupKey;
    return true;
  } catch (err) {
    console.warn('[rank] 수호신 기록 등록 실패:', err);
    return false;
  }
}

async function fetchGuardianTop20(weekKey) {
  if (!weekKey) return [];
  try {
    const colRef = collection(db, 'guardian_leaderboard', weekKey, 'entries');
    const q = query(colRef, orderBy('bestDmg', 'desc'), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn('[rank] 랭킹 조회 실패:', err);
    throw err;
  }
}

window.GuardianRank = {
  getMyUid: () => (currentUser ? currentUser.uid : null),
  isSignedIn: () => Boolean(currentUser),
  submitScore: submitGuardianScore,
  fetchTop20: fetchGuardianTop20
};

function tryAutoSubmitLocalGuardianScore() {
  if (!currentUser) return;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    const sc = data && data.scarecrow;
    if (sc && sc.weekKey && Number(sc.bestDmg) > 0) {
      submitGuardianScore(sc.weekKey, sc.bestDmg, data.equippedSkin || 'default', data.maxStage || 1);
    }
  } catch {}
}

function countMapWeight(obj) {
  if (!obj || typeof obj !== 'object') return 0;
  let total = 0;
  for (const val of Object.values(obj)) {
    if (typeof val === 'number') total += Math.max(0, val);
    else if (val && typeof val === 'object') {
      total += 1 + Math.max(0, Number(val.lv || val.level || val.count || 0));
    } else if (val) {
      total += 1;
    }
  }
  return total;
}

function getProgressTuple(data) {
  if (!data || typeof data !== 'object') return [0, 0, 0, 0, 0, 0, 0];
  const maxStage = Math.max(Number(data.maxStage) || 1, Number(data.stage) || 1);
  const level = Number(data.level) || 1;
  const cleared = Array.isArray(data.clearedStages) ? data.clearedStages.length : 0;
  const skins = Array.isArray(data.ownedSkins) ? data.ownedSkins.length : 0;
  const allies = countMapWeight(data.ownedAllies);
  const pets = countMapWeight(data.ownedPets);
  const skills = countMapWeight(data.ownedSkills);
  const gears = countMapWeight(data.ownedGears);
  const assetScore = skins * 100 + allies * 30 + pets * 20 + skills * 20 + gears * 15;
  const kills = Number(data.kills) || 0;
  const currency = (Number(data.gold) || 0) + (Number(data.gem) || 0) * 10;
  const lastSeenAt = Number(data.lastSeenAt) || 0;
  return [maxStage, level, cleared, assetScore, kills, currency, lastSeenAt];
}

// 양수면 a(클라우드)가 상향 진도, 음수면 b(로컬)가 상향 진도
function compareProgress(a, b) {
  const ta = getProgressTuple(a);
  const tb = getProgressTuple(b);
  for (let i = 0; i < ta.length; i++) {
    if (ta[i] !== tb[i]) return ta[i] - tb[i];
  }
  return 0;
}

async function syncOnLogin(user) {
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    const localJson = localStorage.getItem(SAVE_KEY) || '';
    if (snap.exists() && snap.data().game) {
      const cloudJson = String(snap.data().game);
      if (!localJson) {
        localStorage.setItem(SAVE_KEY, cloudJson);
        lastSyncedJson = cloudJson;
        location.reload();
        return;
      }
      try {
        const loc = JSON.parse(localJson);
        const cld = JSON.parse(cloudJson);
        if (compareProgress(cld, loc) > 0) {
          localStorage.setItem(SAVE_KEY, cloudJson);
          lastSyncedJson = cloudJson;
          location.reload();
          return;
        }
      } catch {}
    }
    if (localJson) {
      await pushCloudSave(user.uid, localJson);
    }
    tryAutoSubmitLocalGuardianScore();
  } catch (err) {
    console.warn('[auth] 클라우드 불러오기 실패:', err);
  }
}

function startCloudSyncLoop() {
  clearInterval(syncTimer);
  syncTimer = setInterval(() => {
    if (!currentUser) return;
    const raw = localStorage.getItem(SAVE_KEY) || '';
    if (raw && raw !== lastSyncedJson) {
      pushCloudSave(currentUser.uid, raw);
    }
  }, 2000);
}

onAuthStateChanged(auth, async user => {
  currentUser = user;
  setAuthUI(user);
  if (user) {
    await syncOnLogin(user);
    startCloudSyncLoop();
  } else {
    clearInterval(syncTimer);
    syncTimer = null;
  }
});

if ($('loginButton')) {
  $('loginButton').addEventListener('click', async () => {
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      console.error('[auth] Google 로그인 실패:', err);
      alert('Google 로그인에 실패했습니다. (로컬 파일 file:// 대신 localhost 또는 배포 주소에서 실행해야 합니다.)');
    }
  });
}

if ($('logoutButton')) {
  $('logoutButton').addEventListener('click', async () => {
    try {
      if (currentUser) {
        const raw = localStorage.getItem(SAVE_KEY) || '';
        if (raw) await pushCloudSave(currentUser.uid, raw);
      }
      await signOut(auth);
    } catch (err) {
      console.error('[auth] 로그아웃 실패:', err);
    }
  });
}

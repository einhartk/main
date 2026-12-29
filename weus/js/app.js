import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, collection, addDoc, setDoc, doc, getDoc, getDocs, updateDoc, deleteDoc, query, where, orderBy, startAfter, limit, serverTimestamp, arrayUnion, arrayRemove } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { sanitizeRichHtml } from './editor.js';
import { loadProfile, cacheProfile } from './profile-store.js';

const $ = (selector) => document.querySelector(selector);
const loginButton = $('#loginButton');
const messageInput = $('#messageInput');
const submitButton = $('#submitButton');
const notice = $('#notice');
let auth, db, currentUser;
let currentProfile = {};
const pageSize = 10;
let loadedDocs = [], lastDoc = null, loadingEntries = false, hasMoreEntries = true;
const entryOverrides = new Map();
let replyTargetId = null;

function setNotice(message) { notice.textContent = message; }
function configIsReady(config) { return config && config.apiKey && !config.apiKey.startsWith('YOUR_') && config.projectId && !config.projectId.startsWith('YOUR_'); }
function updateComposer(user) {
  currentUser = user;
  const label = $('#loginLabel');
  if (user) {
    label.textContent = '로그아웃';
    const myHomeButton = $('#myHomeButton');
    myHomeButton.href = `./profile.html?uid=${encodeURIComponent(user.uid)}`;
    myHomeButton.hidden = false;
    $('#composeName').textContent = `${user.displayName || '반가운 친구'}님의 인사`;
    const composeAvatarUrl = currentProfile.avatarData || user.photoURL;
    $('#composeAvatar').innerHTML = composeAvatarUrl ? `<img src="${escapeHtml(composeAvatarUrl)}" alt="">` : '☺';
    messageInput.disabled = false;
    messageInput.placeholder = '오늘은 어떤 하루였나요?';
    messageInput.focus({ preventScroll: true });
  } else {
    label.textContent = 'Google로 로그인';
    $('#myHomeButton').hidden = true;
    $('#composeName').textContent = '로그인하고 인사를 남겨보세요';
    $('#composeAvatar').textContent = '☺';
    messageInput.disabled = true;
    messageInput.value = '';
  }
  updateSubmit();
}
function updateSubmit() {
  const length = messageInput.value.trim().length;
  $('#charCount').textContent = `${messageInput.value.length} / 300`;
  submitButton.disabled = !currentUser || length === 0;
  submitButton.classList.toggle('ready', !submitButton.disabled);
}
function escapeHtml(value) { return value.replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])); }
function renderIssue(snapshot) {
  const issueBanner = $('#issueBanner');
  const issueText = $('#issueText');
  const today = new Date();
  const todayMessages = snapshot.docs.map((item) => item.data()).filter((post) => {
    const date = post.createdAt?.toDate?.();
    return date && date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth() && date.getDate() === today.getDate();
  }).map((post) => post.message || '');
  const stopWords = new Set(['오늘','정말','너무','그리고','우리','있는','있어요','같아요','했어요','해요','에서','으로','에게','하는','이번','저는','나는','방명록']);
  const counts = new Map();
  todayMessages.forEach((message) => {
    const words = message.toLowerCase().match(/[가-힣]{2,}|[a-z][a-z0-9]{2,}/g) || [];
    new Set(words).forEach((word) => { if (!stopWords.has(word)) counts.set(word, (counts.get(word) || 0) + 1); });
  });
  const repeatedKeywords = [...counts.entries()].filter(([, count]) => count >= 2).sort((a, b) => b[1] - a[1]);
  const keywords = (repeatedKeywords.length ? repeatedKeywords : [...counts.entries()].sort((a, b) => b[1] - a[1])).slice(0, 3).map(([word]) => word);
  if (keywords.length && todayMessages.length) {
    issueText.textContent = repeatedKeywords.length
      ? `오늘은 ${keywords.map((word) => `“${word}”`).join(', ')} 이야기가 자주 언급됐어요.`
      : `오늘은 ${keywords.map((word) => `“${word}”`).join(', ')} 이야기가 오갔어요.`;
    issueBanner.hidden = false;
  } else issueBanner.hidden = true;
}
async function renderEntries() {
  const globalDocs = loadedDocs;
  const profileByUid = new Map();
  await Promise.all([...new Set(globalDocs.map((item) => item.data().uid).filter(Boolean))].map(async (uid) => profileByUid.set(uid, await loadProfile(db, getDoc, doc, uid))));
  $('#entryCount').textContent = globalDocs.length;
  renderIssue({ docs: globalDocs });
  const entries = $('#entries');
  if (!globalDocs.length) {
    entries.innerHTML = '<div class="empty-state"><span>✿</span>첫 번째 인사를 남겨주세요.</div>';
    return;
  }
  const sortedDocs = [...globalDocs].sort((a, b) => (b.data().createdAt?.toMillis?.() || 0) - (a.data().createdAt?.toMillis?.() || 0));
  const children = new Map(); sortedDocs.filter((item) => item.data().parentId).forEach((item) => { const list = children.get(item.data().parentId) || []; list.push(item); children.set(item.data().parentId, list); });
  const orderedDocs = sortedDocs.filter((item) => !item.data().parentId).flatMap((item) => [item, ...(children.get(item.id) || [])]);
  entries.innerHTML = orderedDocs.map((item) => {
    const post = { ...item.data(), ...(entryOverrides.get(item.id) || {}) };
    const date = post.createdAt?.toDate ? post.createdAt.toDate() : null;
    const formatted = date ? new Intl.DateTimeFormat('ko-KR', { year:'numeric', month:'short', day:'numeric' }).format(date) : '방금 전';
    const profile = post.uid ? profileByUid.get(post.uid) : null;
    const avatarUrl = profile?.avatarData || post.avatarData || post.photoURL;
    const avatar = avatarUrl ? `<img src="${escapeHtml(avatarUrl)}" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover">` : '☺';
    const profileUrl = post.uid ? `./profile.html?uid=${encodeURIComponent(post.uid)}` : '#';
    const activity = post.profileUid ? `<div class="activity-line">${escapeHtml(post.displayName || '친구')}가 <a href="${profileUrl}" class="profile-name">${escapeHtml(post.profileDisplayName || '친구')}</a>에 게스트북에 게시함</div>` : `<div class="entry-meta"><a class="profile-name" href="${profileUrl}">${escapeHtml(post.displayName || '친구')}</a><time>${formatted}</time></div>`;
    const safeMessage = post.messageHtml ? sanitizeRichHtml(post.messageHtml) : escapeHtml(post.message || '');
    const own = currentUser?.uid === post.uid; const liked = (post.likedBy || []).includes(currentUser?.uid);
    const actions = currentUser ? `<div class="entry-actions"><button data-action="like" data-id="${item.id}">♡ ${post.likeCount || 0}</button>${own ? `<button data-action="edit" data-id="${item.id}">수정</button><button data-action="delete" data-id="${item.id}">삭제</button>` : ''}<button data-action="reply" data-id="${item.id}">답글</button></div>` : '';
    const replyForm = replyTargetId === item.id ? `<div class="inline-reply"><div class="reply-label">답글 작성</div><textarea class="inline-reply-input" data-reply-input="${item.id}" placeholder="답글을 입력해 주세요."></textarea><button class="reply-submit" data-reply-submit="${item.id}">답글 등록</button></div>` : '';
    return `<article class="entry${post.parentId ? ' entry-reply' : ''}"><a class="profile-link" href="${profileUrl}" aria-label="${escapeHtml(post.displayName || '친구')}님의 홈피 보기"><div class="avatar">${avatar}</div></a><div>${activity}${post.profileUid ? `<time class="activity-time">${formatted}</time>` : ''}<div class="entry-message">${safeMessage}</div>${actions}${replyForm}</div></article>`;
  }).join('');
}
document.addEventListener('click', async (event) => { const replyButton = event.target.closest('[data-action="reply"]'); if (replyButton) { replyTargetId = replyTargetId === replyButton.dataset.id ? null : replyButton.dataset.id; await renderEntries(); return; } const submit = event.target.closest('[data-reply-submit]'); if (submit && currentUser) { const input = document.querySelector(`[data-reply-input="${submit.dataset.replySubmit}"]`); const message = input?.value.trim(); if (!message) return; await addDoc(collection(db, 'guestbook'), { message, uid: currentUser.uid, parentId: submit.dataset.replySubmit, isSecret: false, displayName: currentUser.displayName || '친구', photoURL: currentUser.photoURL || '', createdAt: serverTimestamp() }); replyTargetId = null; loadedDocs = []; lastDoc = null; hasMoreEntries = true; await loadMoreEntries(); return; } const button = event.target.closest('[data-action]'); if (!button || !db || !currentUser) return; const ref = doc(db, 'guestbook', button.dataset.id); try { const data = { ...(loadedDocs.find((item) => item.id === button.dataset.id)?.data() || {}), ...(entryOverrides.get(button.dataset.id) || {}) }; if (button.dataset.action === 'like') { const likedBy = data.likedBy || []; const nextLikedBy = likedBy.includes(currentUser.uid) ? likedBy.filter((id) => id !== currentUser.uid) : [...likedBy, currentUser.uid]; const patch = { likedBy: nextLikedBy, likeCount: nextLikedBy.length }; entryOverrides.set(button.dataset.id, patch); await updateDoc(ref, patch); await renderEntries(); } else if (button.dataset.action === 'delete' && confirm('이 글을 삭제할까요?')) { await deleteDoc(ref); loadedDocs = loadedDocs.filter((item) => item.id !== button.dataset.id); await renderEntries(); } else if (button.dataset.action === 'edit') { const next = prompt('내용을 수정하세요.', data.message || ''); if (next?.trim()) { const patch = { message: next.trim() }; entryOverrides.set(button.dataset.id, patch); await updateDoc(ref, patch); await renderEntries(); } } } catch (error) { console.error(error); setNotice('방명록 작업에 실패했어요.'); } });

messageInput.addEventListener('input', updateSubmit);
loginButton.addEventListener('click', async () => {
  if (!auth) { setNotice('먼저 README의 Firebase 설정을 완료해 주세요.'); return; }
  try {
    if (currentUser) await signOut(auth);
    else await signInWithPopup(auth, new GoogleAuthProvider());
    setNotice('');
  } catch (error) {
    const messages = {
      'auth/popup-closed-by-user': '로그인이 취소되었어요.',
      'auth/cancelled-popup-request': '이미 진행 중인 로그인 창이 있어요.',
      'auth/popup-blocked': '브라우저가 로그인 팝업을 차단했어요. 팝업을 허용해 주세요.',
      'auth/configuration-not-found': 'Firebase에서 Google 로그인 설정을 찾지 못했어요. Authentication의 Google 제공업체를 사용 설정해 주세요.',
      'auth/unauthorized-domain': '현재 주소가 Firebase 승인 도메인에 없습니다. Authentication > Settings > 승인된 도메인에 추가해 주세요.',
      'auth/operation-not-allowed': 'Firebase Authentication에서 Google 로그인 제공업체가 꺼져 있어요.'
    };
    if (error.code !== 'auth/popup-closed-by-user') console.error(error);
    setNotice(messages[error.code] || '로그인에 실패했어요. Firebase 설정과 승인 도메인을 확인해 주세요.');
  }
});
submitButton.addEventListener('click', async () => {
  const message = messageInput.value.trim();
  if (!currentUser || !message || !db) return;
  submitButton.disabled = true;
  try {
    const newEntry = await addDoc(collection(db, 'guestbook'), { message, uid: currentUser.uid, isSecret: false, displayName: currentUser.displayName || '친구', photoURL: currentUser.photoURL || '', createdAt: serverTimestamp() });
    const savedEntry = await getDoc(newEntry);
    loadedDocs = [savedEntry, ...loadedDocs.filter((entry) => entry.id !== savedEntry.id)];
    await renderEntries();
    await setDoc(doc(db, 'users', currentUser.uid), { displayName: currentUser.displayName || '친구', photoURL: currentUser.photoURL || '', lastSeenAt: serverTimestamp() }, { merge: true });
    messageInput.value = '';
    updateSubmit();
    setNotice('다정한 인사를 남겼어요. 고마워요!');
  } catch (error) {
    console.error(error);
    setNotice('방명록을 저장하지 못했어요. Firestore 설정과 보안 규칙을 확인해 주세요.');
    updateSubmit();
  }
});

try {
  const { firebaseConfig } = await import('./firebase-config.js');
  if (!configIsReady(firebaseConfig)) throw new Error('Firebase config missing');
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      const profile = await loadProfile(db, getDoc, doc, user.uid); currentProfile = profile; cacheProfile(user.uid, profile);
    }
    updateComposer(user);
    if (user) await setDoc(doc(db, 'users', user.uid), { displayName: user.displayName || '친구', photoURL: user.photoURL || '', lastSeenAt: serverTimestamp() }, { merge: true });
  });
  const entries = $('#entries');
  const sentinel = document.createElement('div'); sentinel.className = 'loading-state'; sentinel.id = 'entriesSentinel';
  entries.after(sentinel);
  const observer = new IntersectionObserver((items) => { if (items.some((item) => item.isIntersecting)) loadMoreEntries(); }, { rootMargin: '300px' });
  observer.observe(sentinel);
  async function loadMoreEntries() {
    if (loadingEntries || !hasMoreEntries) return;
    loadingEntries = true;
    if (loadedDocs.length) sentinel.innerHTML = '<span class="loader"></span> 이야기를 더 불러오는 중이에요';
    try {
      let nextQuery = query(collection(db, 'guestbook'), where('isSecret', '==', false), orderBy('createdAt', 'desc'), limit(pageSize));
      if (lastDoc) nextQuery = query(collection(db, 'guestbook'), where('isSecret', '==', false), orderBy('createdAt', 'desc'), startAfter(lastDoc), limit(pageSize));
      const snapshot = await getDocs(nextQuery);
      loadedDocs.push(...snapshot.docs); lastDoc = snapshot.docs.at(-1) || lastDoc; hasMoreEntries = snapshot.docs.length === pageSize;
      await renderEntries();
      sentinel.textContent = '';
      if (!loadedDocs.length) sentinel.remove();
    } catch (error) {
      console.error(error);
      if (loadedDocs.length) sentinel.textContent = '방명록을 더 불러오지 못했어요.';
      else entries.innerHTML = '<div class="empty-state"><span>☁</span>방명록을 불러오지 못했어요. Firebase 설정을 확인해 주세요.</div>';
    } finally { loadingEntries = false; }
  }
  loadMoreEntries();
} catch {
  updateComposer(null);
  $('#entries').innerHTML = '<div class="empty-state"><span>✿</span>설정 후 첫 번째 인사를 기다릴게요.</div>';
  $('#entryCount').textContent = '0';
}

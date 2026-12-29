import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc, collection, addDoc, getDocs, getCountFromServer, query, where, orderBy, startAfter, limit, serverTimestamp, arrayUnion, arrayRemove } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { sanitizeRichHtml, richTextToPlain } from './editor.js';
import { loadProfile, cacheProfile } from './profile-store.js';

const $ = (selector) => document.querySelector(selector);
const uid = new URLSearchParams(location.search).get('uid');
let auth, db, currentUser, profileData = {}, publicDocs = [], privateDocs = [], publicCursor = null, privateCursor = null, loadingEntries = false, hasMoreEntries = true, replyTargetId = null;
const entryOverrides = new Map();
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
function compressImage(file) { return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onerror = reject; reader.onload = () => { const image = new Image(); image.onerror = reject; image.onload = () => { const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight)); const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(image.naturalWidth * scale)); canvas.height = Math.max(1, Math.round(image.naturalHeight * scale)); const context = canvas.getContext('2d'); context.drawImage(image, 0, 0, canvas.width, canvas.height); resolve(canvas.toDataURL('image/jpeg', 0.72)); }; image.src = reader.result; }; reader.readAsDataURL(file); }); }
window.jQuery('#messageInput').summernote({ height: 150, placeholder: '로그인하고 인사를 남겨보세요', toolbar: [['style', ['bold', 'italic', 'underline', 'clear']], ['para', ['ul', 'ol', 'paragraph']], ['insert', ['picture', 'video', 'link']], ['view', ['fullscreen', 'codeview']]], callbacks: { onImageUpload: async (files) => { const file = files?.[0]; if (!file || file.size > 5 * 1024 * 1024) { $('#notice').textContent='이미지는 5MB 이하만 첨부할 수 있어요.'; return; } try { const compressed = await compressImage(file); if (compressed.length > 700000) { $('#notice').textContent='압축 후에도 이미지가 너무 커요. 더 작은 이미지를 사용해 주세요.'; return; } window.jQuery('#messageInput').summernote('insertImage', compressed, '첨부 이미지'); } catch { $('#notice').textContent='이미지를 불러오지 못했어요.'; } } } });

function showProfile(data) {
  profileData = data;
  $('#displayName').textContent = data.displayName || 'weus friend';
  $('#bio').textContent = data.bio || '오늘의 마음을 천천히 적어둘게요.';
  $('#noteTitle').textContent = data.noteTitle || '작은 하루의 기록';
  $('#noteText').textContent = data.note || '아직 공개된 소개글이 없어요. 이 홈피의 주인에게 따뜻한 인사를 남겨보세요.';
  $('#sideQuote').textContent = data.bio || '우리의 하루가 여기서 만나요.';
  document.body.dataset.theme = data.theme || 'lavender';
  if (data.accent) document.documentElement.style.setProperty('--green', data.accent);
  const avatarUrl = data.avatarData || data.photoURL;
  if (avatarUrl) $('#avatar').innerHTML = `<img src="${escapeHtml(avatarUrl)}" alt="">`;
}
async function renderEntries() {
  const allDocs = [...publicDocs, ...privateDocs];
  $('#guestCount').textContent = allDocs.length;
  const posts = allDocs.sort((a, b) => {
    const aTime = a.data().createdAt?.toMillis?.() || 0;
    const bTime = b.data().createdAt?.toMillis?.() || 0;
    return bTime - aTime;
  });
  const childrenByParent = new Map();
  posts.filter((item) => item.data().parentId).forEach((item) => { const children = childrenByParent.get(item.data().parentId) || []; children.push(item); childrenByParent.set(item.data().parentId, children); });
  const flattenThread = (item) => [item, ...(childrenByParent.get(item.id) || []).sort((a, b) => (a.data().createdAt?.toMillis?.() || 0) - (b.data().createdAt?.toMillis?.() || 0)).flatMap(flattenThread)];
  const roots = posts.filter((item) => !item.data().parentId);
  const orderedPosts = roots.flatMap(flattenThread);
  const includedIds = new Set(orderedPosts.map((item) => item.id));
  orderedPosts.push(...posts.filter((item) => !includedIds.has(item.id)));
  const authorProfiles = new Map();
  await Promise.all([...new Set(posts.map((item) => item.data().uid).filter(Boolean))].map(async (authorUid) => authorProfiles.set(authorUid, await loadProfile(db, getDoc, doc, authorUid))));
  $('#entries').innerHTML = !posts.length ? '<div class="empty">아직 남겨진 인사가 없어요.</div>' : orderedPosts.map((item) => {
    const post = { ...item.data(), ...(entryOverrides.get(item.id) || {}) };
    const date = post.createdAt?.toDate ? new Intl.DateTimeFormat('ko-KR',{month:'short',day:'numeric'}).format(post.createdAt.toDate()) : '방금 전';
    const authorProfile = post.uid ? authorProfiles.get(post.uid) : null;
    const avatarUrl = authorProfile?.avatarData || post.avatarData || post.photoURL;
    const avatar = avatarUrl ? `<img src="${escapeHtml(avatarUrl)}" alt="">` : '☺';
    const hiddenMessage = post.isSecret && currentUser?.uid !== uid;
    const safeMessage = hiddenMessage ? '작성자가 비밀글로 남긴 인사예요.' : (post.messageHtml ? sanitizeRichHtml(post.messageHtml) : escapeHtml(post.message || ''));
    const own = currentUser?.uid === post.uid;
    const liked = (post.likedBy || []).includes(currentUser?.uid);
    const actions = currentUser ? `<div class="entry-actions"><button data-action="like" data-id="${item.id}">♡ ${post.likeCount || 0}</button>${own ? `<button data-action="edit" data-id="${item.id}">수정</button><button data-action="delete" data-id="${item.id}">삭제</button>` : ''}<button data-action="reply" data-id="${item.id}">답글</button></div>` : '';
    const target = post.parentId ? (posts.find((candidate) => candidate.id === post.parentId)?.data()?.displayName || post.replyToName || '친구') : '';
    const replyTag = target ? `<span class="reply-target">@${escapeHtml(target)}</span>` : '';
    const replyForm = replyTargetId === item.id ? `<div class="inline-reply"><div class="reply-label">${escapeHtml(post.displayName || '친구')}님에게 답글</div><textarea class="inline-reply-input" id="replyInput-${item.id}"></textarea><button class="save-button inline-reply-submit" data-id="${item.id}">답글 등록</button></div>` : '';
    const replyClass = post.parentId ? ' entry-reply' : '';
    return `<div class="entry${replyClass}" data-entry-id="${item.id}"><div class="entry-avatar">${avatar}</div><div><div class="entry-meta"><strong>${escapeHtml(post.displayName || '친구')}</strong>${post.isSecret ? '<span class="secret-badge">🔒 비밀글</span>' : ''}<time>${date}</time></div><div class="entry-rich-message">${replyTag}${hiddenMessage ? escapeHtml(safeMessage) : safeMessage}</div>${actions}${replyForm}</div></div>`;
  }).join('');
  if (replyTargetId) window.jQuery(`#replyInput-${replyTargetId}`).summernote({ height: 120, placeholder: '답글을 입력해 주세요.' });
}
document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-action]'); if (!button || !db || !currentUser) return;
  const entryId = button.dataset.id; const action = button.dataset.action; const ref = doc(db, 'guestbook', entryId);
  try {
    if (action === 'like') {
      const localEntry = [...publicDocs, ...privateDocs].find((item) => item.id === entryId); const data = { ...(localEntry?.data() || {}), ...(entryOverrides.get(entryId) || {}) }; const likedBy = data.likedBy || [];
      const nextLiked = !likedBy.includes(currentUser.uid); const nextLikedBy = nextLiked ? [...likedBy, currentUser.uid] : likedBy.filter((id) => id !== currentUser.uid); const nextLikeCount = Math.max(0, nextLikedBy.length);
      entryOverrides.set(entryId, { likedBy: nextLikedBy, likeCount: nextLikeCount }); await updateDoc(ref, nextLiked ? { likedBy: arrayUnion(currentUser.uid), likeCount: nextLikeCount } : { likedBy: arrayRemove(currentUser.uid), likeCount: nextLikeCount }); await renderEntries(); return;
    } else if (action === 'delete') { if (confirm('이 글을 삭제할까요?')) { await deleteDoc(ref); publicDocs = publicDocs.filter((item) => item.id !== entryId); privateDocs = privateDocs.filter((item) => item.id !== entryId); entryOverrides.delete(entryId); await renderEntries(); } return; }
    else if (action === 'edit') { const snapshot = await getDoc(ref); const next = prompt('내용을 수정하세요.', snapshot.data()?.message || ''); if (next?.trim()) { await updateDoc(ref, { message: next.trim(), messageHtml: escapeHtml(next.trim()) }); entryOverrides.set(entryId, { message: next.trim(), messageHtml: escapeHtml(next.trim()) }); await renderEntries(); } return; }
    else if (action === 'reply') { replyTargetId = replyTargetId === entryId ? null : entryId; await renderEntries(); return; }
    subscribeEntries();
  } catch (error) { console.error(error); $('#notice').textContent = '방명록 작업에 실패했어요.'; }
});
function updateForm() { const ready = Boolean(currentUser && richTextToPlain(window.jQuery('#messageInput').summernote('code'))); $('#submitButton').disabled = !ready; $('#submitButton').classList.toggle('ready', ready); }
async function loadVisitorStats() {
  if (!db || !uid) return;
  const visitorCollection = collection(db, 'profileVisits', uid, 'visitors');
  try {
    const total = await getCountFromServer(visitorCollection);
    $('#visitCount').textContent = total.data().count;
    const dateKey = new Intl.DateTimeFormat('en-CA').format(new Date());
    const today = await getCountFromServer(query(visitorCollection, where('dateKey', '==', dateKey)));
    $('#todayVisitCount').textContent = today.data().count;
    const recent = await getDocs(query(visitorCollection, orderBy('visitedAt', 'desc'), limit(6)));
    $('#recentVisitors').innerHTML = recent.empty ? '<small>아직 방문자가 없어요.</small>' : recent.docs.map((item) => { const visitor=item.data(); const avatar=visitor.photoURL ? `<img src="${escapeHtml(visitor.photoURL)}" alt="">` : '☺'; return `<div class="recent-visitor"><span class="recent-avatar">${avatar}</span><span>${escapeHtml(visitor.displayName || '친구')}</span></div>`; }).join('');
  } catch (error) { console.error(error); }
}
async function recordVisit(user) {
  if (!user || user.uid === uid || !db) return;
  const dateKey = new Intl.DateTimeFormat('en-CA').format(new Date());
  const visitStorageKey = `weus:visit:${uid}:${user.uid}:${dateKey}`;
  try { if (localStorage.getItem(visitStorageKey) === '1') return; } catch { /* 저장소를 사용할 수 없는 환경에서는 Firestore 중복 방지를 사용합니다. */ }
  const visitId = `${user.uid}_${dateKey}`;
  await setDoc(doc(db, 'profileVisits', uid, 'visitors', visitId), { visitorUid: user.uid, displayName: user.displayName || '친구', photoURL: user.photoURL || '', dateKey, visitedAt: serverTimestamp() }, { merge: true });
  try { localStorage.setItem(visitStorageKey, '1'); } catch { /* Firestore 기록은 이미 완료되었습니다. */ }
}
function subscribeEntries() {
  publicDocs = []; privateDocs = []; publicCursor = null; privateCursor = null; hasMoreEntries = true;
  $('#entries').innerHTML = '<div class="loading">이야기를 불러오는 중이에요</div>';
  const sentinel = document.createElement('div'); sentinel.className = 'loading'; sentinel.id = 'entriesSentinel'; $('#entries').after(sentinel);
  if (!window.guestbookObserver) window.guestbookObserver = new IntersectionObserver((items) => { if (items.some((item) => item.isIntersecting)) loadMoreEntries(); }, { rootMargin: '300px' });
  window.guestbookObserver.disconnect(); window.guestbookObserver.observe(sentinel);
  loadMoreEntries();
}

async function loadMoreEntries() {
  if (loadingEntries || !hasMoreEntries) return;
  loadingEntries = true;
  const sentinel = $('#entriesSentinel'); if (sentinel && (publicDocs.length || privateDocs.length)) sentinel.textContent = '이야기를 더 불러오는 중이에요';
  try {
    const pageSize = 10;
    const requests = [];
    const publicQuery = query(collection(db,'guestbook'),where('profileUid','==',uid),where('isSecret','==',false),orderBy('createdAt','desc'),...(publicCursor ? [startAfter(publicCursor)] : []),limit(pageSize));
    requests.push(getDocs(publicQuery));
    if (currentUser?.uid === uid) {
      const privateQuery = query(collection(db,'guestbook'),where('profileUid','==',uid),where('isSecret','==',true),orderBy('createdAt','desc'),...(privateCursor ? [startAfter(privateCursor)] : []),limit(pageSize));
      requests.push(getDocs(privateQuery));
    }
    const [publicPage, privatePage] = await Promise.all(requests);
    publicDocs.push(...publicPage.docs); publicCursor = publicPage.docs.at(-1) || publicCursor;
    if (privatePage) { privateDocs.push(...privatePage.docs); privateCursor = privatePage.docs.at(-1) || privateCursor; }
    hasMoreEntries = publicPage.docs.length === pageSize || Boolean(privatePage && privatePage.docs.length === pageSize);
    await renderEntries();
    if (sentinel) sentinel.textContent = '';
  } catch (error) {
    console.error(error);
    if (publicDocs.length || privateDocs.length) { if (sentinel) sentinel.textContent = '방명록을 더 불러오지 못했어요.'; }
    else $('#entries').innerHTML = '<div class="empty">방명록을 불러오지 못했어요.</div>';
  }
  finally { loadingEntries = false; }
}

window.jQuery('#messageInput').on('summernote.change', updateForm);
document.addEventListener('click', async (event) => { const button = event.target.closest('.inline-reply-submit'); if (!button || !currentUser || !db) return; const editor = window.jQuery(`#replyInput-${button.dataset.id}`); const messageHtml = sanitizeRichHtml(editor.summernote('code')); const message = richTextToPlain(messageHtml); if (!message) return; try { const parent = await getDoc(doc(db, 'guestbook', button.dataset.id)); await addDoc(collection(db,'guestbook'), {message, messageHtml, uid: currentUser.uid, profileUid: uid, parentId: button.dataset.id, replyToName: parent.data()?.displayName || '친구', profileDisplayName: profileData.displayName || '친구', isSecret: false, displayName: currentUser.displayName || '친구', photoURL: currentUser.photoURL || '', createdAt: serverTimestamp()}); replyTargetId = null; subscribeEntries(); } catch (error) { console.error(error); } });
$('#submitButton').addEventListener('click', async () => { const messageHtml = sanitizeRichHtml(window.jQuery('#messageInput').summernote('code')); const message = richTextToPlain(messageHtml); if (!currentUser || !message) return; try { await addDoc(collection(db,'guestbook'), {message, messageHtml, uid: currentUser.uid, profileUid: uid, profileDisplayName: profileData.displayName || '친구', isSecret: $('#secretInput').checked, displayName: currentUser.displayName || '친구', photoURL: currentUser.photoURL || '', createdAt: serverTimestamp()}); window.jQuery('#messageInput').summernote('reset'); $('#secretInput').checked=false; updateForm(); $('#notice').textContent='인사를 남겼어요.'; subscribeEntries(); } catch (error) { console.error(error); $('#notice').textContent='저장하지 못했어요.'; } });
$('#editButton').addEventListener('click', () => { pendingAvatar=''; $('#avatarInput').value=''; $('#bioInput').value=profileData.bio || ''; $('#noteTitleInput').value=profileData.noteTitle || ''; $('#noteInput').value=profileData.note || ''; $('#themeInput').value=profileData.theme || 'lavender'; $('#accentInput').value=profileData.accent || '#6558d3'; $('#editDialog').showModal(); });
$('#avatarInput').addEventListener('change', async (event) => { const file=event.target.files?.[0]; if (!file) return; if (file.size > 5 * 1024 * 1024) { $('#notice').textContent='프로필 이미지는 5MB 이하만 등록할 수 있어요.'; return; } try { pendingAvatar=await compressImage(file); if (pendingAvatar.length > 500000) { pendingAvatar=''; $('#notice').textContent='이미지가 너무 커요. 더 작은 이미지를 사용해 주세요.'; } } catch { $('#notice').textContent='이미지를 불러오지 못했어요.'; } });
$('#editForm').addEventListener('submit', async () => { if (!currentUser || currentUser.uid !== uid) return; const update={bio:$('#bioInput').value.trim(),noteTitle:$('#noteTitleInput').value.trim(),note:$('#noteInput').value.trim(),theme:$('#themeInput').value,accent:$('#accentInput').value,updatedAt:serverTimestamp()}; if (pendingAvatar) update.avatarData=pendingAvatar; await setDoc(doc(db,'users',uid),update,{merge:true}); const nextProfile={...profileData,...update}; cacheProfile(uid,nextProfile); showProfile(nextProfile); });
$('#profileLogin').addEventListener('click', async () => { if (currentUser) return; try { await signInWithPopup(auth, new GoogleAuthProvider()); } catch (error) { if (error.code !== 'auth/popup-closed-by-user') console.error(error); } });

try {
  const { firebaseConfig } = await import('./firebase-config.js'); const app=initializeApp(firebaseConfig); auth=getAuth(app); db=getFirestore(app);
  if (!uid) throw new Error('profile uid missing');
  const profile=await getDoc(doc(db,'users',uid)); showProfile(profile.exists()?profile.data():{});
  onAuthStateChanged(auth, async (user) => { currentUser=user; const owner=user?.uid===uid; $('#editButton').hidden=!owner; $('#profileLogin').hidden=Boolean(user); window.jQuery('#messageInput').summernote(user ? 'enable' : 'disable'); subscribeEntries(); updateForm(); await recordVisit(user); await loadVisitorStats(); });
} catch (error) { console.error(error); $('#displayName').textContent='홈피를 찾을 수 없어요'; $('#bio').textContent='주소가 올바른지 확인해 주세요.'; }

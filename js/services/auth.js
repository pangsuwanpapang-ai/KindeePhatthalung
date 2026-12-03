// ===== auth.js: ระบบสมาชิก (Firebase Auth) และรีวิว (Firestore) =====
// users/{uid}       : โปรไฟล์ + ข้อมูลส่วนตัว อ่าน/เขียนได้เฉพาะเจ้าของ
// reviews/{sid_uid} : รีวิว {sid, uid, u(ชื่อ), av, s(ดาว), t(ข้อความ), d(เวลา)} ทุกคนอ่านได้
// ถ้า js/firebase-config.js ยังเป็น null: ระบบสมาชิก/รีวิวปิดไว้ แต่เว็บใช้งานได้ปกติ

const MEMBER_ON = !!window.FIREBASE_CONFIG;
const FB_VER = "10.12.2";
let FB = null;
let AUTH_READY = !MEMBER_ON;
let REVS_READY = !MEMBER_ON;
let PENDING_NAME = null;

function loadScript(src) {
  return new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = () => no(new Error("โหลดไม่ได้: " + src));
    document.head.appendChild(s);
  });
}

async function initFirebase() {
  if (!MEMBER_ON) return;
  try {
    const base = `https://www.gstatic.com/firebasejs/${FB_VER}/`;
    await loadScript(base + "firebase-app-compat.js");
    await Promise.all([loadScript(base + "firebase-auth-compat.js"), loadScript(base + "firebase-firestore-compat.js")]);
    firebase.initializeApp(window.FIREBASE_CONFIG);
    FB = { auth: firebase.auth(), db: firebase.firestore() };
    FB.auth.languageCode = "th";

    FB.db.collection("reviews").onSnapshot(s => {
      revs = s.docs.map(d => ({ ...d.data(), id: d.id }));
      REVS_READY = true; refresh();
      if (user) checkBadges();
    }, e => { console.warn("reviews", e); REVS_READY = true; refresh() });

    FB.auth.onAuthStateChanged(async u => {
      try { user = u ? await loadUserDoc(u) : null }
      catch (e) { console.error(e); user = null; toast("โหลดโปรไฟล์ไม่สำเร็จ: " + authErr(e)) }
      AUTH_READY = true;
      if (user) await mergeLocalLikes();
      if (user) await gameLogin();
      if (user && ROUTE.name == "login") go(AFTER_LOGIN || "me");
      else { renderChrome(); refresh() }
    });
  } catch (e) {
    console.error(e); FB = null; AUTH_READY = REVS_READY = true;
    toast("เชื่อมต่อระบบสมาชิกไม่สำเร็จ ลองรีเฟรชหน้าอีกครั้ง");
    renderChrome(); refresh();
  }
}

// อ่านโปรไฟล์ ถ้ายังไม่มี (สมัครใหม่ / Google ครั้งแรก) ให้สร้าง
async function loadUserDoc(u) {
  const ref = FB.db.collection("users").doc(u.uid);
  const snap = await ref.get();
  let d = snap.exists ? snap.data() : null;
  if (!d) {
    const name = (PENDING_NAME || u.displayName || (u.email || "").split("@")[0] || "สมาชิก").slice(0, 40);
    d = { name, bio: "", av: "😋", likes: [], created: Date.now() };
    await ref.set(d);
  }
  PENDING_NAME = null;
  return { uid: u.uid, email: u.email, google: u.providerData.some(p => p.providerId == "google.com"), ...d };
}

// ร้านที่กดถูกใจไว้ตอนยังไม่ล็อกอิน → ย้ายเข้าบัญชี
async function mergeLocalLikes() {
  const add = localLikes.filter(id => !(user.likes || []).includes(id));
  if (!add.length) return;
  try {
    await FB.db.collection("users").doc(user.uid).update({ likes: firebase.firestore.FieldValue.arrayUnion(...add) });
    user.likes = [...(user.likes || []), ...add];
    localLikes = []; sv("likes", []);
  } catch (e) { console.warn(e) }
}

function authErr(e) {
  const m = {
    "auth/invalid-email": "รูปแบบอีเมลไม่ถูกต้อง",
    "auth/email-already-in-use": "อีเมลนี้สมัครไว้แล้ว ลองเข้าสู่ระบบแทน",
    "auth/weak-password": "รหัสผ่านสั้นเกินไป (อย่างน้อย 8 ตัว)",
    "auth/invalid-credential": "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
    "auth/invalid-login-credentials": "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
    "auth/user-not-found": "ไม่พบบัญชีที่ใช้อีเมลนี้",
    "auth/wrong-password": "รหัสผ่านไม่ถูกต้อง",
    "auth/too-many-requests": "ลองหลายครั้งเกินไป กรุณารอสักครู่",
    "auth/popup-closed-by-user": "ปิดหน้าต่างก่อนเข้าสู่ระบบเสร็จ",
    "auth/cancelled-popup-request": "ปิดหน้าต่างก่อนเข้าสู่ระบบเสร็จ",
    "auth/popup-blocked": "เบราว์เซอร์บล็อกป๊อปอัป กรุณาอนุญาตแล้วลองใหม่",
    "auth/network-request-failed": "เชื่อมต่ออินเทอร์เน็ตไม่ได้",
    "auth/operation-not-allowed": "ยังไม่ได้เปิดวิธีเข้าสู่ระบบนี้",
    "auth/unauthorized-domain": "โดเมนนี้ยังไม่ได้รับอนุญาตใน Firebase",
    "auth/requires-recent-login": "กรุณาออกจากระบบแล้วเข้าใหม่ก่อน",
    "permission-denied": "ไม่มีสิทธิ์ทำรายการนี้"
  };
  return m[e && e.code] || (e && e.message) || String(e);
}

async function signUp(name, email, pw) {
  PENDING_NAME = name;
  try { await FB.auth.createUserWithEmailAndPassword(email, pw) } catch (e) { PENDING_NAME = null; throw e }
}
const signIn = (email, pw) => FB.auth.signInWithEmailAndPassword(email, pw);
const signInGoogle = () => FB.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
const resetPw = email => FB.auth.sendPasswordResetEmail(email);
async function signOut() { await FB.auth.signOut(); toast("ออกจากระบบแล้ว"); go("") }

async function updateMe(data) {
  await FB.db.collection("users").doc(user.uid).update(data);
  Object.assign(user, data);
}

// ชื่อ/รูปในรีวิวเก่าของตัวเองเปลี่ยนตามโปรไฟล์
async function syncMyReviews(data) {
  const s = await FB.db.collection("reviews").where("uid", "==", user.uid).get();
  if (s.empty) return;
  const b = FB.db.batch();
  s.docs.forEach(d => b.update(d.ref, data));
  await b.commit();
}

// รูปในรีวิวเก็บเฉพาะอีโมจิ (รูปอัปโหลดใหญ่เกินไป)
const revAv = () => String(user.av || "").startsWith("data:") ? "📷" : (user.av || "😋");
const saveReview = (sid, s, t) => FB.db.collection("reviews").doc(`${sid}_${user.uid}`).set({ sid, uid: user.uid, u: user.name, av: revAv(), s, t, d: Date.now() });
async function deleteReview(sid) {
  await FB.db.collection("reviews").doc(`${sid}_${user.uid}`).delete();
  try { await FB.db.collection("photos").doc(`${sid}_${user.uid}`).delete() } catch (e) { }
  if (PHOTOS[sid]) PHOTOS[sid] = PHOTOS[sid].filter(p => p.uid != user.uid);
}

// ===== รูปจากรีวิว: เก็บแยกในคอลเลกชัน photos (id = รหัสร้าน_uid) โหลดเฉพาะตอนเปิดหน้าร้าน =====
async function loadPhotos(sid) {
  if (!FB || PHOTOS[sid] !== undefined) return;
  PHOTOS[sid] = null;
  try {
    const q = await FB.db.collection("photos").where("sid", "==", sid).get();
    PHOTOS[sid] = q.docs.map(d => d.data()).filter(p => Array.isArray(p.ph)).sort((a, b) => b.d - a.d);
  } catch (e) { console.warn("photos", e); PHOTOS[sid] = [] }
  if (ROUTE.name == "shop" && ROUTE.id == sid) refresh();
}

async function saveReviewPhotos(sid, ph) {
  const doc = { sid, uid: user.uid, ph, d: Date.now() };
  await FB.db.collection("photos").doc(`${sid}_${user.uid}`).set(doc);
  PHOTOS[sid] = [doc, ...(PHOTOS[sid] || []).filter(p => p.uid != user.uid)];
}

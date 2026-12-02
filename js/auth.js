// ===== ระบบสมาชิก (Firebase Auth) และข้อมูลที่แชร์ร่วมกัน (Firestore) =====
// users/{uid}   : โปรไฟล์ {name, bio, av, likes, created} อ่าน/เขียนได้เฉพาะเจ้าของ
// reviews/{sid_uid} : รีวิว {sid, uid, u(ชื่อ), s(ดาว), t(ข้อความ), d(เวลา)} ทุกคนอ่านได้

const MEMBER_ON = !!window.FIREBASE_CONFIG;
const FB_VER = "10.12.2";
let FB = null;            // {auth, db} เมื่อเชื่อมต่อสำเร็จ
let AUTH_READY = !MEMBER_ON;
let PENDING_NAME = null;  // ชื่อที่กรอกตอนสมัคร (ใช้สร้างโปรไฟล์)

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

    // รีวิวทั้งหมด (อัปเดตสดเมื่อมีคนรีวิว)
    FB.db.collection("reviews").onSnapshot(s => { revs = s.docs.map(d => ({ ...d.data(), id: d.id })); softRender() }, e => console.warn("reviews", e));

    FB.auth.onAuthStateChanged(async u => {
      try { user = u ? await loadUserDoc(u) : null }
      catch (e) { console.error(e); user = null; toast("โหลดโปรไฟล์ไม่สำเร็จ: " + authErr(e)) }
      likes = user ? (user.likes || []) : [];
      AUTH_READY = true;
      if (user && V == "auth") go(AFTER.v, AFTER.x); else render();
    });
  } catch (e) {
    console.error(e); FB = null; AUTH_READY = true;
    toast("เชื่อมต่อระบบสมาชิกไม่สำเร็จ ลองรีเฟรชหน้าอีกครั้ง");
    render();
  }
}

// อ่านโปรไฟล์ ถ้ายังไม่มี (สมัครใหม่ / เข้าด้วย Google ครั้งแรก) ให้สร้าง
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

const userRef = () => FB.db.collection("users").doc(user.uid);

// วาดหน้าใหม่ แต่ไม่ทับช่องที่ผู้ใช้กำลังพิมพ์อยู่
function softRender() {
  const a = document.activeElement;
  if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.value) return;
  render();
}

// ข้อความ error ภาษาไทย
function authErr(e) {
  const m = {
    "auth/invalid-email": "รูปแบบอีเมลไม่ถูกต้อง",
    "auth/email-already-in-use": "อีเมลนี้สมัครสมาชิกไว้แล้ว ลองเข้าสู่ระบบแทน",
    "auth/weak-password": "รหัสผ่านสั้นเกินไป (อย่างน้อย 8 ตัว)",
    "auth/invalid-credential": "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
    "auth/invalid-login-credentials": "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
    "auth/user-not-found": "ไม่พบบัญชีที่ใช้อีเมลนี้",
    "auth/wrong-password": "รหัสผ่านไม่ถูกต้อง",
    "auth/too-many-requests": "ลองผิดหลายครั้งเกินไป กรุณารอสักครู่แล้วลองใหม่",
    "auth/popup-closed-by-user": "ปิดหน้าต่างเข้าสู่ระบบก่อนเสร็จ",
    "auth/cancelled-popup-request": "ปิดหน้าต่างเข้าสู่ระบบก่อนเสร็จ",
    "auth/popup-blocked": "เบราว์เซอร์บล็อกหน้าต่างเข้าสู่ระบบ กรุณาอนุญาตป๊อปอัป",
    "auth/network-request-failed": "เชื่อมต่ออินเทอร์เน็ตไม่ได้",
    "auth/operation-not-allowed": "ยังไม่ได้เปิดวิธีเข้าสู่ระบบนี้ใน Firebase",
    "auth/unauthorized-domain": "โดเมนนี้ยังไม่ได้รับอนุญาตใน Firebase",
    "auth/requires-recent-login": "กรุณาออกจากระบบแล้วเข้าใหม่ก่อนทำรายการนี้",
    "permission-denied": "ไม่มีสิทธิ์ทำรายการนี้"
  };
  return m[e && e.code] || (e && e.message) || String(e);
}

// ===== การกระทำของสมาชิก =====
async function signUp(name, email, pw) {
  PENDING_NAME = name;
  try { await FB.auth.createUserWithEmailAndPassword(email, pw) }
  catch (e) { PENDING_NAME = null; throw e }
}
const signIn = (email, pw) => FB.auth.signInWithEmailAndPassword(email, pw);
const signInGoogle = () => FB.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
const resetPw = email => FB.auth.sendPasswordResetEmail(email);
function signOut() { FB.auth.signOut(); go("home") }

async function updateMe(data) {
  await userRef().update(data);
  Object.assign(user, data);
}

// เปลี่ยนชื่อในรีวิวเก่าของตัวเองด้วย
async function renameMyReviews(name) {
  const s = await FB.db.collection("reviews").where("uid", "==", user.uid).get();
  if (s.empty) return;
  const b = FB.db.batch();
  s.docs.forEach(d => b.update(d.ref, { u: name }));
  await b.commit();
}

const saveReview = (sid, s, t) => FB.db.collection("reviews").doc(`${sid}_${user.uid}`).set({ sid, uid: user.uid, u: user.name, s, t, d: Date.now() });
const deleteReview = sid => FB.db.collection("reviews").doc(`${sid}_${user.uid}`).delete();

// ===== store.js: ข้อมูลร้าน คะแนนรีวิว ร้านที่ถูกใจ และร้านที่เพิ่งดู =====

// เนื้อหาจาก data/content.js (แก้ผ่านหลังบ้าน)
const CONTENT = window.SITE || {};
const SHOPS   = CONTENT.shops  || [];
const CAT_IMG = CONTENT.catImg || {};
const NEWS    = CONTENT.news   || [];
const VIDEOS  = CONTENT.videos || [];
const HERO    = { imgs: [], tint: "mid", ...(CONTENT.hero || {}) }; // รูปพื้นหลังแถบหัวหน้าแรก (สไลด์ได้หลายรูป)
const PLAY    = { wheel: "", fortune: "", tint: "mid", ...(CONTENT.play || {}) }; // รูปพื้นหลังการ์ดวงล้อ/เซียมซีหน้าแรก
// ส่วนต่อท้ายการ์ดที่มีรูปพื้นหลัง: [คลาสเพิ่ม, แท็กรูป]
const playBg = k => PLAY[k] ? [` has-img tint-${esc(PLAY.tint)}`, `<div class="pbg" style="background-image:url('${esc(PLAY[k])}')"></div>`] : ["", ""];

// ทำความสะอาดข้อความของร้าน และเตรียมแกลเลอรี
SHOPS.forEach(s => { ["name", "sub", "addr", "near", "hours", "price", "desc"].forEach(k => s[k] = cleanTxt(s[k])); if (!/\d{3}/.test(s.tel || "")) s.tel = null;
  /* ลิงก์แผนที่ที่วางผิดช่อง: ลิงก์ในช่องที่อยู่ → ย้ายไปช่องลิงก์, ข้อความในช่องลิงก์ → ย้ายไปช่องที่อยู่ */
  if (/^https?:\/\//.test(s.addr || "")) { if (!s.loc || !/^https?:\/\//.test(s.loc)) { const t = s.loc; s.loc = s.addr; s.addr = t || null } else s.addr = null }
  if (s.loc && !/^https?:\/\//.test(s.loc) && !/^\s*-?\d{1,2}\.\d+\s*,\s*-?\d{1,3}\.\d+\s*$/.test(s.loc)) { if (!s.addr) s.addr = s.loc; s.loc = null } /* เบอร์ "-" หรือไม่มีตัวเลข = ไม่มีเบอร์ */ s.gallery = (s.gallery || []).filter(g => g && g.src) });

const shopById = id => SHOPS.find(s => s.id == id);
const shopImg = s => s && s.img || null;

// ล้างข้อมูลระบบเก่า
["kd_shops", "kd_img", "kd_catimg", "kd_gone", "kd_user", "kd_rev", "kd_like", "kd_theme"].forEach(k => { try { localStorage.removeItem(k) } catch (e) { } });

// ===== สมาชิกและรีวิว (เติมโดย services/auth.js) =====
let user = null;   // สมาชิกที่ล็อกอินอยู่
let revs = [];     // รีวิวทั้งหมด
const PHOTOS = {}; // รูปจากรีวิว แยกตามร้าน: PHOTOS[sid] = [{uid, ph:[dataURL]}] (undefined = ยังไม่โหลด, null = กำลังโหลด)

const shopRevs = id => revs.filter(r => r.sid == id).sort((a, b) => b.d - a.d);
function avg(id) { const r = revs.filter(x => x.sid == id); return r.length ? r.reduce((a, b) => a + b.s, 0) / r.length : 0 }
const revCount = id => revs.filter(x => x.sid == id).length;
const myReview = id => user && revs.find(r => r.sid == id && r.uid == user.uid);
function ratingHTML(id, short) {
  const a = avg(id), n = revCount(id);
  return n ? `<span class="rate">★ ${a.toFixed(1)}${short ? "" : ` <span class="n">(${n})</span>`}</span>` : `<span class="mut">ยังไม่มีรีวิว</span>`;
}

// ===== ร้านที่ถูกใจ =====
// ยังไม่ล็อกอิน: เก็บในเครื่อง / ล็อกอินแล้ว: เก็บในบัญชี
let localLikes = ld("likes", []);
const likeList = () => user ? (user.likes || []) : localLikes;
const isLiked = id => likeList().includes(id);

async function toggleLike(id, btn) {
  const on = !isLiked(id);
  if (user && FB) {
    try {
      await FB.db.collection("users").doc(user.uid).update({ likes: firebase.firestore.FieldValue[on ? "arrayUnion" : "arrayRemove"](id) });
      user.likes = on ? [...(user.likes || []), id] : user.likes.filter(x => x != id);
    } catch (e) { toast("บันทึกไม่สำเร็จ: " + authErr(e)); return }
  } else {
    localLikes = on ? [...localLikes, id] : localLikes.filter(x => x != id);
    sv("likes", localLikes);
  }
  if (btn) { btn.classList.toggle("on", on); btn.textContent = on ? "❤️" : "🤍"; btn.setAttribute("aria-pressed", on) }
  toast(on ? "❤️ เก็บไว้ในร้านที่ถูกใจแล้ว" : "เอาออกจากร้านที่ถูกใจแล้ว");
  if (!btn) refresh();
}

// ===== ร้านที่เพิ่งดู =====
let recent = ld("recent", []);
function addRecent(id) { recent = [id, ...recent.filter(x => x != id)].slice(0, 10); sv("recent", recent) }

// ===== จัดอันดับ =====
// ร้านเด่น: คะแนนรีวิว > ความครบของข้อมูล
const infoScore = s => ["addr", "tel", "hours", "price", "desc", "img"].filter(k => s[k]).length;
const ranked = () => [...SHOPS].sort((a, b) => (avg(b.id) * 2 + revCount(b.id) * .1 + infoScore(b) * .3) - (avg(a.id) * 2 + revCount(a.id) * .1 + infoScore(a) * .3));
// ร้านแนะนำประจำวัน (เปลี่ยนทุกวัน)
function shopOfDay() {
  if (!SHOPS.length) return null;
  const d = new Date(), n = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate();
  return SHOPS[n % SHOPS.length];
}

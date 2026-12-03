// ===== router.js: เปลี่ยนหน้าด้วยลิงก์ #/... (แชร์ลิงก์ร้านได้ตรง ๆ) =====
//   #/                หน้าแรก
//   #/explore?cat=..  ค้นหาร้าน
//   #/shop/3          หน้าร้าน
//   #/random          สุ่มร้าน
//   #/play            เกมน้องกินดีหิวมาก
//   #/news  #/videos  ข่าว / คลิป
//   #/me  #/login     โปรไฟล์ / เข้าสู่ระบบ

let ROUTE = { name: "", id: null, q: new URLSearchParams() };
let AFTER_LOGIN = null;
var afterRender = null; // ฟังก์ชันที่หน้าตั้งไว้ให้รันหลังวาดเสร็จ (เช่น ผูกตัวกรอง)

const ROUTES = {
  "": [() => homePage(), "หน้าแรก"],
  explore: [() => explorePage(), "ค้นหาร้าน"],
  shop: [() => shopPage(ROUTE.id), "ร้าน"],
  random: [() => randomPage(), "สุ่มร้าน"],
  play: [() => playPage(), "เกมน้องกินดีหิวมาก"],
  news: [() => ROUTE.id != null ? newsDetail(ROUTE.id) : newsPage(), "ข่าวสาร"],
  videos: [() => videosPage(), "พาไปกิน"],
  me: [() => mePage(), "โปรไฟล์"],
  login: [() => loginPage(), "เข้าสู่ระบบ"]
};
// ลิงก์จากเวอร์ชันเก่า
const LEGACY = { home: "", list: "explore", prof: "me", auth: "login", vid: "videos" };

function parseRoute() {
  let h = location.hash.replace(/^#\/?/, "");
  if (LEGACY[h] !== undefined) h = LEGACY[h];
  const [p, qs] = h.split("?"), parts = p.split("/");
  return { name: ROUTES[parts[0]] ? parts[0] : "", id: parts[1] ? decodeURIComponent(parts[1]) : null, q: new URLSearchParams(qs || "") };
}

const link = path => "#/" + path;
function go(path) {
  if (location.hash == link(path)) { route(); return }
  location.hash = link(path);
}
// ต้องเข้าสู่ระบบก่อน แล้วกลับมาที่ path
function needLogin(path) {
  if (!MEMBER_ON) { toast("ระบบสมาชิกกำลังจะเปิดเร็ว ๆ นี้"); return }
  AFTER_LOGIN = path ?? routePath();
  go("login");
}
const routePath = () => location.hash.replace(/^#\/?/, "");

function route() {
  ROUTE = parseRoute();
  renderChrome();
  renderView();
  scrollTo({ top: 0, behavior: "instant" in document.documentElement.style ? "instant" : "auto" });
}

function renderView() {
  const r = ROUTES[ROUTE.name];
  $("#view").innerHTML = r[0]();
  const nw = ROUTE.name == "news" && ROUTE.id != null && newsByKey(ROUTE.id);
  document.title = (ROUTE.name == "shop" && shopById(ROUTE.id) ? shopById(ROUTE.id).name : nw ? nw.t : r[1]) + " · กินไหนดี พัทลุง";
  if (afterRender) { const f = afterRender; afterRender = null; f() }
}

// วาดหน้าปัจจุบันใหม่ (เมื่อข้อมูลเปลี่ยน) โดยเก็บค่าที่ผู้ใช้พิมพ์ค้างไว้และตำแหน่งเลื่อน
function refresh() {
  if (!$("#view")) return;
  if (ROUTE.name == "random" && RD.spinning) return; // อย่าวาดทับตอนกำลังหมุน
  if (ROUTE.name == "play") return; // หน้าเกมจัดการหน้าจอเอง
  const keep = {}, a = document.activeElement, y = scrollY;
  $$("#view input[id], #view textarea[id], #view select[id]").forEach(e => { if (e.type != "file") keep[e.id] = e.type == "checkbox" ? e.checked : e.value });
  const focus = a && a.id && keep[a.id] !== undefined ? [a.id, a.selectionStart, a.selectionEnd] : null;
  renderView();
  for (const id in keep) { const e = document.getElementById(id); if (e) e.type == "checkbox" ? e.checked = keep[id] : e.value = keep[id] }
  if (focus) { const e = document.getElementById(focus[0]); if (e) { e.focus(); try { e.setSelectionRange(focus[1], focus[2]) } catch (x) { } } }
  scrollTo(0, y);
}

addEventListener("hashchange", route);

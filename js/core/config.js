// ===== config.js: ค่าคงที่ของเว็บ (ใช้ร่วมกับหลังบ้าน) =====

// หมวดหมู่: [อีโมจิ, ชื่อ, สีประจำหมวด]
const CATS = {
  cafe:    ["☕", "คาเฟ่", "#c98b6b"],
  order:   ["🍳", "อาหารตามสั่ง", "#ff9a5c"],
  shabu:   ["🍲", "ชาบู / หมูกระทะ", "#ff6b8a"],
  noodle:  ["🍜", "ก๋วยเตี๋ยว", "#f2b33d"],
  general: ["🍛", "ร้านอาหารทั่วไป", "#3cbfa0"]
};

// ประเภทย่อยของแต่ละหมวด (ใช้กรองในหน้าค้นหา)
const SUBS = {
  cafe:    ["กาแฟ", "ชา", "ขนม", "ถ่ายรูป"],
  order:   ["ตามสั่ง", "ข้าวผัด", "กระเพรา"],
  shabu:   ["ชาบู", "หมูกระทะ", "บุฟเฟ่ต์", "ปิ้งย่าง"],
  noodle:  ["เรือ", "ต้มยำ", "น้ำ", "หมี่"],
  general: ["อาหารใต้", "เจ", "วีแกน", "ข้าวแกง"]
};

// พื้นหลังของหมวด (เมื่อไม่มีรูป) — หลังบ้านก็ใช้
const CG = Object.fromEntries(Object.entries(CATS).map(([k, c]) => [k, `linear-gradient(135deg,${c[2]},${c[2]}aa)`]));
const catBg = k => CATS[k] ? `linear-gradient(135deg,${CATS[k][2]}33,${CATS[k][2]}66)` : "linear-gradient(135deg,var(--bg2),var(--line))";

// ตัวกรองงบ (บาท/คน)
const BUDGETS = [[100, "ไม่เกิน 100"], [200, "ไม่เกิน 200"], [400, "ไม่เกิน 400"]];

// ประเภทข่าว (หลังบ้าน)
const NEWS_KINDS = ["ร้านเปิดใหม่", "เมนูใหม่", "โปรโมชั่น", "คาเฟ่เปิดใหม่", "ร้านยอดนิยมประจำเดือน", "กิจกรรมอาหาร"];

// คำไม่สุภาพที่ไม่อนุญาต
const BAD = ["ควย", "เหี้ย", "สัส", "fuck", "แม่ง", "เย็ด"];

const NA = "ยังไม่มีข้อมูล";

// ประเภทรูปในแกลเลอรีของร้าน (หลังบ้านใช้ตอนเพิ่มรูป)
const GAL_KINDS = { food: ["🍽️", "เมนูแนะนำ"], vibe: ["🌿", "บรรยากาศ"], other: ["📷", "อื่น ๆ"] };

// ล้างอักษรไอคอนที่ติดมาจากการคัดลอก Google Maps (แสดงเป็นกล่อง □) ให้เป็นตัวคั่น ·
const cleanTxt = t => t == null ? t : String(t).replace(/\s*[\uE000-\uF8FF]+\s*/g, " · ").replace(/^\s*·\s*|\s*·\s*$/g, "").replace(/\s{2,}/g, " ").trim();

// ===== แผนที่ (ใช้ทั้งหน้าเว็บและหลังบ้าน) =====
// p = ร้านหรือข่าว: {name, addr, loc} โดย loc = ลิงก์ Google Maps หรือพิกัด "7.6166, 100.0740"
function geo(p) {
  const t = String(p && p.loc || "");
  const m = t.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)
    || t.match(/[@=/](-?\d{1,2}\.\d{3,}),\s*(-?\d{1,3}\.\d{3,})/)
    || t.match(/^\s*(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)\s*$/);
  if (!m) return null;
  const lat = +m[1], lng = +m[2];
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}
// ลิงก์ Google Maps ที่เปิดได้ตรง ๆ (รวมลิงก์สั้น maps.app.goo.gl ที่อ่านพิกัดไม่ได้)
const mapLink = p => { const t = String(p && p.loc || "").trim(); return /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.|maps\.)?google\.[a-z.]+\/maps)\//.test(t) ? t : null };
// Plus Code จาก Google Maps ที่ขึ้นต้นที่อยู่ เช่น "J36V+X4J ..." (ระบุจุดได้แม่น)
const plusCode = p => (String(p && p.addr || "").match(/^[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3}/) || [])[0] || "";
function mapQuery(p) {
  const g = geo(p); if (g) return g.lat + "," + g.lng;
  const pc = plusCode(p);
  return pc ? pc + " Phatthalung" : [p.name, p.addr || "พัทลุง"].filter(Boolean).join(" ");
}
// ตำแหน่งแม่นพอจะฝังแผนที่ในหน้าเว็บ (มีพิกัด หรือ Plus Code)
const canEmbed = p => !!(geo(p) || plusCode(p));
// ปักหมุดแล้ว: ฝังแผนที่ได้ หรือมีลิงก์หมุดจาก Google Maps (ปุ่มนำทางพาไปถูกจุด)
const pinned = p => !!(canEmbed(p) || mapLink(p));
const hasPlace = p => !!(p && (p.loc || p.addr || p.name));
// ปุ่มนำทาง: ลิงก์แชร์ของร้าน > เส้นทางไปจุดพิกัด/Plus Code (เปิดโหมดนำทางเลย ไม่ค้างที่หน้ารหัส) > ค้นหา
// หมายเหตุ: Plus Code เป็นแค่ "จุด" บนแผนที่ Google จะไม่ขึ้นชื่อร้าน ต้องใช้ลิงก์แชร์ของร้านถึงจะขึ้นหน้าร้าน
const mapSearch = q => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
const maps = p => mapLink(p) || (canEmbed(p) ? "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(mapQuery(p)) : mapSearch(mapQuery(p)));
// ค้นหน้าร้านด้วยชื่อ (ให้เห็นรูป/รีวิวบน Google) ใช้ตอนมีแค่ Plus Code
const shopSearch = p => mapSearch(p.name + (/พัทลุง|phatthalung/i.test(p.name) ? "" : " พัทลุง"));
const mapEmbed = p => "https://maps.google.com/maps?q=" + encodeURIComponent(mapQuery(p)) + "&z=" + (geo(p) ? 17 : 15) + "&output=embed";

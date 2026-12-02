// ===== utils.js: ฟังก์ชันช่วยทั่วไป =====

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
const debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms) } };
const hasBad = t => BAD.some(w => String(t).toLowerCase().includes(w));

// localStorage (คีย์ขึ้นต้น kd2_)
const ld = (k, d) => { try { const v = JSON.parse(localStorage.getItem("kd2_" + k)); return v ?? d } catch (e) { return d } };
const sv = (k, v) => { try { localStorage.setItem("kd2_" + k, JSON.stringify(v)); return true } catch (e) { return false } };

function toast(t) {
  let d = $("#toast");
  if (!d) { d = document.createElement("div"); d.id = "toast"; d.setAttribute("role", "status"); document.body.appendChild(d) }
  d.textContent = t; d.className = "on";
  clearTimeout(d._t); d._t = setTimeout(() => d.className = "", 3800);
}

// วันที่แบบไทย
const thDate = d => new Date(d).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "2-digit" });
function ago(d) {
  const s = (Date.now() - d) / 1000;
  if (s < 60) return "เมื่อสักครู่";
  if (s < 3600) return Math.floor(s / 60) + " นาทีที่แล้ว";
  if (s < 86400) return Math.floor(s / 3600) + " ชั่วโมงที่แล้ว";
  if (s < 86400 * 7) return Math.floor(s / 86400) + " วันที่แล้ว";
  return thDate(d);
}

// ===== เวลาเปิด-ปิด =====
// รองรับรูปแบบ "08:00-16:00", "8.00 - 16.30 (หยุดวันจันทร์)"
const TH_DAYS = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัส", "ศุกร์", "เสาร์"];
function openState(s) {
  const m = String(s.hours || "").match(/(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})/);
  if (!m) return null;
  const now = new Date(), mins = now.getHours() * 60 + now.getMinutes();
  const a = +m[1] * 60 + +m[2], b = +m[3] * 60 + +m[4];
  const off = TH_DAYS.some((d, i) => i == now.getDay() && new RegExp("หยุด[^)]*" + d).test(s.hours));
  const open = !off && (b > a ? mins >= a && mins < b : mins >= a || mins < b);
  return { open, text: off ? "วันนี้ร้านหยุด" : open ? `เปิดอยู่ · ปิด ${m[3]}:${m[4]}` : `ปิดแล้ว · เปิด ${m[1]}:${m[2]}` };
}

// แผนที่: geo / mapQuery / maps / mapEmbed อยู่ใน config.js (ใช้ร่วมกับหลังบ้าน)

// แชร์ลิงก์
function shareLink(title, url) {
  if (navigator.share) { navigator.share({ title, url }).catch(() => { }); return }
  navigator.clipboard.writeText(url).then(() => toast("🔗 คัดลอกลิงก์แล้ว"), () => toast(url));
}

// ===== ธีมสว่าง / มืด =====
let THEME = ld("theme", null);
if (THEME) document.documentElement.dataset.theme = THEME;
const isDark = () => THEME ? THEME == "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
function toggleTheme() {
  const root = document.documentElement;
  THEME = isDark() ? "light" : "dark";
  root.classList.add("theming"); clearTimeout(toggleTheme.t); toggleTheme.t = setTimeout(() => root.classList.remove("theming"), 600); // สีค่อย ๆ เปลี่ยน
  root.dataset.theme = THEME; sv("theme", THEME);
  // อัปเดตสวิตช์เดิมแทนการวาดหัวเว็บใหม่ ปุ่มจะได้เลื่อนแบบมีแอนิเมชัน
  const sw = document.querySelector(".theme-sw");
  if (sw && typeof themeSwitch == "function") {
    const d = isDark(), n = document.createElement("div"); n.innerHTML = themeSwitch();
    sw.classList.toggle("dark", d); sw.setAttribute("aria-checked", d); sw.title = n.firstChild.title;
    setTimeout(() => { if (sw.isConnected) sw.innerHTML = n.firstChild.innerHTML }, 180);
  } else if (typeof renderChrome == "function") renderChrome();
  toast(isDark() ? "🌙 เปลี่ยนเป็นโหมดมืดแล้ว" : "☀️ เปลี่ยนเป็นโหมดสว่างแล้ว");
}

// รูปโปรไฟล์ (อีโมจิ หรือรูป dataURL)
function avatar(av, size) {
  const im = String(av || "").startsWith("data:");
  return `<span class="av" style="width:${size}px;height:${size}px;font-size:${size * .52}px;${im ? `background-image:url('${av}')` : ""}">${im ? "" : esc(av || "😋")}</span>`;
}

// ย่อรูปเป็นสี่เหลี่ยมจัตุรัส size px คืนค่า dataURL
function squareImage(f, size) {
  return new Promise((ok, no) => {
    const u = URL.createObjectURL(f), im = new Image;
    im.onload = () => {
      const z = size / Math.min(im.width, im.height), c = document.createElement("canvas");
      c.width = c.height = size;
      const w = im.width * z, h = im.height * z;
      c.getContext("2d").drawImage(im, (size - w) / 2, (size - h) / 2, w, h);
      URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", .8));
    };
    im.onerror = () => { URL.revokeObjectURL(u); no(new Error("เปิดรูปนี้ไม่ได้ ใช้ไฟล์ JPG/PNG/WEBP (รูป HEIC จาก iPhone ให้แปลงเป็น JPG ก่อน)")) };
    im.src = u;
  });
}

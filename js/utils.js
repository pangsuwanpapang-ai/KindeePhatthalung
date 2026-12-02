// ===== ฟังก์ชันช่วยทั่วไป =====

const $ = s => document.querySelector(s);
const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));

// คะแนนเฉลี่ยของร้าน
const avg = id => { const r = revs.filter(x => x.sid == id); return r.length ? r.reduce((a, b) => a + b.s, 0) / r.length : 0 };
const stars = n => n ? "★".repeat(Math.round(n)) + "☆".repeat(5 - Math.round(n)) + " " + n.toFixed(1) : "ยังไม่มีรีวิว";

// ลิงก์ Google Maps
const maps = s => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(s.name + " " + (s.addr || "พัทลุง"));

// รูปของร้าน (จาก data.js)
const gi = s => s.img || null;

// ข้อความแจ้งเตือนด้านล่างจอ
function toast(t) {
  let d = document.getElementById("toast");
  if (!d) { d = document.createElement("div"); d.id = "toast"; document.body.appendChild(d) }
  d.textContent = t; d.className = "on";
  clearTimeout(d._t); d._t = setTimeout(() => d.className = "", 4500);
}

// การ์ดร้านอาหาร
function card(s) {
  const c = CATS[s.cat];
  return `<div class="card" role="button" tabindex="0" onclick="go('shop',${s.id})" onkeydown="if(event.key=='Enter')go('shop',${s.id})"><div class="im" ${gi(s) ? `style="background:url('${gi(s)}') center/cover"` : ""}>${gi(s) ? "" : c ? c[0] : "🍽️"}</div><div class="bd"><b>${esc(s.name)}</b><br>${c ? `<span class="chip">${c[1]}</span>` : ""}<div class="mut">${stars(avg(s.id))}<br>ราคา: ${esc(s.price || NA)}</div></div></div>`;
}

// ===== ธีมสว่าง / มืด =====
let TH = ld("kd_theme", null);
if (TH) document.documentElement.dataset.theme = TH;
function isDark() { const t = document.documentElement.dataset.theme; return t ? t == "dark" : matchMedia("(prefers-color-scheme: dark)").matches }
function tgTheme() { TH = isDark() ? "light" : "dark"; document.documentElement.dataset.theme = TH; sv("kd_theme", TH); render() }

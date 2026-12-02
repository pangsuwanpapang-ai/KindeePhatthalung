// ===== หน้าสุ่มร้าน: วงล้อเสี่ยงทาย =====
// เลือกหมวด/งบ → วงล้อแสดงร้านที่ตรงเงื่อนไข (สูงสุด 12 ช่อง) → หมุนแล้วค่อย ๆ ช้าลงจนหยุดที่ร้านจริง

let RD = { cat: "", budget: 0, pick: null, spinning: false, wheel: null, key: "", rot: 0 };
const WHEEL_MAX = 12;
const WHEEL_COLORS = ["#ff6f91", "#ffb546", "#7ed3b2", "#b28dff", "#ff9a5c", "#5cc8e8", "#f7b6d0", "#ffd36b", "#ff8fb1", "#8fd694", "#c9a0ff", "#ffa07a"];

const rdChip = (on, l, fn) => `<button class="fchip ${on ? "on" : ""}" onclick="${fn};RD.pick=null;refresh()">${l}</button>`;
const rdPool = () => SHOPS.filter(s => (!RD.cat || s.cat == RD.cat) && (!RD.budget || (s.pmax && s.pmax <= RD.budget)));
const rdResult = s => `${secHead("🎉 ได้ร้านนี้!")}<div class="grid">${shopCard(s)}</div><div class="row" style="margin-top:12px"><a class="btn" href="${link("shop/" + s.id)}">ดูรายละเอียดร้าน</a><a class="btn ghost" href="${esc(maps(s))}" target="_blank" rel="noopener">🧭 นำทางเลย</a></div>`;

// ร้านบนวงล้อ: สร้างใหม่เมื่อเงื่อนไขเปลี่ยน (ถ้าร้านเกิน 12 สุ่มมา 12 ร้าน)
function wheelShops(reshuffle) {
  const pool = rdPool(), key = RD.cat + "|" + RD.budget + "|" + pool.map(s => s.id).join(",");
  if (reshuffle || !RD.wheel || RD.key != key) {
    RD.key = key;
    RD.wheel = pool.length > WHEEL_MAX ? [...pool].sort(() => Math.random() - .5).slice(0, WHEEL_MAX) : pool;
  }
  return RD.wheel;
}

function randomPage() {
  const ws = wheelShops(), more = rdPool().length > WHEEL_MAX;
  return `<div class="spinwrap" id="slot"><div class="sw-title">🎡 วงล้อเสี่ยงทาย วันนี้กินร้านไหนดี?</div>
<div class="sw-sub">เลือกหมวดหรืองบได้ แล้วกดหมุนเลย</div>
<button class="sw-sound" onclick="rdSound()" aria-label="เปิด/ปิดเสียง">${SOUND ? "🔊" : "🔇"}</button>
${ws.length ? `<div class="wheel" id="wheel"><div class="pointer" id="pointer"></div>
<div class="disc" id="disc" style="transform:rotate(${RD.rot}deg)">${wheelSVG(ws)}</div>
${wheelLights()}
<button class="hub" onclick="spin()" aria-label="หมุนวงล้อ">หมุน!</button></div>
<button class="btn big" id="spinbtn" onclick="spin()">${RD.pick ? "🔄 หมุนอีกรอบ" : "🎡 หมุนเลย!"}</button>
${more ? `<div><button class="btn ghost sm sw-shuffle" onclick="wheelShops(true);RD.pick=null;refresh()">🔀 สับร้านบนวงล้อใหม่ (มี ${rdPool().length} ร้าน แสดงทีละ ${WHEEL_MAX})</button></div>` : ""}`
    : `<div class="sw-empty">😢 ไม่มีร้านที่ตรงเงื่อนไข<br><small>ลองเปลี่ยนหมวดหรืองบด้านล่าง</small></div>`}
<div class="burst" id="burst"></div></div>
<div class="box"><b>หมวด</b><div class="chips" style="margin-top:6px">${rdChip(!RD.cat, "ทั้งหมด", "RD.cat=''")}${Object.entries(CATS).map(([k, c]) => rdChip(RD.cat == k, `${c[0]} ${c[1]}`, `RD.cat='${k}'`)).join("")}</div>
<b>งบต่อคน</b><div class="chips" style="margin-top:6px">${rdChip(!RD.budget, "ไม่จำกัด", "RD.budget=0")}${BUDGETS.map(([v, l]) => rdChip(RD.budget == v, l, `RD.budget=${v}`)).join("")}</div>
<div class="mut" id="rdcount">${rdPool().length} ร้านที่ตรงเงื่อนไข</div></div>
<div id="rdres">${RD.pick ? rdResult(RD.pick) : ""}</div>`;
}

// วาดวงล้อเป็น SVG (ช่องแรกเริ่มที่ด้านบน เรียงตามเข็มนาฬิกา)
function wheelSVG(ws) {
  const n = ws.length, a = 360 / n, R = 96, pt = d => { const r = (d - 90) * Math.PI / 180; return `${(R * Math.cos(r)).toFixed(2)} ${(R * Math.sin(r)).toFixed(2)}` };
  const fs = n <= 4 ? 8.5 : n <= 8 ? 7.4 : 6.4, maxCh = n <= 6 ? 13 : 11;
  const segs = ws.map((s, i) => {
    const col = WHEEL_COLORS[i % WHEEL_COLORS.length], mid = i * a + a / 2;
    const name = s.name.length > maxCh ? s.name.slice(0, maxCh - 1) + "…" : s.name;
    const shape = n == 1 ? `<circle r="${R}" fill="${col}"/>` : `<path d="M0 0 L${pt(i * a)} A${R} ${R} 0 ${a > 180 ? 1 : 0} 1 ${pt((i + 1) * a)} Z" fill="${col}"/>`;
    // ข้อความวิ่งตามรัศมี: ครึ่งขวาอ่านจากกลางออกขอบ ครึ่งซ้ายกลับด้านให้ไม่หัวกลับ
    const left = mid > 180, label = `${CATS[s.cat] ? CATS[s.cat][0] : "🍽️"} ${esc(name)}`;
    const txt = left ? `<g transform="rotate(${mid + 90})"><text x="${-(R - 8)}" y="0" text-anchor="start" dominant-baseline="central" font-size="${fs}">${label}</text></g>`
      : `<g transform="rotate(${mid - 90})"><text x="${R - 8}" y="0" text-anchor="end" dominant-baseline="central" font-size="${fs}">${label}</text></g>`;
    return `<g class="seg" data-i="${i}">${shape}${txt}</g>`;
  }).join("");
  const lines = n > 1 ? ws.map((_, i) => `<line x1="0" y1="0" x2="${pt(i * a).replace(" ", "\" y2=\"")}" stroke="#fff" stroke-width="1.2" opacity=".8"/>`).join("") : "";
  return `<svg viewBox="-100 -100 200 200" role="img" aria-label="วงล้อร้านอาหาร ${n} ร้าน"><circle r="99" fill="#fff"/>${segs}${lines}<circle r="${R}" fill="none" stroke="#fff" stroke-width="2.5"/></svg>`;
}

// ไฟรอบวงล้อ
const wheelLights = () => `<div class="lights">${Array.from({ length: 18 }, (_, i) => `<i style="transform:rotate(${i * 20}deg) translateY(calc(var(--wr) * -1 - 2px))"></i>`).join("")}</div>`;

// ===== เสียง (สร้างเองด้วย Web Audio ไม่ต้องโหลดไฟล์) =====
let SOUND = ld("sound", true), ACX = null;
function rdSound() { SOUND = !SOUND; sv("sound", SOUND); refresh() }
function beep(f, t = .035, v = .06, type = "triangle", at = 0) {
  if (!SOUND) return;
  try {
    ACX = ACX || new (window.AudioContext || window.webkitAudioContext)();
    const o = ACX.createOscillator(), g = ACX.createGain(), s = ACX.currentTime + at;
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + t);
    o.connect(g).connect(ACX.destination); o.start(s); o.stop(s + t + .02);
  } catch (e) { }
}
const fanfare = () => [523, 659, 784, 1047].forEach((f, i) => beep(f, i == 3 ? .45 : .14, .08, "square", i * .12));

// ===== หมุน =====
function spin() {
  if (RD.spinning) return;
  const ws = wheelShops();
  if (!ws.length) { toast("ไม่มีร้านที่ตรงเงื่อนไข ลองเปลี่ยนหมวดหรืองบ"); return }
  const disc = $("#disc"); if (!disc) return;
  RD.spinning = true;
  $("#rdres").innerHTML = ""; $("#slot").classList.add("spinning");
  $$(".seg.win").forEach(e => e.classList.remove("win"));
  const btn = $("#spinbtn"); btn.disabled = true; btn.textContent = "🤞 ลุ้น...";

  // ไม่ให้ได้ร้านเดิมซ้ำติดกัน (ถ้ามีตัวเลือกอื่น)
  const n = ws.length, a = 360 / n;
  const idxs = ws.map((_, i) => i).filter(i => n == 1 || !RD.pick || ws[i].id != RD.pick.id);
  const wi = idxs[Math.floor(Math.random() * idxs.length)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // มุมปลายทาง: ให้กลางช่องที่ได้ (เยื้องนิดหน่อยให้ลุ้น) มาอยู่ใต้เข็มด้านบน
  const jitter = (Math.random() - .5) * a * .7;
  const target = -(wi * a + a / 2 + jitter);
  const start = RD.rot, turns = reduced ? 1 : 6 + Math.floor(Math.random() * 3);
  const end = start - ((start - target) % 360 + 360) % 360 + 360 * turns; // หมุนตามเข็มนาฬิกาเสมอ
  const dur = reduced ? 900 : 5600 + Math.random() * 1400, t0 = performance.now();
  const ease = t => 1 - Math.pow(1 - t, 4.2); // เร็วตอนแรก แล้วคลานช้า ๆ ตอนท้าย
  const segAt = rot => Math.floor((((-rot) % 360 + 360) % 360) / a) % n;
  let last = segAt(start);
  const ptr = $("#pointer");

  const frame = now => {
    const t = Math.min(1, (now - t0) / dur), rot = start + (end - start) * ease(t);
    disc.style.transform = `rotate(${rot}deg)`;
    const cur = segAt(rot);
    if (cur != last) { last = cur; beep(1300 - t * 500); if (ptr) { ptr.classList.remove("flick"); void ptr.offsetWidth; ptr.classList.add("flick") } }
    if (t < 1) return requestAnimationFrame(frame);
    RD.rot = end % 360; disc.style.transform = `rotate(${RD.rot}deg)`;
    done(ws[wi], wi);
  };
  requestAnimationFrame(frame);
}

function done(pick, wi) {
  RD.pick = pick; RD.spinning = false;
  $("#slot").classList.remove("spinning");
  const seg = $(`.seg[data-i="${wi}"]`); if (seg) seg.classList.add("win");
  const btn = $("#spinbtn"); btn.disabled = false; btn.textContent = "🔄 หมุนอีกรอบ";
  fanfare(); burst();
  if (typeof popAt == "function") { const r = $("#wheel").getBoundingClientRect(); popAt(["🎉", "✨", "🍓", "⭐", "🍩"], 18, { x: r.left + r.width / 2, y: r.top + 20 }) }
  if (navigator.vibrate) navigator.vibrate([40, 40, 80]);
  $("#rdres").innerHTML = rdResult(pick);
  toast(`🎉 ได้ "${pick.name}"`);
}

// อีโมจิกระจายตอนได้ผล
function burst() {
  const b = $("#burst"); if (!b) return;
  b.innerHTML = Array.from({ length: 16 }, () => {
    const a = Math.random() * Math.PI * 2, d = 110 + Math.random() * 140;
    return `<span style="--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--r:${Math.random() * 360}deg">${["🎉", "✨", "🍜", "⭐", "🍓"][Math.floor(Math.random() * 5)]}</span>`;
  }).join("");
  setTimeout(() => b.innerHTML = "", 1100);
}

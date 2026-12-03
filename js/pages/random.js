// ===== หน้าสุ่มร้าน: วงล้อเสี่ยงทายหมวดอาหาร =====
// วงล้อมีแค่หมวดอาหาร (อีโมจิใหญ่ + ชื่อสั้น ตั้งตรงตลอดแม้วงล้อหมุน)
// หมุนได้หมวดไหน → สลับชื่อร้านลุ้นอีกนิด → จับร้านในหมวดนั้นให้ 1 ร้าน

let RD = { off: [], budget: 0, cat: "", pick: null, spinning: false, rot: 0 };
const WHEEL_COL = { cafe: "#a77bff", order: "#ff9a5c", shabu: "#ff6b8a", noodle: "#f4b23a", general: "#3cbfa0" };
const WHEEL_LBL = { cafe: ["คาเฟ่"], order: ["ตามสั่ง"], shabu: ["ชาบู", "หมูกระทะ"], noodle: ["ก๋วยเตี๋ยว"], general: ["อาหาร", "ทั่วไป"] };

// ความยาวการหมุน (จำไว้ในเครื่อง) [ป้าย, วินาที, จำนวนรอบ, เวลาสลับชื่อร้าน ms]
const SPEEDS = [["⚡ เร็ว", 5, 6, 900], ["🎡 ลุ้น", 9, 9, 1500], ["😱 ลุ้นสุด ๆ", 15, 13, 2400]];
let SPD = ld("spd", 1);
function rdSpeed(i) { SPD = i; sv("spd", i); $$(".sw-speed button").forEach((b, j) => b.classList.toggle("on", j == i)) }
const speedBar = () => `<div class="sw-speed" role="group" aria-label="ความยาวการหมุน"><span>⏱️ หมุนนาน</span>${SPEEDS.map(([l, s], i) => `<button class="${i == SPD ? "on" : ""}" onclick="rdSpeed(${i})">${l} <small>${s} วิ</small></button>`).join("")}</div>`;

const rdBudgetOk = s => !RD.budget || (s.pmax && s.pmax <= RD.budget);
const rdPool = () => SHOPS.filter(s => !RD.off.includes(s.cat) && rdBudgetOk(s));
const rdCatShops = k => rdPool().filter(s => s.cat == k);
const rdReset = () => { RD.pick = null; RD.cat = "" };

// หมวดบนวงล้อ: เฉพาะหมวดที่มีร้านตรงงบ และไม่ได้ถูกเอาออก (ถ้ามีน้อยกว่า 4 หมวด ใส่ซ้ำ 2 รอบให้วงล้อดูเต็ม)
function wheelCats() {
  const ks = Object.keys(CATS).filter(k => !RD.off.includes(k) && SHOPS.some(s => s.cat == k && rdBudgetOk(s)));
  return ks.length > 1 && ks.length < 4 ? [...ks, ...ks] : ks;
}

// แตะชิปหมวด = เอาออกจากวงล้อ / ใส่คืน
function rdToggleCat(k) {
  if (RD.off.includes(k)) RD.off = RD.off.filter(x => x != k);
  else if (Object.keys(CATS).filter(x => x != k && !RD.off.includes(x)).length) RD.off = [...RD.off, k];
  else { toast("ต้องเหลืออย่างน้อย 1 หมวดนะ 😅"); return }
  rdReset(); refresh();
}
function rdBudget(v) { RD.budget = v; rdReset(); refresh() }

function rdResult() {
  const k = RD.cat, c = CATS[k], s = RD.pick;
  if (!s || !c) return "";
  const others = rdCatShops(k).filter(x => x.id != s.id);
  return `${secHead(`🎉 ได้หมวด ${c[0]} ${c[1]}!`)}<div class="mut" style="margin:-4px 0 10px">น้องกินดีจับร้านในหมวดนี้มาให้แล้ว 🐯</div>
<div class="grid">${shopCard(s)}</div>
<div class="row" style="margin-top:12px"><a class="btn" href="${link("shop/" + s.id)}">ดูรายละเอียดร้าน</a><a class="btn ghost" href="${esc(maps(s))}" target="_blank" rel="noopener">${navAct(s).join(" ")}</a>${others.length ? `<button class="btn ghost" onclick="rdRepick()">🎲 ขอร้านอื่นในหมวดนี้</button>` : ""}</div>
${others.length ? `${secHead(`ร้าน${c[1]}อื่น ๆ (${others.length})`)}<div class="hscroll">${others.map(shopCard).join("")}</div>` : ""}`;
}

function randomPage() {
  const ws = wheelCats();
  return `<div class="spinwrap" id="slot" onpointermove="swTilt(event,this)" onpointerleave="swTilt(null,this)">${swBg()}<div class="sw-title">🎡 วงล้อเสี่ยงทาย วันนี้กินอะไรดี?</div>
<div class="sw-sub">หมุนเลือกหมวดอาหาร แล้วน้องกินดีจะจับร้านในหมวดนั้นให้</div>
<button class="sw-sound" onclick="rdSound()" aria-label="เปิด/ปิดเสียง">${SOUND ? "🔊" : "🔇"}</button>
${ws.length ? `<div class="wheel" id="wheel"><div class="pointer" id="pointer"></div>
<div class="disc" id="disc" style="transform:rotate(${RD.rot}deg);--r:${RD.rot}">${wheelSVG(ws)}</div>
${wheelLights()}
<button class="hub" onclick="spin()" aria-label="หมุนวงล้อ">หมุน!</button></div>
<button class="btn big" id="spinbtn" onclick="spin()">${RD.pick ? "🔄 หมุนอีกรอบ" : "🎡 หมุนเลย!"}</button>${speedBar()}`
    : `<div class="sw-empty">😢 ไม่มีร้านที่ตรงงบนี้<br><small>ลองเปลี่ยนงบด้านล่าง</small></div>`}
<div class="burst" id="burst"></div></div>
<div class="box"><b>หมวดบนวงล้อ</b> <span class="mut" style="font-size:.85rem">(ไม่อยากกินหมวดไหน แตะเพื่อเอาออก)</span>
<div class="chips" style="margin-top:6px">${Object.entries(CATS).map(([k, c]) => {
    const n = SHOPS.filter(s => s.cat == k && rdBudgetOk(s)).length, on = !RD.off.includes(k);
    return `<button class="fchip ${on && n ? "on" : ""}" onclick="rdToggleCat('${k}')" ${n ? "" : "disabled"}>${on ? "" : "🚫 "}${c[0]} ${c[1]} <small>${n}</small></button>`;
  }).join("")}</div>
<b>งบต่อคน</b><div class="chips" style="margin-top:6px"><button class="fchip ${!RD.budget ? "on" : ""}" onclick="rdBudget(0)">ไม่จำกัด</button>${BUDGETS.map(([v, l]) => `<button class="fchip ${RD.budget == v ? "on" : ""}" onclick="rdBudget(${v})">${l}</button>`).join("")}</div>
<div class="mut" id="rdcount">${rdPool().length} ร้านที่ลุ้นได้</div></div>
<div id="rdres">${rdResult()}</div>`;
}

// ===== ฉากหลังวงล้อแบบ 3 มิติ: แสงหมุน, พื้นตารางวิ่ง, ขนมลอยหลายระดับความลึก (ขยับตามเมาส์) =====
// [อีโมจิ, ซ้าย%, บน%, ขนาด rem, ความลึก (มาก = ใกล้), วินาทีลอย]
const SW_FLOAT = [["🍜", 6, 14, 3.2, 1.4, 6], ["🍓", 88, 10, 2.4, 1.1, 5], ["🧋", 12, 62, 2.8, 1.2, 7], ["🍩", 84, 56, 3, 1.3, 6.5], ["🍰", 22, 34, 1.6, .5, 8], ["🍡", 76, 30, 1.5, .45, 7.5],
  ["🍗", 4, 86, 2.2, .9, 6], ["🍦", 93, 84, 2, .8, 5.5], ["🥭", 30, 8, 1.2, .3, 9], ["🍣", 68, 7, 1.3, .35, 8.5], ["⭐", 18, 90, 1.1, .3, 4], ["✨", 80, 92, 1.2, .35, 4.5], ["🍪", 95, 36, 1.4, .4, 7], ["🍮", 2, 40, 1.4, .4, 8]];
const swBg = () => `<div class="sw-bg" aria-hidden="true"><div class="rays"></div><div class="rays fast"></div><div class="orb o1"></div><div class="orb o2"></div><div class="orb o3"></div><div class="floor"></div>
${SW_FLOAT.map(([e, l, t, s, d, du], i) => `<span class="fl" style="left:${l}%;top:${t}%;--d:${d};font-size:${s}rem;z-index:${Math.round(d * 10)}${d < .6 ? ";filter:blur(1.5px);opacity:.55" : ""}"><i style="animation-duration:${du}s;animation-delay:-${(i * .7).toFixed(1)}s">${e}</i></span>`).join("")}</div>`;
// เอียงฉากตามตำแหน่งเมาส์ (-1..1)
function swTilt(e, el) {
  if (!el) return;
  if (!e || e.pointerType == "touch") { el.style.setProperty("--mx", 0); el.style.setProperty("--my", 0); return }
  const r = el.getBoundingClientRect();
  el.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
  el.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
}

// วาดวงล้อ SVG (ช่องแรกเริ่มด้านบน ตามเข็มนาฬิกา) ป้ายแต่ละช่องหมุนสวนวงล้อเพื่อให้ตั้งตรงเสมอ (ดู CSS .lb)
function wheelSVG(ws) {
  const n = ws.length, a = 360 / n, R = 96, rad = d => (d - 90) * Math.PI / 180;
  const pt = d => `${(R * Math.cos(rad(d))).toFixed(2)} ${(R * Math.sin(rad(d))).toFixed(2)}`;
  const fe = n <= 5 ? 26 : 22, fn = n <= 5 ? 10.5 : 9.5, lr = n == 1 ? 58 : R * .6;
  const segs = ws.map((k, i) => {
    const col = WHEEL_COL[k] || "#ff8fb1", mid = i * a + a / 2, c = CATS[k];
    const shape = n == 1 ? `<circle r="${R}" fill="${col}"/>` : `<path d="M0 0 L${pt(i * a)} A${R} ${R} 0 ${a > 180 ? 1 : 0} 1 ${pt((i + 1) * a)} Z" fill="${col}"/>`;
    const x = (lr * Math.cos(rad(mid))).toFixed(2), y = (lr * Math.sin(rad(mid))).toFixed(2);
    const lines = WHEEL_LBL[k] || [c[1]], y0 = fe * .62;
    const label = `<g transform="translate(${x} ${y})"><g class="lb"><text class="em" y="${-fe * .28}" font-size="${fe}">${c[0]}</text>${lines.map((l, j) => `<text class="nm" y="${(y0 + j * fn * 1.15).toFixed(1)}" font-size="${fn}">${esc(l)}</text>`).join("")}</g></g>`;
    return `<g class="seg" data-i="${i}">${shape}<path d="M0 0 L${pt(i * a)} A${R} ${R} 0 ${a > 180 ? 1 : 0} 1 ${pt((i + 1) * a)} Z" fill="url(#wShade)"/>${label}</g>`;
  }).join("");
  const lines = n > 1 ? ws.map((_, i) => `<line x1="0" y1="0" x2="${pt(i * a).replace(" ", "\" y2=\"")}" stroke="#fff" stroke-width="2" opacity=".9"/>`).join("") : "";
  return `<svg viewBox="-100 -100 200 200" role="img" aria-label="วงล้อหมวดอาหาร ${n} ช่อง"><defs><radialGradient id="wShade" cx="0" cy="0" r="96" gradientUnits="userSpaceOnUse"><stop offset=".3" stop-color="#fff" stop-opacity=".22"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></radialGradient></defs><circle r="99" fill="#fff"/>${segs}${lines}<circle r="${R}" fill="none" stroke="#fff" stroke-width="3"/></svg>`;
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
  const ws = wheelCats();
  if (!ws.length) { toast("ไม่มีร้านที่ตรงงบนี้ ลองเปลี่ยนงบ"); return }
  const disc = $("#disc"); if (!disc) return;
  RD.spinning = true;
  $("#rdres").innerHTML = ""; $("#slot").classList.add("spinning");
  $$(".seg.win").forEach(e => e.classList.remove("win"));
  const btn = $("#spinbtn"); btn.disabled = true; btn.textContent = "🤞 ลุ้น...";

  // ไม่ให้ได้หมวดเดิมซ้ำติดกัน (ถ้ามีหมวดอื่น)
  const n = ws.length, a = 360 / n, distinct = new Set(ws).size;
  const idxs = ws.map((_, i) => i).filter(i => distinct == 1 || !RD.cat || ws[i] != RD.cat);
  const wi = idxs[Math.floor(Math.random() * idxs.length)];
  const sp = SPEEDS[SPD] || SPEEDS[1];

  // มุมปลายทาง: ให้กลางช่องที่ได้ (เยื้องนิดหน่อยให้ลุ้น) มาอยู่ใต้เข็มด้านบน
  const jitter = (Math.random() - .5) * a * .7;
  const target = -(wi * a + a / 2 + jitter);
  const start = RD.rot, turns = sp[2] + Math.floor(Math.random() * 3);
  const end = start - ((start - target) % 360 + 360) % 360 + 360 * turns; // หมุนตามเข็มนาฬิกาเสมอ
  const dur = sp[1] * 1000 * (.93 + Math.random() * .14), t0 = performance.now(); // หมุนตามเวลาที่เลือกเสมอ (แม้เครื่องตั้งลดภาพเคลื่อนไหว)
  const ease = t => 1 - Math.pow(1 - t, sp[1] > 10 ? 5 : 4.2); // เร็วตอนแรก แล้วคลานช้า ๆ ตอนท้าย
  const segAt = rot => Math.floor((((-rot) % 360 + 360) % 360) / a) % n;
  let last = segAt(start), sec = -1;
  const ptr = $("#pointer");
  const setRot = r => { disc.style.transform = `rotate(${r}deg)`; disc.style.setProperty("--r", r) };

  const frame = now => {
    const t = Math.min(1, (now - t0) / dur), rot = start + (end - start) * ease(t);
    setRot(rot);
    const cur = segAt(rot);
    const left = Math.ceil((1 - t) * dur / 1000);
    if (left != sec && t < 1) { sec = left; btn.textContent = `🤞 ลุ้น... ${left}` }
    if (cur != last) { last = cur; beep(1300 - t * 500); if (ptr) { ptr.classList.remove("flick"); void ptr.offsetWidth; ptr.classList.add("flick") } }
    if (t < 1) return requestAnimationFrame(frame);
    RD.rot = end % 360; setRot(RD.rot);
    done(ws[wi], wi, sp[3]);
  };
  requestAnimationFrame(frame);
}

// ได้หมวดแล้ว → สลับชื่อร้านในหมวดให้ลุ้นอีกนิด → เฉลยร้าน
function done(k, wi, shuffleMs = 950) {
  RD.cat = k;
  const seg = $(`.seg[data-i="${wi}"]`); if (seg) seg.classList.add("win");
  const pool = rdCatShops(k), prev = RD.pick;
  const cand = pool.filter(s => pool.length == 1 || !prev || s.id != prev.id);
  const pick = cand[Math.floor(Math.random() * cand.length)];
  const c = CATS[k], box = $("#rdres");
  if (!box) { RD.pick = pick; RD.spinning = false; return } // ออกจากหน้าไปแล้ว
  box.innerHTML = `<div class="rd-shuffle"><span class="rs-cat">${c[0]} ได้หมวด${c[1]}!</span><b id="rsName">...</b><small>น้องกินดีกำลังจับร้านให้ 🐯</small></div>`;
  box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  beep(900, .1, .07, "triangle");
  let i = 0;
  const nm = $("#rsName"), tick = setInterval(() => { if (nm) nm.textContent = pool[i++ % pool.length].name; beep(700 + (i % 4) * 120, .03, .04) }, 90);
  setTimeout(() => {
    clearInterval(tick);
    RD.pick = pick; RD.spinning = false;
    track("spins");
    if (!box.isConnected) return;
    $("#slot").classList.remove("spinning");
    const btn = $("#spinbtn"); if (btn) { btn.disabled = false; btn.textContent = "🔄 หมุนอีกรอบ" }
    fanfare(); burst();
    if (typeof popAt == "function") { const r = $("#wheel").getBoundingClientRect(); popAt(["🎉", "✨", c[0], "⭐", "🍩"], 18, { x: r.left + r.width / 2, y: r.top + 20 }) }
    if (navigator.vibrate) navigator.vibrate([40, 40, 80]);
    box.innerHTML = rdResult();
    toast(`🎉 ${c[1]}: "${pick.name}"`);
  }, shuffleMs);
}

// ขอร้านอื่นในหมวดเดิม (ไม่ต้องหมุนใหม่)
function rdRepick() {
  const pool = rdCatShops(RD.cat).filter(s => !RD.pick || s.id != RD.pick.id);
  if (!pool.length) return;
  RD.pick = pool[Math.floor(Math.random() * pool.length)];
  $("#rdres").innerHTML = rdResult();
  if (typeof popAt == "function") popAt(["🎲", "✨", "🍓"], 8);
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

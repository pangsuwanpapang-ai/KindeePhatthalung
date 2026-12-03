// ===== บัตรนักชิม: เลเวล XP เหรียญตรา และภารกิจรายวัน =====
// เก็บในเครื่อง (localStorage kd2_game) ใช้ได้ทั้งผู้เยี่ยมชมและสมาชิก
// สมาชิก: ซิงก์เข้าบัญชี (users/{uid}.game) เมื่อเข้าสู่ระบบ ระบบรวมความคืบหน้าในเครื่องเข้าบัญชีให้

let GAME = { spins: 0, fortunes: 0, chats: 0, egg: 0, night: 0, early: 0, seen: [], got: [], bonus: 0, lv: 0, dq: {}, ...ld("game", {}) };

// [ระดับ XP ขั้นต่ำ, อีโมจิ, ชื่อเลเวล]
const LEVELS = [[0, "🥚", "ไข่ต้มมือใหม่"], [50, "🐣", "ลูกเจี๊ยบหัดชิม"], [150, "🍜", "นักชิมฝึกหัด"], [300, "🌶️", "นักชิมสายแซ่บ"], [500, "🔥", "นักชิมตัวจริง"], [800, "👑", "เซียนกินพัทลุง"]];

// [id, อีโมจิ, ชื่อเหรียญ, วิธีได้, เงื่อนไข]
const BADGES = [
  ["like1", "💘", "รักแรกพบ", "กดถูกใจร้านแรก", s => s.likes >= 1],
  ["like5", "💝", "นักสะสมร้านเด็ด", "ถูกใจครบ 5 ร้าน", s => s.likes >= 5],
  ["rev1", "✍️", "นักรีวิวหน้าใหม่", "เขียนรีวิวแรก (สมาชิก)", s => s.revs >= 1],
  ["rev3", "🏅", "นักวิจารณ์ตัวจริง", "รีวิวครบ 3 ร้าน (สมาชิก)", s => s.revs >= 3],
  ["seen5", "🧭", "นักสำรวจ", "เปิดดูร้านครบ 5 ร้าน", s => s.seen >= 5],
  ["allcat", "🌈", "ชิมครบทุกหมวด", "เปิดดูร้านให้ครบทุกหมวด", s => s.catsAll > 0 && s.cats >= s.catsAll],
  ["spin10", "🎡", "มือหมุนเทพ", "หมุนวงล้อครบ 10 ครั้ง", s => s.spins >= 10],
  ["mu3", "🏮", "สายมูตัวแม่", "เขย่าเซียมซีครบ 3 ครั้ง", s => s.fortunes >= 3],
  ["chat5", "🐯", "เพื่อนซี้น้องกินดี", "คุยกับน้องกินดี 5 ข้อความ", s => s.chats >= 5],
  ["night", "🦉", "นกฮูกหิวดึก", "แวะเข้าเว็บหลัง 4 ทุ่ม", s => s.night >= 1],
  ["early", "🌅", "ตื่นมากินแต่เช้า", "แวะเข้าเว็บก่อน 7 โมงเช้า", s => s.early >= 1],
  ["egg", "🍰", "นักล่าความลับ", "มีความลับซ่อนอยู่ในโลโก้... ลองแตะดูสิ", s => s.egg >= 1],
  ["play1", "🎮", "เกมเมอร์หิวโหย", "เล่นเกมน้องกินดีหิวมาก", s => s.plays >= 1],
  ["play500", "🤰", "จอมตะกละ", "ทำคะแนนเกมได้ 500 ขึ้นไป", s => s.best >= 500]
];

// ภารกิจรายวัน [คีย์, อีโมจิ, ข้อความ, จำนวน, ไปทำที่]
const DQ = [["seen", "👀", "เปิดดูร้าน 1 ร้าน", 1, "explore"], ["spins", "🎡", "หมุนวงล้อ 1 ครั้ง", 1, "random"], ["fortunes", "🏮", "เขย่าเซียมซีความหิว 1 ครั้ง", 1, ""]];
const DQ_BONUS = 30;
const todayKey = () => new Date().toDateString();

function gameStats() {
  const likes = likeList().length;
  const rv = user ? revs.filter(r => r.uid == user.uid).length : 0;
  const seenShops = GAME.seen.map(shopById).filter(Boolean);
  const got = GAME.got.filter(id => BADGES.some(b => b[0] == id)).length;
  const s = {
    likes, revs: rv, seen: seenShops.length, spins: GAME.spins, fortunes: GAME.fortunes, chats: GAME.chats,
    egg: GAME.egg, night: GAME.night, early: GAME.early, plays: GAME.plays || 0, best: GAME.best || 0, got,
    cats: new Set(seenShops.map(x => x.cat)).size, catsAll: new Set(SHOPS.map(x => x.cat).filter(k => CATS[k])).size
  };
  s.xp = likes * 10 + rv * 40 + s.seen * 4 + s.spins * 3 + s.fortunes * 5 + s.chats * 2 + got * 30 + (GAME.bonus || 0);
  return s;
}

function levelOf(xp) {
  let i = 0; while (i < LEVELS.length - 1 && xp >= LEVELS[i + 1][0]) i++;
  const [at, emoji, name] = LEVELS[i], nx = LEVELS[i + 1];
  return { i, emoji, name, next: nx ? { at: nx[0], emoji: nx[1], name: nx[2] } : null, pct: nx ? Math.round((xp - at) / (nx[0] - at) * 100) : 100 };
}

// ===== บันทึก / ซิงก์ =====
let GSAVE = null;
function saveGame() {
  sv("game", GAME);
  if (user && FB) { clearTimeout(GSAVE); GSAVE = setTimeout(() => updateMe({ game: GAME }).catch(e => console.warn("game", e)), 2500) }
}

function mergeGame(a, b) {
  const o = { ...b, ...a };
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (typeof a[k] == "number" || typeof b[k] == "number") o[k] = Math.max(+a[k] || 0, +b[k] || 0);
  o.seen = [...new Set([...(b.seen || []), ...(a.seen || [])])].slice(-200);
  o.got = [...new Set([...(b.got || []), ...(a.got || [])])];
  const t = todayKey();
  if (a.day == b.day) { o.day = a.day; o.dq = {}; for (const k of new Set([...Object.keys(a.dq || {}), ...Object.keys(b.dq || {})])) o.dq[k] = Math.max((a.dq || {})[k] || 0, (b.dq || {})[k] || 0) }
  else { const w = b.day == t ? b : a; o.day = w.day; o.dq = w.dq || {} }
  o.dqDone = a.dqDone == t || b.dqDone == t ? t : a.dqDone || b.dqDone || "";
  return o;
}

// เรียกตอนเข้าสู่ระบบ: รวมความคืบหน้าในเครื่องเข้าบัญชี
async function gameLogin() {
  GAME = mergeGame(GAME, user.game || {});
  sv("game", GAME); checkBadges(true);
  try { await updateMe({ game: GAME }) } catch (e) { console.warn("game", e) }
}

// ===== นับกิจกรรม =====
function track(k, v) {
  const t = todayKey();
  if (GAME.day != t) { GAME.day = t; GAME.dq = {} }
  if (k == "seen") { if (v != null && !GAME.seen.includes(v)) GAME.seen = [...GAME.seen, v].slice(-200) }
  else GAME[k] = (GAME[k] || 0) + 1;
  GAME.dq[k] = (GAME.dq[k] || 0) + 1;
  if (GAME.dqDone != t && DQ.every(([q, , , n]) => (GAME.dq[q] || 0) >= n)) {
    GAME.dqDone = t; GAME.bonus = (GAME.bonus || 0) + DQ_BONUS;
    celebrate(`🎁 ทำภารกิจวันนี้ครบ! รับโบนัส +${DQ_BONUS} XP`);
  }
  saveGame(); checkBadges();
}

// แจ้งเตือนเรียงคิว ไม่ให้ทับข้อความอื่น
let CEL_T = 0;
function celebrate(msg) {
  const at = Math.max(Date.now() + 1600, CEL_T); CEL_T = at + 2600;
  setTimeout(() => {
    toast(msg + (MEMBER_ON && !user ? " · สมัครสมาชิกเพื่อเก็บไว้ถาวร" : ""));
    if (typeof popAt == "function") popAt(["🏆", "✨", "🎉", "⭐", "🍓"], 16, { x: innerWidth / 2, y: innerHeight - 110 });
    if (typeof beep == "function") [784, 988, 1319].forEach((f, i) => beep(f, .12, .06, "triangle", i * .1));
  }, at - Date.now());
}

// ตรวจเหรียญใหม่ / เลเวลอัป (quiet = เก็บเงียบ ๆ ไม่แจ้ง)
function checkBadges(quiet) {
  if (!GAME.init) { quiet = true; GAME.init = 1 }
  const s = gameStats();
  const fresh = BADGES.filter(b => !GAME.got.includes(b[0]) && b[4](s));
  if (fresh.length) GAME.got = [...GAME.got, ...fresh.map(b => b[0])];
  const L = levelOf(gameStats().xp), up = L.i > (GAME.lv || 0);
  if (!quiet) {
    fresh.forEach(b => celebrate(`🏆 ได้เหรียญใหม่! ${b[1]} ${b[2]}`));
    if (up) celebrate(`🎉 เลเวลอัป! ตอนนี้คุณคือ ${L.emoji} ${L.name}`);
  }
  if (fresh.length || up || L.i != GAME.lv) { GAME.lv = Math.max(GAME.lv || 0, L.i); saveGame(); if (!quiet && ROUTE.name == "me") refresh() }
}

// เปิดดูร้าน = สำรวจ (ห่อ addRecent ที่หน้าร้านเรียกอยู่แล้ว)
const _addRecent = addRecent;
addRecent = function (id) { _addRecent(id); track("seen", id) };

// กดถูกใจแล้วเช็กเหรียญ
const _likeG = toggleLike;
toggleLike = async function (id, btn) { await _likeG(id, btn); checkBadges() };

// เหรียญตามช่วงเวลาที่เข้าเว็บ
setTimeout(() => {
  const h = new Date().getHours();
  if ((h >= 22 || h < 4) && !GAME.night) { GAME.night = 1; saveGame() }
  if (h >= 4 && h < 7 && !GAME.early) { GAME.early = 1; saveGame() }
  checkBadges();
}, 1200);

// ===== ส่วนแสดงผล =====
// บัตรนักชิม (เอียง 3 มิติตามเมาส์)
function gcTilt(e, el) {
  if (!e || e.pointerType == "touch") { el.style.setProperty("--rx", 0); el.style.setProperty("--ry", 0); return }
  const r = el.getBoundingClientRect();
  el.style.setProperty("--ry", (((e.clientX - r.left) / r.width) - .5) * 14);
  el.style.setProperty("--rx", (.5 - ((e.clientY - r.top) / r.height)) * 10);
}

function gameCard() {
  const s = gameStats(), L = levelOf(s.xp);
  const name = user ? user.name : "นักชิมนิรนาม", bio = user ? (user.bio || "นักชิมประจำพัทลุง 🍜") : "ยังไม่ได้สมัครสมาชิก · ความคืบหน้าเก็บไว้แค่ในเครื่องนี้";
  const since = user && user.created ? "สมาชิกตั้งแต่ " + new Date(user.created).toLocaleDateString("th-TH", { month: "short", year: "numeric" }) : "GUEST PASS";
  return `<div class="gcard lv${L.i}" onpointermove="gcTilt(event,this)" onpointerleave="gcTilt(null,this)"><div class="gc-shine"></div><div class="gc-dots"></div>
<div class="gc-top"><span>🎟️ บัตรนักชิม · กินไหนดี พัทลุง</span><span class="gc-no">${esc(since)}</span></div>
<div class="gc-main"><div class="gc-av" style="--p:${L.pct}">${user ? avatar(user.av, 78) : `<span class="avatar" style="width:78px;height:78px;font-size:2.4rem">🙈</span>`}<span class="gc-lvb">${L.emoji}</span></div>
<div class="grow" style="min-width:0"><h1>${esc(name)}</h1><div class="gc-title">Lv.${L.i + 1} · ${L.name}</div><div class="gc-bio">${esc(bio)}</div></div></div>
<div class="gc-xp"><div class="bar"><i style="width:${L.pct}%"></i></div><div class="row between"><b>⚡ ${s.xp} XP</b><span>${L.next ? `อีก ${L.next.at - s.xp} XP → ${L.next.emoji} ${L.next.name}` : "เลเวลสูงสุดแล้ว 👑"}</span></div></div>
<div class="gc-stats"><div><b>${s.likes}</b><span>ถูกใจ</span></div><div><b>${s.revs}</b><span>รีวิว</span></div><div><b>${s.seen}</b><span>ร้านที่สำรวจ</span></div><div><b>${s.got}/${BADGES.length}</b><span>เหรียญ</span></div></div></div>`;
}

function badgeBox() {
  const has = id => GAME.got.includes(id), n = BADGES.filter(b => has(b[0])).length;
  return `<div class="box"><div class="row between"><h2 style="font-size:1.1rem">🏆 เหรียญตราที่สะสม</h2><span class="chip acc">${n}/${BADGES.length}</span></div>
<div class="badges">${BADGES.map(([id, e, nm, how]) => `<button class="bdg ${has(id) ? "on" : ""}" onclick="toast(${esc(JSON.stringify(has(id) ? `${e} ${nm}: ได้แล้ว! (${how})` : `🔒 ${nm}: ${how}`))})"><span class="be">${e}</span><b>${nm}</b><small>${has(id) ? "ได้แล้ว ✓" : esc(how)}</small></button>`).join("")}</div></div>`;
}

function dailyBox() {
  const t = todayKey(), dq = GAME.day == t ? GAME.dq || {} : {}, done = GAME.dqDone == t;
  const ok = DQ.filter(([k, , , n]) => (dq[k] || 0) >= n).length;
  return `<div class="box dqbox ${done ? "done" : ""}"><div class="row between"><h2 style="font-size:1.1rem">🎯 ภารกิจวันนี้</h2><span class="mut" style="font-size:.85rem">ครบ 3 ข้อรับ +${DQ_BONUS} XP · รีเซ็ตทุกเที่ยงคืน</span></div>
<div class="dq-bar"><i style="width:${ok / DQ.length * 100}%"></i></div>
${DQ.map(([k, e, l, n, to]) => { const c = (dq[k] || 0) >= n; return `<button class="dq ${c ? "ok" : ""}" onclick="${c ? "" : `go('${to}')`}"><span class="ck">${c ? "✓" : e}</span><span class="grow">${l}</span><span class="go">${c ? "สำเร็จ" : "ไปทำ →"}</span></button>` }).join("")}
${done ? `<div class="dq-done">🎁 เยี่ยม! ภารกิจวันนี้ครบแล้ว พรุ่งนี้มาเก็บใหม่นะ</div>` : ""}</div>`;
}

// ===== เกม "น้องกินดีหิวมาก!": บังคับน้องเสือรับอาหารที่ตกลงมา =====
// รับอาหาร = ได้คะแนน (ติดคอมโบได้คูณ) · พริก/กระดูก = เสียหัวใจ · ชานม = สโลว์ · ดาว = คะแนน x2 · หัวใจ = เพิ่มชีวิต
// คะแนนแปลงเป็น XP ของบัตรนักชิม (สูงสุด 50 XP ต่อเกม)

const GM_FOOD = ["🍜", "🍛", "🍲", "🍙", "🍡", "🍰", "🍩", "🧁", "🍗", "🍤", "🥭", "🍓", "🍔", "🍕", "🍣", "🥟"];
const GM_BAD = { "🌶️": "เผ็ดดดด! 🔥", "🦴": "กรอบเกิ๊น! 🦷" };
const GM_LINES = ["อร่อยยย!", "ง่ำ ๆ", "อีกกก!", "แซ่บ!", "ฟินนน", "หนำใจ!"];
let GM = { run: false, raf: 0 };

function playPage() {
  return `<div class="gm-wrap"><div class="gm-head"><div><h1>🎮 น้องกินดีหิวมาก!</h1><div class="mut">ลากน้องเสือ (หรือกดปุ่ม ← →) รับอาหารให้ได้มากที่สุด</div></div>
<div class="gm-best">🏆 สถิติ <b id="gmBest">${GAME.best || 0}</b></div></div>
<div class="gm-stage" id="gmStage" onpointerdown="gmPoint(event)" onpointermove="gmPoint(event)">
<div class="gm-sky"><i class="c1">☁️</i><i class="c2">☁️</i><i class="c3">☁️</i></div>
<div class="gm-hud" id="gmHud"></div>
<div class="gm-items" id="gmItems"></div>
<div class="gm-tiger" id="gmTiger" style="left:calc(50% - 48px)">${tigerBody()}</div>
<div class="gm-floor"></div>
<div class="gm-over on" id="gmOver">${gmIntro()}</div></div>
<div class="gm-keys"><button onpointerdown="gmKey(-1,1)" onpointerup="gmKey(-1,0)" onpointerleave="gmKey(-1,0)" aria-label="ซ้าย">◀</button><button onpointerdown="gmKey(1,1)" onpointerup="gmKey(1,0)" onpointerleave="gmKey(1,0)" aria-label="ขวา">▶</button></div>
<div class="box gm-help"><b>วิธีเล่น</b><div class="gm-legend">
<span><i>🍜🍰🍗</i>อาหาร +10 (รับต่อเนื่องคอมโบยิ่งคูณ)</span><span><i>🌶️🦴</i>พริกเผ็ด / กระดูก เสียหัวใจ</span>
<span><i>🧋</i>ชานมเย็น ทุกอย่างช้าลง 5 วิ</span><span><i>⭐</i>คะแนน x2 6 วิ</span><span><i>💖</i>เพิ่มหัวใจ</span></div>
<div class="mut" style="margin-top:6px">ยิ่งกินพุงยิ่งป่อง 🤰 คะแนนทุก 20 แต้ม = 1 XP บนบัตรนักชิม (สูงสุด 50 XP ต่อเกม)</div></div></div>`;
}

// หน้าเริ่ม: แอนิเมชันตัวอย่างการเล่น (นิ้วลากน้องเสือ รับก๋วยเตี๋ยว แล้วหลบพริก) + ขั้นตอนสั้น ๆ
const gmIntro = () => `<div class="gm-card gm-intro"><h2>🍜 หิวแล้ว! ช่วยน้องกินดีด้วย</h2>
<div class="demo" aria-hidden="true"><span class="d-food">🍜</span><span class="d-plus">+10 ง่ำ!</span><span class="d-chili">🌶️</span><span class="d-cap c1">✅ รับอาหาร</span><span class="d-cap c2">⚠️ หลบพริก!</span>
<div class="d-tiger">${tigerBody()}</div><span class="d-hand">👆</span><div class="d-floor"></div></div>
<ol class="gm-steps"><li><b>👆</b><span><b>ลากนิ้ว</b> หรือเลื่อนเมาส์ ซ้าย-ขวา (หรือกดปุ่ม ← →) ให้น้องเสือเดิน</span></li>
<li><b>🍜</b><span><b>รับอาหาร</b>ให้ตกใส่ปาก ได้ 10 แต้ม รับติดกันได้คอมโบคูณแต้ม</span></li>
<li><b>🌶️</b><span><b>หลบพริกกับกระดูก</b> 🦴 โดนครบ 3 ครั้งจบเกม</span></li>
<li><b>✨</b><span>เก็บไอเทมช่วย: 🧋 ช้าลง · ⭐ แต้ม x2 · 💖 เพิ่มหัวใจ</span></li></ol>
<button class="btn big" onclick="gmStart()">▶ เริ่มเล่น</button></div>`;

// ครูฝึก: ข้อความแนะนำตอนเจอแต่ละอย่างครั้งแรก (2 เกมแรก)
function gmCoach(k, txt) {
  if (!GM.coach || GM.hints[k]) return;
  GM.hints[k] = 1;
  const st = $("#gmStage"); if (!st) return;
  $$(".gm-coach", st).forEach(e => e.remove());
  const el = document.createElement("div");
  el.className = "gm-coach"; el.textContent = txt;
  st.append(el); setTimeout(() => el.remove(), 2800);
}

function gmStart() {
  const st = $("#gmStage"); if (!st) return;
  cancelAnimationFrame(GM.raf);
  Object.assign(GM, { run: true, score: 0, lives: 3, combo: 0, best: GAME.best || 0, t: 0, next: .6, items: [], slow: 0, dbl: 0, x: st.clientWidth / 2, tx: st.clientWidth / 2, keys: { "-1": 0, "1": 0 }, last: performance.now(), belly: 1, coach: (GAME.plays || 0) < 2, hints: {} });
  $("#gmItems").innerHTML = ""; $("#gmOver").classList.remove("on"); $("#gmTiger").style.left = "0";
  gmHud(); gmBelly();
  setTimeout(() => gmCoach("move", "👆 ลากนิ้ว / เลื่อนเมาส์ ซ้าย-ขวา ให้น้องเสือไปรับอาหาร"), 300);
  if (typeof beep == "function") [523, 659, 784].forEach((f, i) => beep(f, .1, .06, "triangle", i * .08));
  GM.raf = requestAnimationFrame(gmLoop);
}

function gmPoint(e) {
  if (!GM.run) return;
  const r = e.currentTarget.getBoundingClientRect();
  GM.tx = e.clientX - r.left;
}
function gmKey(d, on) { if (GM.keys) GM.keys[d] = on }
addEventListener("keydown", e => {
  if (!GM.run || ROUTE.name != "play") return;
  if (e.key == "ArrowLeft" || e.key == "a") { GM.keys["-1"] = 1; e.preventDefault() }
  if (e.key == "ArrowRight" || e.key == "d") { GM.keys["1"] = 1; e.preventDefault() }
});
addEventListener("keyup", e => {
  if (!GM.keys) return;
  if (e.key == "ArrowLeft" || e.key == "a") GM.keys["-1"] = 0;
  if (e.key == "ArrowRight" || e.key == "d") GM.keys["1"] = 0;
});

function gmSpawn(W) {
  const r = GM.coach && GM.t < 4 ? 0 : Math.random(); // มือใหม่: 4 วิแรกมีแต่อาหารให้ลองรับ
  let e, k;
  if (r < .70) { e = GM_FOOD[Math.floor(Math.random() * GM_FOOD.length)]; k = "food" }
  else if (r < .82) { e = "🌶️"; k = "bad" }
  else if (r < .90) { e = "🦴"; k = "bad" }
  else if (r < .94) { e = "🧋"; k = "slow" }
  else if (r < .97) { e = "⭐"; k = "dbl" }
  else if (GM.lives < 3) { e = "💖"; k = "life" }
  else { e = GM_FOOD[0]; k = "food" }
  const el = document.createElement("span");
  el.className = "gm-it " + k; el.textContent = e;
  $("#gmItems").append(el);
  if (k == "bad") gmCoach("bad", `⚠️ ${e} มาแล้ว! เดินหลบ อย่ารับเข้าปาก`);
  else if (k != "food") gmCoach("pw", `✨ ${e} ไอเทมพิเศษ! รีบไปรับ`);
  const x = 24 + Math.random() * (W - 48);
  GM.items.push({ el, e, k, x, y: -40, v: (150 + GM.t * 5) * (.85 + Math.random() * .35), r: Math.random() * 360, vr: (Math.random() - .5) * 240 });
}

function gmLoop(now) {
  const st = $("#gmStage");
  if (!st || !GM.run) { GM.run = false; return }
  if (document.hidden) { GM.last = now; GM.raf = requestAnimationFrame(gmLoop); return }
  const dt = Math.min(.05, (now - GM.last) / 1000); GM.last = now;
  const W = st.clientWidth, H = st.clientHeight, slowF = GM.slow > 0 ? .45 : 1;
  GM.t += dt; GM.slow = Math.max(0, GM.slow - dt); GM.dbl = Math.max(0, GM.dbl - dt);

  // เคลื่อนน้องเสือ: ตามนิ้ว/เมาส์ หรือปุ่ม
  const kd = GM.keys["1"] - GM.keys["-1"];
  if (kd) GM.tx = GM.x + kd * 520 * dt;
  GM.tx = Math.max(36, Math.min(W - 36, GM.tx));
  const dx = GM.tx - GM.x; GM.x += dx * Math.min(1, dt * 14);
  const tg = $("#gmTiger");
  tg.style.transform = `translateX(${GM.x - tg.offsetWidth / 2}px) rotate(${Math.max(-14, Math.min(14, dx * .12))}deg)`;

  // ปล่อยของ: ถี่ขึ้นเรื่อย ๆ
  GM.next -= dt;
  if (GM.next <= 0) { gmSpawn(W); GM.next = Math.max(.32, 1.05 - GM.t * .013) * (GM.slow > 0 ? 1.6 : 1) }

  const mouthY = H - tg.offsetHeight * .72, reach = tg.offsetWidth * .48;
  GM.items = GM.items.filter(it => {
    it.y += it.v * slowF * dt; it.r += it.vr * slowF * dt;
    it.el.style.transform = `translate(${it.x - 20}px,${it.y}px) rotate(${it.r}deg)`;
    if (it.y + 34 >= mouthY && it.y < mouthY + 30 && Math.abs(it.x - GM.x) < reach) { gmCatch(it); it.el.remove(); return false }
    if (it.y > H) { if (it.k == "food") { GM.combo = 0; gmHud() } it.el.remove(); return false }
    return true;
  });

  if (GM.lives <= 0) return gmOver();
  GM.raf = requestAnimationFrame(gmLoop);
}

function gmCatch(it) {
  const tg = $("#gmTiger");
  if (it.k == "food") {
    GM.combo++;
    const pts = 10 * (1 + Math.floor(GM.combo / 5)) * (GM.dbl > 0 ? 2 : 1);
    GM.score += pts;
    if (GM.combo == 1) gmCoach("eat", "😋 เยี่ยม! รับติดกันเรื่อย ๆ จะได้คอมโบ");
    if (GM.combo == 5) gmCoach("combo", "🔥 คอมโบ x5! แต้มต่อชิ้นเพิ่มขึ้นแล้ว");
    gmFloat(`+${pts}${GM.combo >= 5 && GM.combo % 5 == 0 ? " " + GM_LINES[Math.floor(Math.random() * GM_LINES.length)] : ""}`, "ok");
    if (typeof beep == "function") beep(600 + Math.min(GM.combo, 20) * 30, .05, .05);
    GM.belly = Math.min(1.45, GM.belly + .025);
    tg.classList.remove("chomp"); void tg.offsetWidth; tg.classList.add("chomp");
  } else if (it.k == "bad") {
    GM.lives--; GM.combo = 0; GM.belly = Math.max(1, GM.belly - .15);
    gmFloat(GM_BAD[it.e], "bad");
    if (typeof beep == "function") beep(160, .25, .08, "sawtooth");
    if (navigator.vibrate) navigator.vibrate(120);
    tg.classList.remove("hurt"); void tg.offsetWidth; tg.classList.add("hurt");
    $("#gmStage").classList.remove("shake"); void $("#gmStage").offsetWidth; $("#gmStage").classList.add("shake");
  } else if (it.k == "slow") { GM.slow = 5; gmFloat("🧋 ชานมเย็น! สโลว์โมชัน", "pw") }
  else if (it.k == "dbl") { GM.dbl = 6; gmFloat("⭐ คะแนน x2!", "pw") }
  else if (it.k == "life") { GM.lives = Math.min(5, GM.lives + 1); gmFloat("💖 +1 หัวใจ", "pw") }
  if (it.k != "food" && it.k != "bad" && typeof beep == "function") [880, 1175].forEach((f, i) => beep(f, .08, .06, "triangle", i * .07));
  gmBelly(); gmHud();
}

function gmBelly() { const b = $("#gmTiger .belly"); if (b) b.style.scale = GM.belly }

function gmFloat(txt, cls) {
  const st = $("#gmStage"), el = document.createElement("span");
  el.className = "gm-fl " + cls; el.textContent = txt;
  el.style.left = Math.max(10, Math.min(st.clientWidth - 160, GM.x - 40)) + "px";
  st.append(el); setTimeout(() => el.remove(), 900);
}

function gmHud() {
  const h = $("#gmHud"); if (!h) return;
  h.innerHTML = `<span class="sc">⚡ ${GM.score}</span>${GM.combo >= 3 ? `<span class="cb">🔥 คอมโบ x${GM.combo}</span>` : ""}<span class="lv">${"❤️".repeat(Math.max(0, GM.lives))}${"🤍".repeat(Math.max(0, 3 - GM.lives))}</span>
${GM.slow > 0 ? `<span class="pw">🧋</span>` : ""}${GM.dbl > 0 ? `<span class="pw">⭐x2</span>` : ""}`;
}

function gmOver() {
  GM.run = false;
  const xp = Math.min(50, Math.floor(GM.score / 20)), rec = GM.score > (GAME.best || 0);
  GAME.plays = (GAME.plays || 0) + 1;
  GAME.best = Math.max(GAME.best || 0, GM.score);
  GAME.bonus = (GAME.bonus || 0) + xp;
  saveGame(); checkBadges();
  const b = $("#gmBest"); if (b) b.textContent = GAME.best;
  GM.items.forEach(it => it.el.remove()); GM.items = [];
  const rank = GM.score >= 800 ? "👑 จอมตะกละแห่งพัทลุง" : GM.score >= 500 ? "🔥 นักกินตัวจริง" : GM.score >= 250 ? "🌶️ กินเก่งใช้ได้" : GM.score >= 100 ? "🐣 พอรองท้อง" : "🥚 ยังหิวอยู่เลย";
  const o = $("#gmOver");
  o.innerHTML = `<div class="gm-card"><div class="gm-big">${rec ? "🏆" : "😵"}</div><h2>${rec ? "สถิติใหม่!" : "อิ่มแล้ว... หมดหัวใจ"}</h2>
<div class="gm-score">${GM.score}</div><div class="gm-rank">${rank}</div>
<p>+${xp} XP เข้าบัตรนักชิม${MEMBER_ON && !user ? " · <a href=\"#/me\">สมัครเพื่อเก็บถาวร</a>" : ""}</p>
<div class="row" style="justify-content:center"><button class="btn big" onclick="gmStart()">🔄 เล่นอีกครั้ง</button><button class="btn alt" onclick="shareLink('น้องกินดีหิวมาก! ฉันทำได้ ${GM.score} คะแนน ลองแข่งดูสิ 🍜🐯',location.href.split('#')[0]+'#/play')">🔗 ท้าเพื่อน</button></div></div>`;
  o.classList.add("on");
  if (rec && typeof popAt == "function") { const r = o.getBoundingClientRect(); popAt(["🏆", "🎉", "✨", "🍜", "⭐"], 22, { x: r.left + r.width / 2, y: r.top + r.height / 2 }) }
  if (typeof fanfare == "function" && rec) fanfare();
}

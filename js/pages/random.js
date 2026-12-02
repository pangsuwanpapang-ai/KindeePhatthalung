// ===== หน้าสุ่มร้าน: เลือกหมวด/งบ แล้วกดสุ่ม เลื่อนชื่อร้านแบบตู้สล็อตแล้วหยุดที่ร้านจริง =====

let RD = { cat: "", budget: 0, pick: null, spinning: false };

function randomPage() {
  return `<div class="slot" id="slot"><div style="font-family:Prompt,sans-serif;font-size:1.4rem;font-weight:700">🎲 วันนี้กินร้านไหนดี?</div>
<div style="opacity:.9;font-size:.92rem">เลือกหมวดหรืองบได้ แล้วกดปุ่มเลย</div>
<div class="win"><div class="reel" id="reel">${RD.pick ? reelHTML(RD.pick) : `<span class="e">🍽️</span>กดสุ่มได้เลย!`}</div></div>
<button class="btn big" id="spinbtn" onclick="spin()">${RD.pick ? "🔄 สุ่มใหม่" : "🎰 สุ่มเลย!"}</button><div class="burst" id="burst"></div></div>
<div class="box"><b>หมวด</b><div class="chips" style="margin-top:6px">${rdChip(!RD.cat, "ทั้งหมด", "RD.cat=''")}${Object.entries(CATS).map(([k, c]) => rdChip(RD.cat == k, `${c[0]} ${c[1]}`, `RD.cat='${k}'`)).join("")}</div>
<b>งบต่อคน</b><div class="chips" style="margin-top:6px">${rdChip(!RD.budget, "ไม่จำกัด", "RD.budget=0")}${BUDGETS.map(([v, l]) => rdChip(RD.budget == v, l, `RD.budget=${v}`)).join("")}</div>
<div class="mut" id="rdcount">${rdPool().length} ร้านที่ตรงเงื่อนไข</div></div>
<div id="rdres">${RD.pick ? rdResult(RD.pick) : ""}</div>`;
}

const rdChip = (on, l, fn) => `<button class="fchip ${on ? "on" : ""}" onclick="${fn};RD.pick=null;refresh()">${l}</button>`;
const rdPool = () => SHOPS.filter(s => (!RD.cat || s.cat == RD.cat) && (!RD.budget || (s.pmax && s.pmax <= RD.budget)));
const reelHTML = s => `<span class="e">${CATS[s.cat] ? CATS[s.cat][0] : "🍽️"}</span>${esc(s.name)}`;
const rdResult = s => `${secHead("🎉 ได้ร้านนี้!")}<div class="grid">${shopCard(s)}</div><div class="row" style="margin-top:12px"><a class="btn" href="${link("shop/" + s.id)}">ดูรายละเอียดร้าน</a><a class="btn ghost" href="${esc(maps(s))}" target="_blank" rel="noopener">🧭 นำทางเลย</a></div>`;

function spin() {
  if (RD.spinning) return;
  const pool = rdPool();
  if (!pool.length) { toast("ไม่มีร้านที่ตรงเงื่อนไข ลองเปลี่ยนหมวดหรืองบ"); return }
  RD.spinning = true;
  const slot = $("#slot"), reel = $("#reel"), btn = $("#spinbtn");
  slot.classList.add("spinning"); btn.disabled = true; $("#rdres").innerHTML = "";
  // ไม่ให้ได้ร้านเดิมซ้ำติดกัน (ถ้ามีตัวเลือกอื่น)
  const choices = pool.length > 1 && RD.pick ? pool.filter(s => s.id != RD.pick.id) : pool;
  const pick = choices[Math.floor(Math.random() * choices.length)];
  let i = 0, delay = 50;
  const tick = () => {
    reel.innerHTML = reelHTML(pool[i++ % pool.length]);
    delay *= 1.12;
    if (delay < 420) setTimeout(tick, delay);
    else {
      reel.innerHTML = reelHTML(pick);
      slot.classList.remove("spinning"); btn.disabled = false; btn.textContent = "🔄 สุ่มใหม่";
      RD.pick = pick; RD.spinning = false;
      burst();
      $("#rdres").innerHTML = rdResult(pick);
      if (navigator.vibrate) navigator.vibrate(60);
    }
  };
  tick();
}

// อีโมจิกระจายตอนได้ผล
function burst() {
  const b = $("#burst"); if (!b) return;
  b.innerHTML = Array.from({ length: 14 }, () => {
    const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 120;
    return `<span style="--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--r:${Math.random() * 360}deg">${["🎉", "✨", "🍜", "⭐", "🌶️"][Math.floor(Math.random() * 5)]}</span>`;
  }).join("");
  setTimeout(() => b.innerHTML = "", 1100);
}

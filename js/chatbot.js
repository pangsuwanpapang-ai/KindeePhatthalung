// ===== น้องกินดี AI (แชตบอทจำลองตามกฎ) =====

const BOT_KW = {
  cafe:    ["คาเฟ่", "กาแฟ", "ชา", "ขนม"],
  order:   ["ตามสั่ง", "ข้าวผัด", "กระเพรา", "กะเพรา"],
  shabu:   ["ชาบู", "หมูกระทะ", "ปิ้งย่าง", "บุฟเฟ่ต์"],
  noodle:  ["ก๋วยเตี๋ยว", "เส้น"],
  general: ["อาหารใต้", "ข้าวแกง", "อาหารเจ", "มังสวิรัติ", "วีแกน"]
};

function bot(t) {
  let m = t.match(/\d+/), b = m && +m[0] >= 20 ? +m[0] : null, k = null;
  for (const x in BOT_KW) if (BOT_KW[x].some(w => t.includes(w))) k = x;
  if (/สุ่ม|ไม่รู้/.test(t)) { const c = Object.values(CATS)[Math.floor(Math.random() * 5)]; return `สุ่มให้แล้วค่ะ: ${c[0]} ${c[1]}` }
  if (!k && !b) return "วันนี้อยากกินอะไรเป็นพิเศษไหมคะ ระหว่างคาเฟ่ ตามสั่ง ชาบู ก๋วยเตี๋ยว หรืออาหารทั่วไป? บอกงบได้ด้วยนะคะ";
  const r = shops.filter(s => (!k || s.cat == k) && (!b || (s.pmax && s.pmax <= b)));
  return r.length
    ? "น้องกินดีเจอร้านที่ตรงกับเงื่อนไขค่ะ:\n" + r.map(s => "• " + s.name + (s.price ? " (" + s.price + ")" : "")).join("\n")
    : "ตอนนี้ยังไม่มีร้านที่ตรงกับเงื่อนไขในข้อมูลที่ตรวจสอบได้ค่ะ";
}

// คำถามด่วน (กดแล้วส่งทันที)
const QUICK = ["🎲 สุ่มให้หน่อย", "🍜 อยากกินก๋วยเตี๋ยว", "☕ หาคาเฟ่", "🍳 อาหารตามสั่ง", "🍲 ชาบู/หมูกระทะ", "💰 งบไม่เกิน 100 บาท"];

// t0 = ข้อความจากปุ่มคำถามด่วน (ถ้าไม่มี ใช้ข้อความที่พิมพ์)
function say(t0) {
  const i = $("#ci"), t = (t0 ?? i.value).trim();
  if (!t) return;
  if (t0 == null) i.value = "";
  const m = $("#msgs");
  m.innerHTML += `<div class="m u">${esc(t)}</div><div class="m b">${esc(bot(t))}</div>`;
  m.scrollTop = m.scrollHeight;
}

// ปุ่มลอย + หน้าต่างแชต
function chatHTML() {
  return `<button id="fab" onclick="document.getElementById('chat').classList.toggle('on')" aria-label="น้องกินดี AI แชตบอท"><span style="font-size:2rem">🤖</span><span>💬 แชตกับน้องกินดี AI</span></button>
<div id="chat"><div style="padding:10px;background:var(--pri);color:#fff;border-radius:14px 14px 0 0"><b>น้องกินดี AI</b> <span class="chip">โหมดทดลอง</span><div style="font-size:.75rem">คำตอบจำลองตามกฎ ยังไม่ได้เชื่อมต่อ AI จริง</div></div><div id="msgs"><div class="m b">สวัสดีค่ะ น้องกินดีช่วยเลือกร้านให้ได้นะคะ 🐯</div></div><div class="qk">${QUICK.map((x, n) => `<button onclick="say(QUICK[${n}])">${x}</button>`).join("")}</div><div class="row" style="padding:8px"><input style="flex:1;margin:0" id="ci" placeholder="พิมพ์ข้อความ" onkeydown="if(event.key=='Enter')say()"><button class="btn" onclick="say()">ส่ง</button></div></div>`;
}

// ===== chatbot.js: น้องกินดี ผู้ช่วยแนะนำร้าน (ตอบตามกฎ ไม่ได้ใช้ AI จริง) =====

const BOT_KW = {
  cafe:    ["คาเฟ่", "กาแฟ", "ชา", "ขนม", "เค้ก", "นั่งชิล", "cafe", "coffee"],
  order:   ["ตามสั่ง", "ข้าวผัด", "กระเพรา", "กะเพรา", "ไข่เจียว", "จานเดียว"],
  shabu:   ["ชาบู", "หมูกระทะ", "ปิ้งย่าง", "บุฟเฟ่ต์", "สุกี้"],
  noodle:  ["ก๋วยเตี๋ยว", "เส้น", "บะหมี่", "เตี๋ยว", "ต้มยำ", "เรือ"],
  general: ["อาหารใต้", "ข้าวแกง", "อาหารเจ", "มังสวิรัติ", "วีแกน", "ครอบครัว", "แกง"]
};
const QUICK = ["🎲 สุ่มให้หน่อย", "🍜 อยากกินก๋วยเตี๋ยว", "☕ หาคาเฟ่", "💰 งบไม่เกิน 100", "⭐ ร้านไหนคะแนนดี", "❤️ ร้านที่ฉันถูกใจ"];

// คำตอบ: {t: ข้อความ, s: [ร้าน]}
function botReply(t) {
  const x = t.toLowerCase(), num = (t.match(/\d{2,4}/) || [])[0], budget = num && +num >= 20 ? +num : null;
  let cat = null;
  for (const k in BOT_KW) if (BOT_KW[k].some(w => x.includes(w))) cat = k;

  if (/สวัสดี|หวัดดี|hello|hi\b/.test(x)) return { t: "สวัสดีค่ะ 🐯 น้องกินดีช่วยหาร้านให้ได้นะคะ บอกหมวดที่อยากกิน งบ หรือให้สุ่มก็ได้ค่ะ" };
  if (/ขอบคุณ|thank/.test(x)) return { t: "ยินดีค่ะ ขอให้อร่อยนะคะ 😋" };
  if (/ถูกใจ|ชอบ/.test(x) && /ฉัน|ของ/.test(x)) {
    const l = likeList().map(shopById).filter(Boolean);
    return l.length ? { t: `ร้านที่คุณถูกใจมี ${l.length} ร้านค่ะ`, s: l.slice(0, 5) } : { t: "ยังไม่มีร้านที่ถูกใจเลยค่ะ ลองกด 🤍 บนการ์ดร้านดูนะคะ" };
  }
  if (/คะแนน|ดีสุด|อร่อยสุด|แนะนำ|ยอดนิยม|เด็ด/.test(x) && !cat) {
    const r = ranked().slice(0, 3);
    return { t: revs.length ? "ร้านที่คะแนนดีตอนนี้ค่ะ ⭐" : "ยังไม่ค่อยมีรีวิว แต่ร้านพวกนี้ข้อมูลครบน่าลองค่ะ", s: r };
  }
  if (/เปิด/.test(x)) {
    const o = SHOPS.filter(s => (openState(s) || {}).open);
    return o.length ? { t: "ร้านที่เปิดอยู่ตอนนี้ค่ะ 🕒", s: o.slice(0, 5) } : { t: "ตอนนี้ยังมีเวลาเปิด-ปิดไม่ครบทุกร้านค่ะ เช็กกับร้านก่อนไปนะคะ" };
  }
  if (/สุ่ม|ไม่รู้|อะไรก็ได้|เลือกให้|คิดไม่ออก/.test(x)) {
    const pool = SHOPS.filter(s => (!cat || s.cat == cat) && (!budget || (s.pmax && s.pmax <= budget)));
    if (!pool.length) return { t: "ไม่มีร้านที่ตรงเงื่อนไขให้สุ่มค่ะ ลองเปลี่ยนดูนะคะ" };
    const p = pool[Math.floor(Math.random() * pool.length)];
    return { t: "🎲 สุ่มได้ร้านนี้ค่ะ!", s: [p] };
  }
  if (!cat && !budget) return { t: "ลองบอกน้องกินดีว่าอยากกินแนวไหนค่ะ เช่น ก๋วยเตี๋ยว คาเฟ่ ตามสั่ง ชาบู หรือบอกงบ เช่น \"ไม่เกิน 100\" ก็ได้ค่ะ" };

  const r = SHOPS.filter(s => (!cat || s.cat == cat) && (!budget || (s.pmax && s.pmax <= budget)));
  const what = [cat && CATS[cat][1], budget && `งบไม่เกิน ${budget} บาท`].filter(Boolean).join(" ");
  if (!r.length) return { t: `ยังไม่มีร้าน${what}ในข้อมูลที่ตรวจสอบได้ค่ะ${budget ? " (หลายร้านยังไม่มีข้อมูลราคา)" : ""}` };
  return { t: `เจอร้าน${what} ${r.length} ร้านค่ะ`, s: r.slice(0, 5) };
}

function chatMount() {
  $("#chat-root").innerHTML = `<button id="fab" onclick="chatToggle()" aria-label="เปิดแชตน้องกินดี" aria-expanded="false"><span class="face">🐯</span><span class="lbl">ถามน้องกินดี</span></button>
<section id="chat" aria-label="แชตน้องกินดี"><div class="hd"><span class="face">🐯</span><div><b>น้องกินดี</b><div style="font-size:.75rem;opacity:.85">ผู้ช่วยหาร้าน (ตอบอัตโนมัติ)</div></div><button class="icon-btn" onclick="chatToggle()" aria-label="ปิดแชต">✕</button></div>
<div id="msgs" aria-live="polite"><div class="m b">สวัสดีค่ะ 🐯 วันนี้อยากกินอะไรคะ? เลือกคำถามด่วนด้านล่าง หรือพิมพ์มาได้เลย</div></div>
<div class="qk">${QUICK.map((q, i) => `<button onclick="chatSend(QUICK[${i}])">${q}</button>`).join("")}</div>
<form onsubmit="event.preventDefault();chatSend()"><input id="ci" placeholder="พิมพ์ข้อความ..." autocomplete="off" aria-label="ข้อความ"><button class="btn" aria-label="ส่ง">ส่ง</button></form></section>`;
}

function chatToggle() {
  const c = $("#chat"), on = c.classList.toggle("on");
  $("#fab").setAttribute("aria-expanded", on);
  if (on && matchMedia("(min-width:761px)").matches) $("#ci").focus();
}

function chatSend(q) {
  const i = $("#ci"), t = (q ?? i.value).trim();
  if (!t) return;
  if (q == null) i.value = "";
  const m = $("#msgs");
  m.insertAdjacentHTML("beforeend", `<div class="m u">${esc(t)}</div><div class="typing">น้องกินดีกำลังพิมพ์...</div>`);
  m.scrollTop = m.scrollHeight;
  setTimeout(() => {
    $$(".typing", m).forEach(e => e.remove());
    const r = botReply(t);
    m.insertAdjacentHTML("beforeend", `<div class="m b">${esc(r.t)}${r.s && r.s.length ? `<div class="shops">${r.s.map(s => `<a href="${link("shop/" + s.id)}" onclick="if(matchMedia('(max-width:760px)').matches)chatToggle()">${CATS[s.cat] ? CATS[s.cat][0] : "🍽️"} <span class="grow">${esc(s.name)}</span>${revCount(s.id) ? `<span class="rate">★${avg(s.id).toFixed(1)}</span>` : ""}</a>`).join("")}</div>` : ""}</div>`);
    m.scrollTop = m.scrollHeight;
  }, 450);
}

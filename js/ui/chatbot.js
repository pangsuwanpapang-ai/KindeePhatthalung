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

// ===== น้องกินดี: หัวเสือการ์ตูนสามมิติ (SVG ไล่เฉดให้ดูนูน) กะพริบตา กระดิกหู กลอกตา ส่ายหัว =====
let TG_N = 0;
function tigerSVG() {
  const n = ++TG_N, h = "tgH" + n, m = "tgM" + n, e = "tgE" + n, k = "tgK" + n, s = "tgS" + n;
  const st = "#4a220c";
  return `<svg class="tg" viewBox="0 0 100 100" aria-hidden="true"><defs>
<radialGradient id="${h}" cx=".38" cy=".3" r=".78"><stop offset="0" stop-color="#ffc46b"/><stop offset=".45" stop-color="#ff9124"/><stop offset="1" stop-color="#d9520a"/></radialGradient>
<radialGradient id="${m}" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#fff4ea"/><stop offset="1" stop-color="#f0d6c2"/></radialGradient>
<radialGradient id="${e}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#5b3518"/><stop offset="1" stop-color="#1c0c03"/></radialGradient>
<radialGradient id="${k}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff8fa8"/><stop offset="1" stop-color="#d93a62"/></radialGradient>
<radialGradient id="${s}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff7d9c" stop-opacity=".75"/><stop offset="1" stop-color="#ff7d9c" stop-opacity="0"/></radialGradient></defs>
<g class="tg-b">
<g class="ear l"><circle cx="22" cy="27" r="14" fill="url(#${h})"/><circle cx="23" cy="28" r="8" fill="url(#${k})" opacity=".85"/></g>
<g class="ear r"><circle cx="78" cy="27" r="14" fill="url(#${h})"/><circle cx="77" cy="28" r="8" fill="url(#${k})" opacity=".85"/></g>
<ellipse cx="50" cy="56" rx="40" ry="36" fill="url(#${h})"/>
<path d="M50 21v10M41 23l2 8M59 23l-2 8" stroke="${st}" stroke-width="3.6" stroke-linecap="round"/>
<path d="M11 50q8 1 13 5M10 60q8-1 13 2M89 50q-8 1-13 5M90 60q-8-1-13 2" stroke="${st}" stroke-width="3.2" stroke-linecap="round" fill="none"/>
<ellipse cx="50" cy="77" rx="25" ry="15" fill="url(#${m})"/>
<ellipse cx="40" cy="69" rx="13" ry="10" fill="url(#${m})"/><ellipse cx="60" cy="69" rx="13" ry="10" fill="url(#${m})"/>
<ellipse cx="24" cy="66" rx="8" ry="5.5" fill="url(#${s})"/><ellipse cx="76" cy="66" rx="8" ry="5.5" fill="url(#${s})"/>
<g class="eyes"><ellipse cx="36" cy="49" rx="7" ry="8.6" fill="url(#${e})"/><ellipse cx="64" cy="49" rx="7" ry="8.6" fill="url(#${e})"/>
<g class="glint"><circle cx="38.6" cy="45.6" r="2.8" fill="#fff"/><circle cx="66.6" cy="45.6" r="2.8" fill="#fff"/><circle cx="34" cy="52.4" r="1.2" fill="#fff" opacity=".8"/><circle cx="62" cy="52.4" r="1.2" fill="#fff" opacity=".8"/></g></g>
<path d="M44.5 61.5q5.5-3 11 0q-1.5 5.5-5.5 6.5q-4-1-5.5-6.5Z" fill="url(#${k})"/><ellipse cx="48" cy="62.4" rx="2.2" ry="1.1" fill="#fff" opacity=".7"/>
<path class="mouth" d="M50 68v3.5M41.5 71q4.2 4.2 8.5 0q4.3 4.2 8.5 0" stroke="${st}" stroke-width="2.2" stroke-linecap="round" fill="none"/>
<path class="tongue" d="M46.5 73.4q3.5 6.5 7 0Z" fill="#ff5d7d"/>
<ellipse cx="33" cy="33" rx="13" ry="7" fill="#fff" opacity=".28" transform="rotate(-24 33 33)"/>
</g></svg>`;
}

// น้องกินดีเต็มตัว: ลูกเสืออ้วนพุงป่อง ตบพุง ยืนโยกเยก ถือน่องไก่ยกขึ้นงับ มีเม็ดข้าวติดแก้ม
function tigerBody() {
  const n = ++TG_N, id = x => `tg${x}${n}`, u = x => `url(#${id(x)})`, st = "#4a220c";
  return `<svg class="tg full" viewBox="0 0 100 124" aria-hidden="true"><defs>
<radialGradient id="${id("H")}" cx=".38" cy=".3" r=".78"><stop offset="0" stop-color="#ffc46b"/><stop offset=".45" stop-color="#ff9124"/><stop offset="1" stop-color="#d9520a"/></radialGradient>
<radialGradient id="${id("M")}" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#fff4ea"/><stop offset="1" stop-color="#f0d6c2"/></radialGradient>
<radialGradient id="${id("B")}" cx=".42" cy=".32" r=".75"><stop offset="0" stop-color="#fffdf9"/><stop offset=".55" stop-color="#ffefe0"/><stop offset="1" stop-color="#eec3a0"/></radialGradient>
<radialGradient id="${id("E")}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#5b3518"/><stop offset="1" stop-color="#1c0c03"/></radialGradient>
<radialGradient id="${id("K")}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff8fa8"/><stop offset="1" stop-color="#d93a62"/></radialGradient>
<radialGradient id="${id("S")}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff6f93" stop-opacity=".8"/><stop offset="1" stop-color="#ff6f93" stop-opacity="0"/></radialGradient>
<radialGradient id="${id("D")}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e0904a"/><stop offset="1" stop-color="#8a3f12"/></radialGradient></defs>
<g class="tg-b">
<g class="tail"><path d="M74 104q17 3 18-11q.5-8-6-9" stroke="${u("H")}" stroke-width="6.5" stroke-linecap="round" fill="none"/><path d="M89 92.5l-5.5 1.5M90 99l-5 -1" stroke="${st}" stroke-width="2" stroke-linecap="round"/></g>
<ellipse cx="35" cy="113" rx="11.5" ry="7.5" fill="${u("H")}"/><ellipse cx="65" cy="113" rx="11.5" ry="7.5" fill="${u("H")}"/>
<ellipse cx="35" cy="115.5" rx="5" ry="3" fill="#ffb3c4"/><ellipse cx="65" cy="115.5" rx="5" ry="3" fill="#ffb3c4"/>
<ellipse cx="50" cy="88" rx="35" ry="27.5" fill="${u("H")}"/>
<path d="M16.5 84q6 1 9.5 4.5M16 95q6 0 9.5 3M83.5 84q-6 1-9.5 4.5M84 95q-6 0-9.5 3" stroke="${st}" stroke-width="3" stroke-linecap="round" fill="none"/>
<g class="belly"><ellipse cx="50" cy="93" rx="26" ry="20.5" fill="${u("B")}"/><ellipse cx="41" cy="84.5" rx="9.5" ry="5" fill="#fff" opacity=".85" transform="rotate(-24 41 84.5)"/><path d="M47.2 97.5q2.8 3.2 5.6 0" stroke="#cf9468" stroke-width="2" stroke-linecap="round" fill="none"/></g>
<g class="arm l"><ellipse cx="23" cy="86" rx="7.5" ry="11.5" transform="rotate(28 23 86)" fill="${u("H")}"/><circle cx="27.5" cy="95" r="5.4" fill="${u("M")}"/></g>
<g class="hd">
<g class="ear l"><circle cx="22" cy="19" r="11" fill="${u("H")}"/><circle cx="23" cy="20" r="6.2" fill="${u("K")}" opacity=".85"/></g>
<g class="ear r"><circle cx="78" cy="19" r="11" fill="${u("H")}"/><circle cx="77" cy="20" r="6.2" fill="${u("K")}" opacity=".85"/></g>
<ellipse cx="50" cy="42" rx="35" ry="28.5" fill="${u("H")}"/>
<path d="M50 14.5v8M42 16l1.6 6.5M58 16l-1.6 6.5" stroke="${st}" stroke-width="3.2" stroke-linecap="round"/>
<path d="M15.5 39q7 1 11 4.5M15.5 48q7-.5 11 2M84.5 39q-7 1-11 4.5M84.5 48q-7-.5-11 2" stroke="${st}" stroke-width="2.8" stroke-linecap="round" fill="none"/>
<ellipse cx="50" cy="61" rx="19" ry="9.5" fill="${u("M")}"/><ellipse cx="42.5" cy="55" rx="10.5" ry="8" fill="${u("M")}"/><ellipse cx="57.5" cy="55" rx="10.5" ry="8" fill="${u("M")}"/>
<ellipse cx="25" cy="53" rx="8.5" ry="6" fill="${u("S")}"/><ellipse cx="75" cy="53" rx="8.5" ry="6" fill="${u("S")}"/>
<g class="eyes"><ellipse cx="37" cy="40" rx="5.8" ry="7" fill="${u("E")}"/><ellipse cx="63" cy="40" rx="5.8" ry="7" fill="${u("E")}"/>
<circle cx="39.2" cy="37.2" r="2.4" fill="#fff"/><circle cx="65.2" cy="37.2" r="2.4" fill="#fff"/><circle cx="35.4" cy="42.8" r="1" fill="#fff" opacity=".8"/><circle cx="61.4" cy="42.8" r="1" fill="#fff" opacity=".8"/></g>
<path d="M45.5 49q4.5-2.6 9 0q-1.2 4.6-4.5 5.4q-3.3-.8-4.5-5.4Z" fill="${u("K")}"/><ellipse cx="48.5" cy="50" rx="1.8" ry=".9" fill="#fff" opacity=".7"/>
<path d="M50 54.5v3M43 57.5q3.5 3.6 7 0q3.5 3.6 7 0" stroke="${st}" stroke-width="2" stroke-linecap="round" fill="none"/>
<path class="tongue" d="M47.2 59.6q2.8 5.4 5.6 0Z" fill="#ff5d7d"/>
<g class="chomp"><ellipse cx="50" cy="60.5" rx="5" ry="4.2" fill="#5a1a1a"/><ellipse cx="50" cy="62.6" rx="3" ry="1.6" fill="#ff5d7d"/></g>
<rect x="64.5" y="57" width="3.2" height="2.2" rx="1.1" fill="#fff" stroke="#e6d6c8" stroke-width=".5" transform="rotate(-25 66 58)"/>
<ellipse cx="34" cy="25" rx="11" ry="5.5" fill="#fff" opacity=".3" transform="rotate(-22 34 25)"/></g>
<g class="arm r"><circle cx="76" cy="93" r="1.9" fill="#fff8ee"/><circle cx="78.6" cy="93.4" r="1.9" fill="#fff8ee"/><rect x="76.2" y="94" width="2.6" height="8" rx="1.3" fill="#fff8ee"/><ellipse cx="77.8" cy="106.8" rx="6.6" ry="8" fill="${u("D")}"/><ellipse cx="75.8" cy="103.6" rx="1.8" ry="2.6" fill="#ffd2a0" opacity=".6"/>
<ellipse cx="77" cy="86" rx="7.5" ry="11.5" transform="rotate(-28 77 86)" fill="${u("H")}"/><circle cx="74" cy="95.5" r="5.4" fill="${u("M")}"/></g>
</g></svg>`;
}

// พื้นหลังหน้าแชต: ลายขนมกับรอยเท้าเสือเลื่อนช้า ๆ, ขนมลอยขึ้น, เสือจาง ๆ มุมล่าง
const CHAT_FLOAT = [["🍓", 8, 17, 0], ["🍜", 30, 21, -6], ["🧋", 55, 19, -12], ["🐾", 78, 23, -3], ["🍰", 18, 25, -15], ["💖", 66, 18, -9], ["🍡", 90, 22, -18], ["✨", 42, 16, -4]];
function chatBg() {
  return `<div class="chat-bg" aria-hidden="true"><i class="pat"></i>${CHAT_FLOAT.map(([e, l, d, dl]) => `<span style="left:${l}%;animation-duration:${d}s;animation-delay:${dl}s">${e}</span>`).join("")}<div class="wm-tg">${tigerBody()}</div></div>`;
}

// คำพูดในฟองที่เด้งขึ้นข้างหัวเป็นระยะ
const TG_SAY = ["หิวยัง? 😋", "พุงป่องแต่ยังหิวอยู่ 🤭", "จิ้มพุงน้องสิ!", "อิ่มแล้ว...แต่ของหวานแยกกระเพาะ 🍰", "ให้ช่วยหาร้านไหม 🍜", "น่องไก่หมดแล้ว หาร้านต่อเลย 🍗", "งบน้อยก็มีร้านนะ 💸"];
let TG_I = 0;

function chatMount() {
  $("#chat-root").innerHTML = `<button id="fab" onclick="chatToggle()" aria-label="เปิดแชตน้องกินดี" aria-expanded="false"><span class="bub" aria-hidden="true">${TG_SAY[0]}</span>${tigerBody()}<span class="tg-sh" aria-hidden="true"></span><span class="lbl">ถามน้องกินดี</span></button>
<section id="chat" aria-label="แชตน้องกินดี">${chatBg()}<div class="hd"><span class="face">${tigerSVG()}</span><div><b>น้องกินดี</b><div class="st"><i></i>ออนไลน์ · ผู้ช่วยหาร้าน (ตอบอัตโนมัติ)</div></div><button class="icon-btn" onclick="chatToggle()" aria-label="ปิดแชต">✕</button></div>
<div id="msgs" aria-live="polite"><div class="m b">สวัสดีค่ะ 🐯 วันนี้อยากกินอะไรคะ? เลือกคำถามด่วนด้านล่าง หรือพิมพ์มาได้เลย</div></div>
<div class="qk">${QUICK.map((q, i) => `<button onclick="chatSend(QUICK[${i}])">${q}</button>`).join("")}</div>
<form onsubmit="event.preventDefault();chatSend()"><input id="ci" placeholder="พิมพ์ข้อความ..." autocomplete="off" aria-label="ข้อความ"><button class="btn" aria-label="ส่ง">ส่ง</button></form></section>`;
  // ฟองคำพูดวนเปลี่ยนข้อความทุกรอบแอนิเมชัน
  const b = $("#fab .bub");
  b.addEventListener("animationiteration", () => b.textContent = TG_SAY[++TG_I % TG_SAY.length]);
}

function chatToggle() {
  const c = $("#chat"), on = c.classList.toggle("on");
  const f = $("#fab");
  f.setAttribute("aria-expanded", on);
  f.classList.remove("boop"); void f.offsetWidth; f.classList.add("boop"); // เด้งตอบรับเมื่อแตะ
  if (on && matchMedia("(min-width:761px)").matches) $("#ci").focus();
}

function chatSend(q) {
  const i = $("#ci"), t = (q ?? i.value).trim();
  if (!t) return;
  track("chats");
  if (q == null) i.value = "";
  const m = $("#msgs");
  m.insertAdjacentHTML("beforeend", `<div class="m u">${esc(t)}</div><div class="typing"><span class="dots"><i></i><i></i><i></i></span>น้องกินดีกำลังพิมพ์</div>`);
  m.scrollTop = m.scrollHeight;
  setTimeout(() => {
    $$(".typing", m).forEach(e => e.remove());
    const r = botReply(t);
    m.insertAdjacentHTML("beforeend", `<div class="m b">${esc(r.t)}${r.s && r.s.length ? `<div class="shops">${r.s.map(s => `<a href="${link("shop/" + s.id)}" onclick="if(matchMedia('(max-width:760px)').matches)chatToggle()">${CATS[s.cat] ? CATS[s.cat][0] : "🍽️"} <span class="grow">${esc(s.name)}</span>${revCount(s.id) ? `<span class="rate">★${avg(s.id).toFixed(1)}</span>` : ""}</a>`).join("")}</div>` : ""}</div>`);
    m.scrollTop = m.scrollHeight;
  }, 450);
}

// ===== fx.js: ลูกเล่นหวาน ๆ (ขนมลอย, แถบเลื่อน, หัวใจเด้ง, คำทักทาย, เซียมซี, ไข่อีสเตอร์) =====

const SWEETS = ["🍓", "🍩", "🧁", "🍰", "🍦", "🍡", "🍮", "🍬", "🍭", "🥭", "🍑", "🧋", "🍪", "🍫"];
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const pick = a => a[Math.floor(Math.random() * a.length)];

// ขนมลอยขึ้นช้า ๆ ด้านหลังเนื้อหา
function mountFloaties() {
  if (REDUCED || $("#floaties")) return;
  const n = innerWidth < 600 ? 8 : 14, box = document.createElement("div");
  box.id = "floaties"; box.setAttribute("aria-hidden", "true");
  box.innerHTML = Array.from({ length: n }, (_, i) => {
    const dur = 18 + Math.random() * 16;
    return `<span style="left:${(i + Math.random()) * 100 / n}%;font-size:${1.2 + Math.random() * 1.6}rem;--o:${.18 + Math.random() * .2};--dx:${Math.random() * 120 - 60}px;--rot:${Math.random() * 300 - 150}deg;animation-duration:${dur}s;animation-delay:-${Math.random() * dur}s">${pick(SWEETS)}</span>`;
  }).join("");
  document.body.prepend(box);
}

// แถบลายลูกกวาดบอกว่าเลื่อนไปถึงไหน
function mountScrollbar() {
  const bar = document.createElement("div"); bar.id = "scrollbar"; document.body.append(bar);
  const up = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})` };
  addEventListener("scroll", up, { passive: true }); addEventListener("resize", up); up();
}

// อนุภาคเด้งออกจากจุดที่แตะล่าสุด
let LAST_PT = { x: innerWidth / 2, y: innerHeight / 2 };
addEventListener("pointerdown", e => LAST_PT = { x: e.clientX, y: e.clientY }, { capture: true, passive: true });
function popAt(emojis, n = 10, pt = LAST_PT) {
  if (REDUCED) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span"), a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
    s.className = "pop"; s.textContent = pick(emojis);
    s.style.cssText = `left:${pt.x}px;top:${pt.y}px;--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 30}px;--r:${Math.random() * 120 - 60}deg`;
    document.body.append(s); setTimeout(() => s.remove(), 950);
  }
}

// ฝนขนม (ไข่อีสเตอร์)
function sweetRain(n = 36) {
  if (REDUCED) { toast("🍰 เย้! เจอไข่อีสเตอร์แล้ว"); return }
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span"), dur = 2.2 + Math.random() * 2;
    s.className = "rain"; s.textContent = pick(SWEETS);
    s.style.cssText = `left:${Math.random() * 100}vw;animation-duration:${dur}s;animation-delay:${Math.random() * 1.2}s;--r:${Math.random() * 720 - 360}deg`;
    document.body.append(s); setTimeout(() => s.remove(), (dur + 1.4) * 1000);
  }
  toast("🍰 ฝนขนมตกแล้ว! เจอไข่อีสเตอร์");
}

// แตะโลโก้ 5 ครั้งติด ๆ = ฝนขนม
let LOGO_TAPS = [];
document.addEventListener("click", e => {
  if (!e.target.closest(".logo .mk")) return;
  const t = Date.now(); LOGO_TAPS = [...LOGO_TAPS.filter(x => t - x < 2000), t];
  if (LOGO_TAPS.length >= 5) { e.preventDefault(); LOGO_TAPS = []; sweetRain() }
  else if (LOGO_TAPS.length >= 2) { e.preventDefault(); popAt(SWEETS, 4) }
});

// หัวใจเด้งเมื่อกดถูกใจ
const _toggleLike = toggleLike;
toggleLike = async function (id, btn) {
  const was = isLiked(id), pt = LAST_PT;
  await _toggleLike(id, btn);
  if (!was && isLiked(id)) popAt(["❤️", "💖", "💕", "🍓", "✨"], 12, pt);
};

// คำทักทายตามช่วงเวลา + หมวดแนะนำ
function greeting() {
  const h = new Date().getHours();
  const g = h >= 5 && h < 10 ? ["☀️", "อรุณสวัสดิ์! มื้อเช้าเอาอะไรดี", "noodle"]
    : h < 14 && h >= 10 ? ["🍛", "เที่ยงแล้ว หิวยัง?", "order"]
    : h < 17 && h >= 14 ? ["🧋", "บ่ายนี้ขอหวาน ๆ สักแก้วไหม", "cafe"]
    : h < 21 && h >= 17 ? ["🍲", "มื้อเย็นนี้ ชาบูหมูกระทะดีมั้ย", "shabu"]
    : ["🌙", "หิวดึกใช่มั้ยล่ะ", "general"];
  const c = CATS[g[2]];
  return `<div class="greet"><span>${g[0]} ${g[1]}</span>${c ? `<a class="chip" href="${link("explore?cat=" + g[2])}">${c[0]} ${c[1]} →</a>` : ""}</div>`;
}

// เซียมซีความหิว: แตะแล้วได้คำทำนาย + ร้านแนะนำ
const FORTUNES = [
  "ดวงวันนี้: ของหวานจะนำโชคมาให้ 🍰", "ซินแสบอกว่า กินเส้นแล้วอายุยืน 🍜", "วันนี้ห้ามอด! กินให้อิ่มแล้วค่อยลุย 💪",
  "เนื้อคู่อาจนั่งโต๊ะข้าง ๆ ร้านถัดไป 💘", "เงินทองไหลมา แต่หมดที่ร้านนี้ 😆", "ความสุขอยู่ที่ช้อนแรก ✨",
  "ใครเลี้ยงข้าววันนี้ จะได้บุญสามเท่า 🙏", "กินเผ็ดหน่อย ดวงจะร้อนแรง 🌶️", "ชาเย็นหนึ่งแก้ว แก้ได้ทุกปัญหา 🧋"
];
let LAST_FORTUNE = -1;
function foodFortune(el) {
  if (!SHOPS.length) return;
  let i; do i = Math.floor(Math.random() * FORTUNES.length); while (i == LAST_FORTUNE && FORTUNES.length > 1);
  LAST_FORTUNE = i;
  const s = pick(SHOPS);
  el.innerHTML = `<span class="e">🥠</span><div class="grow"><b>${FORTUNES[i]}</b><div class="mut">ร้านที่ดวงเลือก: <a href="${link("shop/" + s.id)}" onclick="event.stopPropagation()">${esc(s.name)}</a> · แตะอีกครั้งเพื่อเสี่ยงใหม่</div></div>`;
  popAt(["🥠", "✨", "🍀", "⭐"], 8);
  if (navigator.vibrate) navigator.vibrate(30);
}
function fortuneBox() {
  return `<div class="craving" role="button" tabindex="0" onclick="foodFortune(this)" onkeydown="if(event.key=='Enter')foodFortune(this)"><span class="e">🥠</span><div class="grow"><b>เซียมซีความหิว</b><div class="mut">แตะเพื่อเสี่ยงทายว่าวันนี้ดวงจะพาไปกินร้านไหน</div></div><span style="font-size:1.3rem">✨</span></div>`;
}

mountFloaties();
mountScrollbar();

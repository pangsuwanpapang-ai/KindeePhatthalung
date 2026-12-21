// ===== หน้าแรก =====

function homePage() {
  const today = shopOfDay(), top = ranked().slice(0, 8);
  const rec = recent.map(shopById).filter(Boolean).slice(0, 8);
  const nRev = revs.length;
  const hb = HERO.imgs.filter(Boolean);
  if (hb.length > 1) heroSlides();
  return `<section class="hh ${hb.length ? "has-img tint-" + esc(HERO.tint) : ""}">${hb.map((p, i) => `<div class="hbg ${i == HERO_I % hb.length ? "on" : ""}" style="background-image:url('${esc(p)}')"></div>`).join("")}<span class="kicker">🍓 เมืองพัทลุง · ${SHOPS.length} ร้านในระบบ</span>
<h1>วันนี้กิน<em>อะไรดี?</em></h1><p>รวมร้านอร่อยในอำเภอเมืองพัทลุง ค้นหา สุ่ม และอ่านรีวิวจากคนกินจริง</p>${greeting()}
<form class="search" onsubmit="event.preventDefault();go('explore?q='+encodeURIComponent(this.q.value.trim()))"><input name="q" type="search" placeholder="ค้นหาร้าน เมนู หรือย่าน เช่น ก๋วยเตี๋ยวเรือ" aria-label="ค้นหา"></form>
<div class="stat"><span><b>${SHOPS.length}</b> ร้าน</span><span><b>${Object.keys(CATS).length}</b> หมวด</span>${nRev ? `<span><b>${nRev}</b> รีวิว</span>` : ""}</div></section>

<div class="play2">
<div class="cta-wheel${playBg("wheel")[0]}" role="button" tabindex="0" onclick="go('random')" onkeydown="if(event.key=='Enter')go('random')" aria-label="ไปหน้าวงล้อเสี่ยงทาย">${playBg("wheel")[1]}
<div class="mini-wheel" aria-hidden="true"><div class="mw-disc"></div><div class="mw-hub">🎡</div><div class="mw-ptr"></div></div>
<div class="cw-txt"><span class="cw-tag">🔥 ฮิตสุดในเว็บ</span><b>คิดไม่ออก? ให้วงล้อเลือกให้!</b>
<span>หมุนทีเดียว ลุ้นจาก ${SHOPS.length} ร้านในพัทลุง เลือกหมวดหรืองบก่อนหมุนก็ได้</span>
<span class="cw-btn">หมุนเลย! <i>→</i></span></div></div>
${fortuneBox()}
</div>
<a class="gm-promo" href="${link("play")}"><span class="gp-pet">${tigerBody()}</span><span class="gp-txt"><span class="gp-tag">🎮 เกมใหม่!</span><b>น้องกินดีหิวมาก!</b><span>ช่วยน้องเสือรับอาหาร ยิ่งกินพุงยิ่งป่อง ได้ XP เข้าบัตรนักชิมด้วย${GAME.best ? ` · สถิติคุณ ${GAME.best}` : ""}</span></span><span class="gp-rain" aria-hidden="true"><i>🍜</i><i>🍰</i><i>🍗</i><i>🌶️</i><i>🍩</i></span><span class="gp-btn">เล่นเลย ▶</span></a>

${secHead("หมวดหมู่")}
<div class="cats">${Object.entries(CATS).map(([k, c]) => {
    const im = CAT_IMG[k], n = SHOPS.filter(s => s.cat == k).length;
    return `<a class="cat ${im ? "pic" : ""}" href="${link("explore?cat=" + k)}" style="--c:${c[2]};${im ? "" : `background:linear-gradient(160deg,${c[2]},${c[2]}cc)`}">${im ? `<span class="ci" style="background-image:url('${esc(im)}')"></span>` : `<span class="e">${c[0]}</span>`}<span class="cl"><i>${c[0]}</i><span><b>${c[1]}</b><small>${n} ร้าน</small></span></span></a>`;
  }).join("")}</div>

${today ? `${secHead("✨ ร้านแนะนำวันนี้")}
<div class="today" role="link" tabindex="0" onclick="go('shop/${today.id}')" onkeydown="if(event.key=='Enter')go('shop/${today.id}')"><div class="pic" ${picStyle(today)}>${picEmoji(today)}</div>
<div class="bd"><span class="chip acc">เปลี่ยนทุกวัน</span><h3>${esc(today.name)}</h3><div class="row mut">${CATS[today.cat] ? `<span>${CATS[today.cat][0]} ${CATS[today.cat][1]}</span>` : ""}${ratingHTML(today.id)}${openBadge(today)}</div>
${today.desc ? `<div class="mut">${esc(today.desc.length > 110 ? today.desc.slice(0, 110) + "…" : today.desc)}</div>` : ""}<div><span class="btn sm">ดูร้านนี้ →</span></div></div></div>` : ""}

${secHead(revs.length ? "🔥 ยอดนิยม" : "🍽️ ร้านในระบบ", "ดูทั้งหมด", link("explore"))}
<div class="sgrid">${top.map(shopCard).join("")}</div>

${rec.length ? `${secHead("🕒 ร้านที่เพิ่งดู")}<div class="sgrid">${rec.slice(0, 4).map(shopCard).join("")}</div>` : ""}
${NEWS.length ? `${secHead("📰 ข่าวล่าสุด", "ดูทั้งหมด", link("news"))}<div class="grid">${NEWS.slice(0, 3).map(newsCard).join("")}</div>` : ""}
${VIDEOS.length ? `${secHead("🎬 พาไปกิน", "ดูทั้งหมด", link("videos"))}<div class="grid">${VIDEOS.slice(0, 2).map(videoCard).join("")}</div>` : ""}`;
}

// สไลด์รูปพื้นหลังแถบหัว: เปลี่ยนทุก 6 วินาที และหยุดเองเมื่อออกจากหน้าแรก
// HERO_I = รูปที่แสดงอยู่ (จำไว้ หน้าวาดใหม่ก็ไม่ย้อนกลับไปรูปแรก)
// เปลี่ยนรูปทุกเครื่อง: ถ้าเครื่องตั้ง "ลดภาพเคลื่อนไหว" ไว้ จะสลับทันทีโดยไม่เฟด/ซูม (ดู CSS)
let HERO_TIMER = null, HERO_I = 0;
function heroSlides() {
  if (HERO_TIMER) return; // ตัวจับเวลาทำงานอยู่แล้ว
  HERO_TIMER = setInterval(() => {
    const l = $$(".hh .hbg");
    if (!l.length) { clearInterval(HERO_TIMER); HERO_TIMER = null; return } // ออกจากหน้าแรกแล้ว
    if (document.hidden || l.length < 2) return;
    HERO_I = (HERO_I + 1) % l.length;
    l.forEach((x, j) => x.classList.toggle("on", j == HERO_I));
  }, 6000);
}

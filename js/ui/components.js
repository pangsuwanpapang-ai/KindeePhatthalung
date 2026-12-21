// ===== components.js: ส่วนที่ใช้ซ้ำ (การ์ดร้าน แถบบน แถบล่าง ท้ายเว็บ) =====

// พื้นหลังรูปร้าน (มีรูปใช้รูป ไม่มีใช้สีหมวด + อีโมจิ)
const picStyle = s => shopImg(s) ? `style="background-image:url('${esc(shopImg(s))}')"` : `style="background:${catBg(s.cat)}"`;
const picEmoji = s => shopImg(s) ? "" : (CATS[s.cat] ? CATS[s.cat][0] : "🍽️");

// ===== แผนที่ในหน้าร้าน/ข่าว: แสดงเฉพาะร้านที่ปักหมุดแม่นแล้ว ไม่งั้นบอกตรง ๆ ว่ายังไม่ปักหมุด =====
// ป้ายปุ่มนำทาง: ปักหมุดแล้ว = นำทาง, ยังไม่ปัก = ค้นหาแผนที่ (ไม่พาไปผิดที่)
const navAct = p => pinned(p) ? ["🧭", "นำทาง"] : ["🔎", "ค้นแผนที่"];
function mapBlock(p, tel) {
  const telBtn = tel ? `<a class="btn sm" href="tel:${esc(tel)}">📞 โทรถามทาง</a>` : "";
  if (canEmbed(p)) return `<iframe class="map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${esc(mapEmbed(p))}" title="แผนที่ ${esc(p.name || "")}"></iframe>
<div class="row between" style="margin-top:8px;gap:8px;flex-wrap:wrap"><span class="mut" style="font-size:.85rem">✅ ปักหมุดตำแหน่งจริงแล้ว</span><span class="row" style="gap:8px;flex-wrap:wrap">${mapLink(p) || !p.name ? "" : `<a class="btn sm alt" href="${esc(shopSearch(p))}" target="_blank" rel="noopener">🏪 ดูร้านใน Google Maps</a>`}<a class="btn sm" href="${esc(maps(p))}" target="_blank" rel="noopener">🧭 นำทางไปที่นี่</a></span></div>`;
  if (mapLink(p)) return `<div class="nomap ok"><span class="nm-ic">📍</span><b>มีหมุดบน Google Maps แล้ว</b><span class="mut">แตะปุ่มด้านล่างเพื่อเปิดหมุดและนำทางได้เลย</span>
<div class="row" style="justify-content:center"><a class="btn sm" href="${esc(maps(p))}" target="_blank" rel="noopener">🧭 เปิดหมุดใน Google Maps</a>${telBtn}</div></div>`;
  // ยังไม่ปักหมุด: แสดง "การ์ดที่ตั้ง" (ที่อยู่ + จุดสังเกต) แทนแผนที่
  if (p.addr || p.near) return `<div class="loccard"><div class="lc-row"><span class="lc-ic pin">📍</span><div class="grow"><small>ที่ตั้งร้าน</small><b>${esc(p.addr || (p.name || "") + " อ.เมืองพัทลุง")}</b></div></div>
${p.near ? `<div class="lc-row near"><span class="lc-ic">🚩</span><div class="grow"><small>จุดสังเกต / วิธีไป</small><span>${esc(p.near)}</span></div></div>` : ""}
<div class="row lc-btns"><button class="btn sm alt" onclick="copyAddr(this)" data-t="${esc([p.name, p.addr].filter(Boolean).join(" "))}">📋 คัดลอกที่อยู่</button><a class="btn sm alt" href="${esc(maps(p))}" target="_blank" rel="noopener">🔎 ค้นใน Google Maps</a>${telBtn}</div>
<small class="lc-note">ยังไม่ได้ปักหมุดบนแผนที่ ใช้ที่อยู่${p.near ? "และจุดสังเกต" : ""}ด้านบนช่วยหาร้าน${tel ? " หรือโทรถามทางร้านได้เลย" : ""}</small></div>`;
  return `<div class="nomap"><span class="nm-ic">🗺️</span><b>ยังไม่มีข้อมูลที่ตั้ง</b>
<span class="mut">${tel ? "โทรถามทางร้านได้เลย หรือ" : ""}ค้นชื่อร้านใน Google Maps แล้วเทียบรูปหน้าร้านก่อนไปนะ</span>
<div class="row" style="justify-content:center">${telBtn}<a class="btn sm ghost" href="${esc(maps(p))}" target="_blank" rel="noopener">🔎 ค้นชื่อใน Google Maps</a></div></div>`;
}
function copyAddr(b) {
  navigator.clipboard.writeText(b.dataset.t).then(() => toast("📋 คัดลอกที่อยู่แล้ว เอาไปวางในแอปแผนที่หรือส่งให้เพื่อนได้เลย"), () => toast(b.dataset.t));
}

function heartBtn(id) {
  const on = isLiked(id);
  return `<button class="heart ${on ? "on" : ""}" aria-label="ถูกใจ" aria-pressed="${on}" onclick="event.stopPropagation();toggleLike(${id},this)">${on ? "❤️" : "🤍"}</button>`;
}

function openBadge(s) {
  const o = openState(s);
  return o ? `<span class="chip ${o.open ? "ok" : "no"}">${o.open ? "● เปิดอยู่" : "● ปิดแล้ว"}</span>` : "";
}

// การ์ดร้าน
function shopCard(s) {
  const c = CATS[s.cat], ob = openBadge(s);
  return `<article class="card" role="link" tabindex="0" onclick="go('shop/${s.id}')" onkeydown="if(event.key=='Enter')go('shop/${s.id}')">
<div class="pic" ${picStyle(s)}>${picEmoji(s)}</div>${ob ? `<div class="badge">${ob}</div>` : ""}${heartBtn(s.id)}
<div class="bd"><div class="nm">${esc(s.name)}</div>
<div class="meta">${c ? `<span>${c[0]} ${c[1]}</span>` : ""}${s.price ? `<span>· ${esc(s.price)}</span>` : ""}</div>
<div class="meta">${ratingHTML(s.id)}</div></div></article>`;
}

const shopGrid = (list, empty) => list.length ? `<div class="grid">${list.map(shopCard).join("")}</div>` : emptyState("🍽️", empty || "ยังไม่มีร้าน");
const emptyState = (em, t, extra = "") => `<div class="empty"><span class="em">${em}</span>${t}${extra ? `<div style="margin-top:12px">${extra}</div>` : ""}</div>`;
const secHead = (title, more, moreLink) => `<div class="sec"><h2>${title}</h2>${more ? `<a href="${moreLink}">${more} →</a>` : ""}</div>`;

// ===== แถบบน / แถบล่าง / ท้ายเว็บ =====
const NAV = [["", "หน้าแรก", "🏠"], ["explore", "ค้นหาร้าน", "🔍"], ["random", "สุ่มร้าน", "🎲"], ["play", "เกม", "🎮"], ["news", "ข่าวสาร", "📰"], ["videos", "พาไปกิน", "🎬"]];

function meButton() {
  if (MEMBER_ON && !AUTH_READY) return `<span class="skel" style="width:36px;height:36px;border-radius:50%"></span>`;
  if (user) return `<a class="me-btn" href="${link("me")}" title="โปรไฟล์">${avatar(user.av, 30)}<span>${esc(user.name)}</span></a>`;
  if (MEMBER_ON) return `<a class="btn sm" href="${link("login")}" onclick="AFTER_LOGIN=routePath()">เข้าสู่ระบบ</a>`;
  return `<a class="icon-btn" href="${link("me")}" title="ร้านที่ถูกใจ" aria-label="ร้านที่ถูกใจ">❤️</a>`;
}

function renderChrome() {
  const cur = ROUTE.name;
  $("#top").innerHTML = `<div class="in"><a class="logo" href="${link("")}">${logoInner()}</a>
<nav class="links">${NAV.map(([p, l]) => `<a href="${link(p)}" class="${cur == p ? "on" : ""}">${l}</a>`).join("")}</nav>
${themeSwitch()}${meButton()}</div>`;
  const tabs = [["", "หน้าแรก", "🏠"], ["explore", "ค้นหา", "🔍"], ["random", "สุ่มเลย", "🎲", "mid"], ["news", "ข่าวสาร", "📰"], ["me", user ? "ฉัน" : "ถูกใจ", user ? "👤" : "❤️"]];
  $("#tabbar").innerHTML = tabs.map(([p, l, i, cls]) => `<a class="tab ${cls || ""} ${cur == p || (p == "me" && cur == "login") ? "on" : ""}" href="${link(p)}"><span class="i">${i}</span>${l}</a>`).join("");
}

function renderFooter() {
  const yearTH = new Date().getFullYear() + 543;
  const links = [["", "🏠", "หน้าแรก"], ["explore", "🔍", "ค้นหาร้าน"], ["random", "🎡", "วงล้อสุ่มร้าน"], ["play", "🎮", "เกมน้องกินดี"], ["news", "📰", "ข่าวสาร"], ["videos", "🎬", "พาไปกิน"], ["me", "❤️", "ร้านที่ถูกใจ"]];
  const lk = (h, e, l, c) => `<a href="${h}"${c ? ` style="--lc:${c}"` : ""}><i>${e}</i><span>${l}</span></a>`;
  $("#foot").innerHTML = `<div class="awning" aria-hidden="true"></div>
<div class="fhero"><span class="fh-food" aria-hidden="true"><i>🍜</i><i>🧋</i><i>🍗</i><i>🍰</i><i>🌶️</i><i>🍤</i></span>
<span class="fh-pet" aria-hidden="true">${tigerBody()}</span>
<div class="fh-txt"><small>ยังคิดไม่ออกว่ากินอะไรดี?</small><b>ให้น้องกินดีช่วยเลือก!</b><span>${SHOPS.length} ร้านอร่อยในเมืองพัทลุง รอให้คุณไปชิมอยู่</span></div>
<div class="fh-btns"><a class="fb1" href="${link("random")}">🎡 หมุนวงล้อ</a><a class="fb2" href="${link("play")}">🎮 เล่นเกม</a><a class="fb3" href="${link("explore")}">🔍 ค้นหาร้าน</a></div></div>
<div class="in">
<div class="fcol fbrand"><div class="logo">${logoInner()}</div>
<p class="tag">หิวเมื่อไหร่ ให้เราช่วยเลือก 🍓</p>
<p class="mut">รวมร้านอร่อยในอำเภอเมืองพัทลุง ตั้งแต่ก๋วยเตี๋ยวเจ้าเด็ด ข้าวแกงปักษ์ใต้ คาเฟ่มุมสวย ไปจนถึงชาบูหมูกระทะ ค้นหาตามงบ สุ่มร้านด้วยวงล้อ แล้วอ่านรีวิวจากคนที่ไปกินมาจริง</p>
<div class="fstat"><span class="s1"><b>${SHOPS.length}</b> ร้าน</span><span class="s2"><b>${Object.keys(CATS).length}</b> หมวด</span><span class="s3"><b>1</b> อำเภอที่อร่อยที่สุด 😋</span></div></div>
<nav class="fcol" aria-label="เมนูลัด"><h4>เมนูลัด</h4>${links.map(([p, e, l]) => lk(link(p), e, l)).join("")}</nav>
<nav class="fcol" aria-label="หมวดอาหาร"><h4>หิวอะไรอยู่?</h4>${Object.entries(CATS).map(([k, c]) => lk(link("explore?cat=" + k), c[0], c[1], c[2])).join("")}</nav>
<div class="fcol fcontact"><div class="ticket"><span class="tk-badge" aria-hidden="true">🏅</span><h4>บอกต่อร้านเด็ด</h4>
<p>กินร้านไหนแล้วติดใจ มารีวิวพร้อมแนบรูปเด็ด ๆ ช่วยให้คนพัทลุงเจอร้านอร่อยง่ายขึ้น <b>ยิ่งรีวิว ยิ่งได้เหรียญเข้าบัตรนักชิม</b></p>
<a class="btn sm" href="${link("me")}">✍️ ร่วมรีวิวกับเรา</a>
<p class="tk-note">เจอข้อมูลผิด ร้านย้าย หรือร้านปิดแล้ว? เขียนบอกไว้ในรีวิวร้านนั้นได้เลย ทีมงานอ่านทุกรีวิวแล้วอัปเดตให้</p></div></div></div>
<div class="fbottom"><div class="in2">
<p class="mut small">ℹ️ ข้อมูลร้านรวบรวมจากหน้าร้านบน Wongnai, Google Maps และทีมงาน เวลาเปิด-ปิดและราคาอาจเปลี่ยนได้ แนะนำโทรเช็กก่อนไป · คะแนนและรีวิวมาจากสมาชิกของเว็บนี้</p>
<div class="row between" style="gap:12px"><span class="mut small">© ${yearTH} กินไหนดี พัทลุง · ทำด้วย <span class="beat">💗</span> เพื่อคนหิวในพัทลุง</span><button class="totop" onclick="scrollTo({top:0,behavior:'smooth'})" aria-label="กลับขึ้นด้านบน"><i>🚀</i><span>กลับขึ้นด้านบน</span></button></div></div></div>`;
}

// ===== ดูรูปเต็มจอ (ปัดซ้าย/ขวา, ลูกศร, Esc) =====
let LB = null; // {items:[{src,cap}], i}
function openLightbox(items, i = 0) {
  if (!items.length) return;
  LB = { items, i };
  let el = $("#lb");
  if (!el) {
    el = document.createElement("div"); el.id = "lb"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
    el.onclick = e => { if (e.target == el || e.target.classList.contains("lb-stage")) closeLightbox() };
    let x0 = null;
    el.addEventListener("touchstart", e => x0 = e.touches[0].clientX, { passive: true });
    el.addEventListener("touchend", e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) lbStep(dx < 0 ? 1 : -1); x0 = null });
    document.body.append(el);
  }
  lbDraw(); el.classList.add("on"); document.body.style.overflow = "hidden";
}
function lbDraw() {
  const { items, i } = LB, it = items[i], n = items.length;
  $("#lb").innerHTML = `<button class="lb-x" onclick="closeLightbox()" aria-label="ปิด">✕</button>
${n > 1 ? `<button class="lb-nav l" onclick="lbStep(-1)" aria-label="รูปก่อนหน้า">‹</button><button class="lb-nav r" onclick="lbStep(1)" aria-label="รูปถัดไป">›</button>` : ""}
<div class="lb-stage"><img src="${esc(it.src)}" alt="${esc(it.cap || "")}"></div>
<div class="lb-cap">${it.cap ? `<b>${esc(it.cap)}</b>` : ""}${n > 1 ? `<span>${i + 1} / ${n}</span>` : ""}</div>`;
}
function lbStep(d) { if (!LB) return; LB.i = (LB.i + d + LB.items.length) % LB.items.length; lbDraw() }
function closeLightbox() { const el = $("#lb"); if (el) el.classList.remove("on"); document.body.style.overflow = ""; LB = null }
addEventListener("keydown", e => {
  if (!LB) return;
  if (e.key == "Escape") closeLightbox();
  if (e.key == "ArrowRight") lbStep(1);
  if (e.key == "ArrowLeft") lbStep(-1);
});

// ===== สวิตช์เปลี่ยนธีม: บอกโหมดปัจจุบันชัด ๆ และปุ่มเลื่อนได้ =====
function themeSwitch() {
  const d = isDark();
  return `<button class="theme-sw ${d ? "dark" : ""}" onclick="toggleTheme()" role="switch" aria-checked="${d}" aria-label="โหมดมืด" title="${d ? "แตะเพื่อเปลี่ยนเป็นโหมดสว่าง ☀️" : "แตะเพื่อเปลี่ยนเป็นโหมดมืด 🌙"}">
<span class="track"><span class="sky">${d ? "✦ ✧" : "☁"}</span><span class="knob">${d ? "🌙" : "☀️"}</span></span>
<span class="lbl"><b><span class="w">โหมด</span>${d ? "มืด" : "สว่าง"}</b><small>แตะเพื่อเปลี่ยน</small></span></button>`;
}

// ===== โลโก้: หมุดแผนที่ + ชามก๋วยเตี๋ยว + ไอน้ำเป็น "?" (ไฟล์เดียวกับ images/logo.svg) =====
let LOGO_N = 0;
function logoMark() {
  const n = ++LOGO_N; // id ของ gradient ต้องไม่ซ้ำกัน เพราะโลโก้อยู่ทั้งหัวและท้ายเว็บ
  return `<svg class="mk" viewBox="0 0 48 52" aria-hidden="true"><defs>
<linearGradient id="kdPin${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5d8f"/><stop offset=".55" stop-color="#ff7a6b"/><stop offset="1" stop-color="#ffb546"/></linearGradient>
<linearGradient id="kdBowl${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6f91"/><stop offset="1" stop-color="#e8436a"/></linearGradient></defs>
<ellipse class="shadow" cx="24" cy="49.5" rx="7" ry="1.8" fill="#c93f78" opacity=".25"/>
<g class="pin"><path d="M24 2C12.4 2 4 10.6 4 21.4 4 35 24 49 24 49S44 35 44 21.4C44 10.6 35.6 2 24 2Z" fill="url(#kdPin${n})"/>
<path d="M11 12.5C13.5 8 18 5.5 23 5.2" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".45"/>
<circle cx="24" cy="21.5" r="13.2" fill="#fff"/>
<path d="M31 9.6 35.6 20M33.6 9 37 19.6" stroke="#a86b45" stroke-width="1.5" stroke-linecap="round"/>
<g class="steam"><path d="M20.6 11.6a3.4 3.4 0 1 1 4.6 3.2c-1 .45-1.3 1-1.3 2" stroke="#ffb546" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="23.9" cy="18.4" r="1.05" fill="#ffb546"/></g>
<path d="M13.2 21.4h21.6a10.8 8.6 0 0 1-21.6 0Z" fill="url(#kdBowl${n})"/>
<rect x="12.2" y="19.8" width="23.6" height="2.6" rx="1.3" fill="#c93f78"/>
<path d="M17.5 25.2q3 1.8 6.5 0t6.5 0" stroke="#fff" stroke-width="1.2" stroke-linecap="round" fill="none" opacity=".8"/>
<path class="spark" d="M15.6 13.2l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" fill="#ff8fb1"/></g></svg>`;
}
const logoInner = () => `${logoMark()}<span class="wm"><b>กินไหนดี</b><small>📍 พัทลุง</small></span>`;

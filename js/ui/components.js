// ===== components.js: ส่วนที่ใช้ซ้ำ (การ์ดร้าน แถบบน แถบล่าง ท้ายเว็บ) =====

// พื้นหลังรูปร้าน (มีรูปใช้รูป ไม่มีใช้สีหมวด + อีโมจิ)
const picStyle = s => shopImg(s) ? `style="background-image:url('${esc(shopImg(s))}')"` : `style="background:${catBg(s.cat)}"`;
const picEmoji = s => shopImg(s) ? "" : (CATS[s.cat] ? CATS[s.cat][0] : "🍽️");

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
const NAV = [["", "หน้าแรก", "🏠"], ["explore", "ค้นหาร้าน", "🔍"], ["random", "สุ่มร้าน", "🎲"], ["news", "ข่าวสาร", "📰"], ["videos", "พาไปกิน", "🎬"]];

function meButton() {
  if (MEMBER_ON && !AUTH_READY) return `<span class="skel" style="width:36px;height:36px;border-radius:50%"></span>`;
  if (user) return `<a class="me-btn" href="${link("me")}" title="โปรไฟล์">${avatar(user.av, 30)}<span>${esc(user.name)}</span></a>`;
  if (MEMBER_ON) return `<a class="btn sm" href="${link("login")}" onclick="AFTER_LOGIN=routePath()">เข้าสู่ระบบ</a>`;
  return `<a class="icon-btn" href="${link("me")}" title="ร้านที่ถูกใจ" aria-label="ร้านที่ถูกใจ">❤️</a>`;
}

function renderChrome() {
  const cur = ROUTE.name;
  $("#top").innerHTML = `<div class="in"><a class="logo" href="${link("")}"><span class="mk">🍜</span><span>กินไหนดี<small>พัทลุง</small></span></a>
<nav class="links">${NAV.map(([p, l]) => `<a href="${link(p)}" class="${cur == p ? "on" : ""}">${l}</a>`).join("")}</nav>
<button class="icon-btn" onclick="toggleTheme()" aria-label="สลับโหมดสว่าง/มืด" title="สลับโหมดสว่าง/มืด">${isDark() ? "☀️" : "🌙"}</button>${meButton()}</div>`;
  const tabs = [["", "หน้าแรก", "🏠"], ["explore", "ค้นหา", "🔍"], ["random", "สุ่มเลย", "🎲", "mid"], ["news", "ข่าวสาร", "📰"], ["me", user ? "ฉัน" : "ถูกใจ", user ? "👤" : "❤️"]];
  $("#tabbar").innerHTML = tabs.map(([p, l, i, cls]) => `<a class="tab ${cls || ""} ${cur == p || (p == "me" && cur == "login") ? "on" : ""}" href="${link(p)}"><span class="i">${i}</span>${l}</a>`).join("");
}

function renderFooter() {
  $("#foot").innerHTML = `<div class="in"><div><div class="logo" style="margin-bottom:6px"><span class="mk">🍜</span><span>กินไหนดี<small>พัทลุง</small></span></div>
<div class="mut" style="max-width:420px">รวมร้านอาหารและคาเฟ่ในอำเภอเมือง จังหวัดพัทลุง ค้นหา สุ่ม และรีวิวร้านอร่อยได้ในที่เดียว</div></div>
<div class="mut"><b style="color:var(--ink)">ติดต่อเรา</b><br>📞 <a href="tel:${CONTACT_TEL}">${CONTACT_TEL.replace(/(\d{3})(\d{3})(\d{4})/, "$1-$2-$3")}</a><br>รู้จักร้านอร่อยที่ยังไม่มีในเว็บ? โทรบอกเราได้เลย</div>
<div class="mut"><b style="color:var(--ink)">ที่มาข้อมูล</b><br>ข้อมูลร้านรวบรวมจากหน้าร้านบน Wongnai<br>รีวิวและคะแนนมาจากสมาชิกของเว็บ</div></div>`;
}

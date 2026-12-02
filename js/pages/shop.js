// ===== หน้าร้าน: ข้อมูล แผนที่ รีวิว และร้านคล้ายกัน =====

let RS = 5; // ดาวที่เลือกในฟอร์มรีวิว

function shopPage(id) {
  const s = shopById(id);
  if (!s) return emptyState("🤔", "ไม่พบร้านนี้ อาจถูกลบไปแล้ว", `<a class="btn" href="${link("explore")}">ดูร้านทั้งหมด</a>`);
  if (recent[0] != s.id) addRecent(s.id);
  const c = CATS[s.cat], o = openState(s), liked = isLiked(s.id);
  const similar = SHOPS.filter(x => x.id != s.id && x.cat == s.cat).slice(0, 4);
  const url = location.href.split("#")[0] + link("shop/" + s.id);
  return `<div class="cover" ${picStyle(s)}>${picEmoji(s)}<button class="icon-btn back" onclick="history.length>1?history.back():go('explore')" aria-label="ย้อนกลับ">←</button></div>
<div class="shop-head"><div class="row" style="margin-bottom:6px">${c ? `<a class="chip" href="${link("explore?cat=" + s.cat)}" style="text-decoration:none">${c[0]} ${c[1]}</a>` : ""}${s.sub ? `<span class="chip">${esc(s.sub)}</span>` : ""}${o ? `<span class="chip ${o.open ? "ok" : "no"}">${o.text}</span>` : ""}</div>
<h1>${esc(s.name)}</h1><div class="row" style="margin-top:6px">${ratingHTML(s.id)}${s.price ? `<span class="mut">· 💰 ${esc(s.price)}</span>` : ""}</div>
<div class="actions"><a class="act" href="${maps(s)}" target="_blank" rel="noopener"><span class="i">🧭</span>นำทาง</a>
<a class="act ${s.tel ? "" : "off"}" href="${s.tel ? "tel:" + esc(s.tel) : "#"}"><span class="i">📞</span>โทร</a>
<button class="act" onclick="toggleLike(${s.id})"><span class="i">${liked ? "❤️" : "🤍"}</span>${liked ? "ถูกใจแล้ว" : "ถูกใจ"}</button>
<button class="act" onclick="shareLink(${esc(JSON.stringify(s.name + " - กินไหนดี พัทลุง"))},'${esc(url)}')"><span class="i">🔗</span>แชร์</button></div></div>

<div class="cols" style="margin-top:16px"><div>
${s.desc ? `<div class="box"><h2 style="font-size:1.1rem;margin-bottom:6px">จุดเด่นของร้าน</h2>${esc(s.desc)}</div>` : ""}
<div class="box"><h2 style="font-size:1.1rem;margin-bottom:10px">ข้อมูลร้าน</h2><div class="info">
<span class="i">📍</span><span>${esc(s.addr || NA)}</span>
<span class="i">🕒</span><span>${esc(s.hours || NA)}</span>
<span class="i">💰</span><span>${esc(s.price || NA)}</span>
<span class="i">📞</span><span>${s.tel ? `<a href="tel:${esc(s.tel)}">${esc(s.tel.replace(/^(\d{3})(\d{3})(\d+)$/, "$1-$2-$3"))}</a>` : NA}</span></div>
<iframe class="map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${mapEmbed(s)}" title="แผนที่ ${esc(s.name)}"></iframe>
<div class="mut" style="margin-top:6px">ตำแหน่งบนแผนที่ค้นหาจากชื่อและที่อยู่ร้าน อาจคลาดเคลื่อนได้</div></div>
</div><div>${reviewsBlock(s)}</div></div>
${similar.length ? `${secHead("ร้านอื่นในหมวดนี้", "ดูทั้งหมด", link("explore?cat=" + s.cat))}<div class="grid">${similar.map(shopCard).join("")}</div>` : ""}`;
}

function reviewsBlock(s) {
  if (!MEMBER_ON) return `<div class="box center"><div style="font-size:2rem">⭐</div><b>ระบบรีวิวกำลังจะเปิด</b><div class="mut">เร็ว ๆ นี้สมาชิกจะรีวิวและให้คะแนนร้านได้</div></div>`;
  const rv = shopRevs(s.id), n = rv.length, a = avg(s.id);
  const dist = [5, 4, 3, 2, 1].map(k => [k, rv.filter(r => r.s == k).length]);
  return `<div class="box"><h2 style="font-size:1.1rem;margin-bottom:10px">รีวิว (${n})</h2>
${!REVS_READY ? `<div class="skel" style="height:80px"></div>` : n ? `<div class="rsum"><div class="center"><div class="big">${a.toFixed(1)}</div><div class="stars">${"★".repeat(Math.round(a))}${"☆".repeat(5 - Math.round(a))}</div><div class="mut">${n} รีวิว</div></div>
<div class="bars">${dist.map(([k, c]) => `<div class="bar"><span>${k}</span><i><b style="width:${n ? c / n * 100 : 0}%"></b></i><span>${c}</span></div>`).join("")}</div></div>` : ""}
${reviewForm(s)}
<div style="margin-top:8px">${rv.map(r => `<div class="rv">${avatar(r.av, 38)}<div class="grow"><div class="row between"><b>${esc(r.u)}</b><span class="mut" style="font-size:.8rem">${ago(r.d)}</span></div><div class="stars" style="font-size:.85rem">${"★".repeat(r.s)}${"☆".repeat(5 - r.s)}</div><div class="t">${esc(r.t)}</div>${user && r.uid == user.uid ? `<button class="btn alt sm" style="margin-top:6px" onclick="removeReview(${s.id})">🗑️ ลบรีวิวของฉัน</button>` : ""}</div></div>`).join("") || (REVS_READY ? `<div class="mut center" style="padding:10px">ยังไม่มีรีวิว มาเป็นคนแรกกัน!</div>` : "")}</div></div>`;
}

function reviewForm(s) {
  if (!AUTH_READY) return "";
  if (!user) return `<div class="private center">อยากบอกต่อความอร่อย?<div style="margin-top:8px"><button class="btn" onclick="needLogin('shop/${s.id}')">เข้าสู่ระบบเพื่อรีวิว</button></div></div>`;
  if (myReview(s.id)) return "";
  return `<div class="private"><b>ให้คะแนนร้านนี้</b><div class="stars-in" role="radiogroup" aria-label="คะแนน">${[1, 2, 3, 4, 5].map(i => `<button class="star ${i <= RS ? "on" : ""}" role="radio" aria-checked="${i == RS}" aria-label="${i} ดาว" onclick="RS=${i};$$('.stars-in .star').forEach((b,j)=>b.classList.toggle('on',j<${i}))">★</button>`).join("")}</div>
<textarea id="rvt" rows="3" maxlength="1000" placeholder="ชอบอะไร เมนูไหนเด็ด บรรยากาศเป็นยังไง"></textarea><div class="row between"><span id="rvm" class="mut"></span><button class="btn" onclick="submitReview(${s.id})">ส่งรีวิว</button></div></div>`;
}

async function submitReview(id) {
  const t = $("#rvt").value.trim(), m = $("#rvm");
  if (t.length < 3) { m.textContent = "เขียนอย่างน้อย 3 ตัวอักษร"; return }
  if (hasBad(t)) { m.textContent = "มีคำไม่เหมาะสม"; return }
  m.textContent = "⏳ กำลังส่ง...";
  try { await saveReview(id, RS, t); $("#rvt").value = ""; RS = 5; toast("🙏 ขอบคุณสำหรับรีวิว!") }
  catch (e) { m.textContent = "ส่งไม่สำเร็จ: " + authErr(e) }
}

async function removeReview(sid) {
  if (!confirm("ลบรีวิวนี้ใช่ไหม?")) return;
  try { await deleteReview(sid); toast("ลบรีวิวแล้ว") } catch (e) { toast("ลบไม่สำเร็จ: " + authErr(e)) }
}

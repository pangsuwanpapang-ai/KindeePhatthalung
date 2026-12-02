// ===== ข่าวสาร: รายการข่าว และหน้าข่าวแต่ละข่าว (#/news/:id) =====

// รหัสข่าวสำหรับลิงก์ (ข่าวเก่าที่ยังไม่มี id ใช้ลำดับแทน)
const newsKey = (n, i) => String(n.id || i);
const newsByKey = k => NEWS.find((n, i) => newsKey(n, i) == k);

// สถานที่ของข่าว: ผูกกับร้านในเว็บ (sid) หรือใส่ที่ตั้งเอง (where/addr/loc)
const newsPlace = n => { const s = n.sid && shopById(n.sid); return s ? { ...s, shop: s } : { name: n.where, addr: n.addr, loc: n.loc } };

function newsCard(n, i) {
  const p = newsPlace(n), k = newsKey(n, i), go_ = `go('news/${esc(k)}')`;
  return `<article class="news" role="link" tabindex="0" onclick="${go_}" onkeydown="if(event.key=='Enter')${go_}"><div class="pic" ${n.u ? `style="background-image:url('${esc(n.u)}')"` : ""}>${n.u ? "" : "📰"}</div>
<div class="bd">${n.k ? `<span class="chip acc">${esc(n.k)}</span>` : ""}<h3>${esc(n.t)}</h3>${n.b ? `<div class="mut clamp">${esc(n.b)}</div>` : ""}
${hasPlace(p) ? `<div class="nwhere">📍 <span>${esc(p.name || p.addr || "ดูตำแหน่งบนแผนที่")}</span></div>` : ""}
<div class="row between nfoot"><span class="more">อ่านต่อ →</span>${hasPlace(p) ? `<a class="btn sm" href="${esc(maps(p))}" target="_blank" rel="noopener" onclick="event.stopPropagation()">🧭 นำทาง</a>` : ""}</div></div></article>`;
}

function newsPage() {
  return `${secHead("📰 ข่าวสารและประชาสัมพันธ์")}<div class="mut" style="margin-top:-4px">ร้านเปิดใหม่ เมนูใหม่ และโปรโมชั่นในเมืองพัทลุง · แตะข่าวเพื่ออ่านต่อและดูแผนที่</div>
${NEWS.length ? `<div class="grid" style="margin-top:14px">${NEWS.map(newsCard).join("")}</div>` : emptyState("📭", "ยังไม่มีข่าวในตอนนี้ แวะมาดูใหม่เร็ว ๆ นี้นะ")}`;
}

// หน้าข่าวเต็ม: รูปใหญ่ เนื้อหาเต็ม แผนที่ ปุ่มนำทาง/โทร/ดูร้าน/แชร์ และข่าวอื่น
function newsDetail(k) {
  const n = newsByKey(k);
  if (!n) return emptyState("🤔", "ไม่พบข่าวนี้ อาจถูกลบไปแล้ว", `<a class="btn" href="${link("news")}">ดูข่าวทั้งหมด</a>`);
  const p = newsPlace(n), has = hasPlace(p), s = p.shop;
  const url = location.href.split("#")[0] + link("news/" + k);
  const others = NEWS.map((x, i) => [x, i]).filter(([x, i]) => newsKey(x, i) != k).slice(0, 3);
  const back = `history.length>1?history.back():go('news')`;
  return `<div class="cover ncover" ${n.u ? `style="background-image:url('${esc(n.u)}')"` : ""}>${n.u ? "" : "📰"}<button class="icon-btn back" onclick="${back}" aria-label="ย้อนกลับ">←</button>${n.u ? `<button class="zoom" onclick="openLightbox([{src:'${esc(n.u)}',cap:${esc(JSON.stringify(n.t))}}])" aria-label="ดูรูปเต็ม">🔍</button>` : ""}</div>
<div class="shop-head">${n.k ? `<span class="chip acc">${esc(n.k)}</span>` : ""}<h1 style="margin-top:6px">${esc(n.t)}</h1>
<div class="actions">${has ? `<a class="act" href="${esc(maps(p))}" target="_blank" rel="noopener"><span class="i">🧭</span>นำทาง</a>` : ""}
${s && s.tel ? `<a class="act" href="tel:${esc(s.tel)}"><span class="i">📞</span>โทร</a>` : ""}
${s ? `<a class="act" href="${link("shop/" + s.id)}"><span class="i">🍽️</span>ดูร้าน</a>` : ""}
<button class="act" onclick="shareLink(${esc(JSON.stringify(n.t + " - กินไหนดี พัทลุง"))},'${esc(url)}')"><span class="i">🔗</span>แชร์</button></div></div>

<div class="cols" style="margin-top:16px"><div>
${n.b ? `<div class="box"><h2 style="font-size:1.1rem;margin-bottom:6px">รายละเอียด</h2><div class="nbody">${esc(n.b)}</div></div>` : ""}
${s ? `<div class="box"><h2 style="font-size:1.1rem;margin-bottom:10px">ร้านในข่าวนี้</h2>${shopCard(s)}</div>` : ""}
</div><div>
${has ? `<div class="box"><h2 style="font-size:1.1rem;margin-bottom:10px">📍 ที่ตั้ง</h2><div class="info">
${p.name ? `<span class="i">🏠</span><span><b>${esc(p.name)}</b></span>` : ""}
<span class="i">📍</span><span>${esc(p.addr || NA)}</span>
${s && s.hours ? `<span class="i">🕒</span><span>${esc(s.hours)}</span>` : ""}</div>
<iframe class="map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${esc(mapEmbed(p))}" title="แผนที่ ${esc(p.name || n.t)}"></iframe>
<div class="row between" style="margin-top:8px"><span class="mut" style="font-size:.85rem">${geo(p) ? "📍 ปักหมุดตามพิกัด" : "ตำแหน่งค้นจากชื่อและที่อยู่ อาจคลาดเคลื่อนได้"}</span><a class="btn sm" href="${esc(maps(p))}" target="_blank" rel="noopener">🧭 เปิดใน Google Maps</a></div></div>`
    : `<div class="box mut center">ข่าวนี้ไม่ได้ระบุสถานที่</div>`}
</div></div>
${others.length ? `${secHead("📰 ข่าวอื่น ๆ", "ดูทั้งหมด", link("news"))}<div class="grid">${others.map(([x, i]) => newsCard(x, i)).join("")}</div>` : ""}`;
}

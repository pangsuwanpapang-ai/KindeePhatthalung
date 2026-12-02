// ===== หน้าข่าวสาร =====

// สถานที่ของข่าว: ผูกกับร้านในเว็บ (sid) หรือใส่ที่ตั้งเอง (where/addr/loc)
const newsPlace = n => { const s = n.sid && shopById(n.sid); return s ? { ...s, shop: s } : { name: n.where, addr: n.addr, loc: n.loc } };

function newsCard(n, i) {
  const p = newsPlace(n), has = hasPlace(p);
  return `<article class="news"><div class="pic" ${n.u ? `style="background-image:url('${esc(n.u)}')"` : ""}>${n.u ? "" : "📰"}</div>
<div class="bd">${n.k ? `<span class="chip acc">${esc(n.k)}</span>` : ""}<h3 style="font-size:1.05rem;margin:6px 0 4px">${esc(n.t)}</h3><div class="mut" style="white-space:pre-wrap">${esc(n.b)}</div>
${has ? `<div class="nplace"><div class="where">📍 <span><b>${esc(p.name || "ดูตำแหน่ง")}</b>${p.addr ? `<br><span class="mut">${esc(p.addr)}</span>` : ""}</span></div>
<div class="row"><a class="btn sm" href="${esc(maps(p))}" target="_blank" rel="noopener">🧭 นำทาง</a><button class="btn alt sm" onclick="newsMap(this,${i})">🗺️ ดูแผนที่</button>${p.shop ? `<a class="btn alt sm" href="${link("shop/" + p.shop.id)}">🍽️ ดูร้าน</a>` : ""}</div><div class="nmap"></div></div>` : ""}</div></article>`;
}

// เปิด/ปิดแผนที่ในการ์ดข่าว (โหลดแผนที่เมื่อกดเท่านั้น หน้าจะได้ไม่ช้า)
function newsMap(btn, i) {
  const box = btn.closest(".nplace").querySelector(".nmap"), on = !box.innerHTML;
  box.innerHTML = on ? `<iframe class="map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${esc(mapEmbed(newsPlace(NEWS[i])))}" title="แผนที่"></iframe>` : "";
  btn.textContent = on ? "🙈 ซ่อนแผนที่" : "🗺️ ดูแผนที่";
}

function newsPage() {
  return `${secHead("📰 ข่าวสารและประชาสัมพันธ์")}<div class="mut" style="margin-top:-4px">ร้านเปิดใหม่ เมนูใหม่ และโปรโมชั่นในเมืองพัทลุง</div>
${NEWS.length ? `<div class="grid" style="margin-top:14px">${NEWS.map(newsCard).join("")}</div>` : emptyState("📭", "ยังไม่มีข่าวในตอนนี้ แวะมาดูใหม่เร็ว ๆ นี้นะ")}`;
}
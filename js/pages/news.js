// ===== หน้าข่าวสาร =====

const newsCard = n => `<article class="news"><div class="pic" ${n.u ? `style="background-image:url('${esc(n.u)}')"` : ""}>${n.u ? "" : "📰"}</div>
<div class="bd">${n.k ? `<span class="chip acc">${esc(n.k)}</span>` : ""}<h3 style="font-size:1.05rem;margin:6px 0 4px">${esc(n.t)}</h3><div class="mut" style="white-space:pre-wrap">${esc(n.b)}</div></div></article>`;

function newsPage() {
  return `${secHead("📰 ข่าวสารและประชาสัมพันธ์")}<div class="mut" style="margin-top:-4px">ร้านเปิดใหม่ เมนูใหม่ และโปรโมชั่นในเมืองพัทลุง</div>
${NEWS.length ? `<div class="grid" style="margin-top:14px">${NEWS.map(newsCard).join("")}</div>` : emptyState("📭", "ยังไม่มีข่าวในตอนนี้ แวะมาดูใหม่เร็ว ๆ นี้นะ")}`;
}

// ===== หน้าข่าวสารและประชาสัมพันธ์ (ข้อมูลจาก NEWS ใน data.js) =====

const ncard = n => `<div class="card" style="cursor:default"><div class="im" ${n.u ? `style="background:url('${n.u}') center/cover"` : ""}>${n.u ? "" : "📰"}</div><div class="bd">${n.k ? `<span class="chip">${esc(n.k)}</span><br>` : ""}<b>${esc(n.t)}</b><div class="mut">${esc(n.b)}</div></div></div>`;

function news() {
  return `<h2>ข่าวสารและประชาสัมพันธ์</h2><div class="grid">${NEWS.map(ncard).join("") || "<div class=mut>ยังไม่มีข่าวในตอนนี้ แวะมาดูใหม่เร็ว ๆ นี้นะ</div>"}</div>`;
}

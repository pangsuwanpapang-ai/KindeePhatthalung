// ===== หน้ารายการร้านอาหาร (ค้นหา / กรอง / เพิ่มร้าน) =====

function list() {
  const ql = q.trim().toLowerCase();
  let r = shops.filter(s =>
    (!cat || s.cat == cat) &&
    (!sb || (s.sub || "").includes(sb)) &&
    (!ql || [s.name, s.sub, s.desc, s.addr, CATS[s.cat] && CATS[s.cat][1]].join(" ").toLowerCase().includes(ql)) &&
    (!fp || (s.pmax && s.pmax <= +fp)) &&
    avg(s.id) >= fr
  );
  r.sort((a, b) => sort == "rate" ? avg(b.id) - avg(a.id) : a.name.localeCompare(b.name, "th"));

  return `<h2>${cat ? CATS[cat][0] + " " + CATS[cat][1] : "ร้านอาหารในอำเภอเมืองพัทลุง"}</h2>${cat && SUBS[cat] ? `<div class="row" style="margin-bottom:6px"><button class="btn ${sb ? "alt" : ""}" style="padding:6px 14px" onclick="sb='';render()">ทั้งหมด</button>${SUBS[cat].map(x => `<button class="btn ${sb == x ? "" : "alt"}" style="padding:6px 14px" onclick="sb='${x}';render()">${x}</button>`).join("")}</div>` : ""}<div class="mut">พบ ${r.length} ร้าน</div><div class="box"><div class="row">
<input style="flex:2" id="fq" placeholder="ค้นหาชื่อร้านหรือประเภท" value="${esc(q)}" oninput="q=this.value;fl()">
<select onchange="cat=this.value||null;sb='';fl()"><option value="">ทุกหมวด</option>${Object.entries(CATS).map(([k, c]) => `<option value="${k}" ${cat == k ? "selected" : ""}>${c[1]}</option>`).join("")}</select>
<select onchange="fp=this.value;fl()"><option value="">ทุกงบ</option><option value="100" ${fp == "100" ? "selected" : ""}>ไม่เกิน 100 บาท</option><option value="200" ${fp == "200" ? "selected" : ""}>ไม่เกิน 200 บาท</option></select>
<select onchange="fr=+this.value;fl()"><option value="0">ทุกคะแนน</option><option value="4" ${fr == 4 ? "selected" : ""}>4 ดาวขึ้นไป</option></select>
<select onchange="sort=this.value;fl()"><option value="rate">เรียงตามคะแนน</option><option value="name" ${sort == "name" ? "selected" : ""}>เรียงตามชื่อ</option></select></div></div>
<div class="grid" id="gl">${r.map(card).join("") || "<div class=mut>ไม่พบร้านที่ตรงกับเงื่อนไขนี้ ลองเปลี่ยนคำค้นหาหรือตัวกรองดูนะ</div>"}</div>`;
}

// วาดใหม่โดยไม่ให้ช่องค้นหาเสียโฟกัส
function fl() {
  const a = document.activeElement, f = a && a.id == "fq", pos = f ? a.selectionStart : 0;
  render();
  if (f) { const n = $("#fq"); if (n) { n.focus(); n.setSelectionRange(pos, pos) } }
}

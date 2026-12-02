// ===== หน้าข่าวสารและประชาสัมพันธ์ =====

// การ์ดข่าว (del = แสดงปุ่มลบ)
const ncard = (n, del) => `<div class="card" style="cursor:default"><div class="im" ${n.u ? `style="background:url(${n.u}) center/cover"` : ""}>${n.u ? "" : "📰"}</div><div class="bd"><span class="chip">${esc(n.k)}</span><br><b>${esc(n.t)}</b><div class="mut">${esc(n.b)}</div>${del && AS && DB ? `<button class="btn alt" style="padding:4px 12px;margin-top:6px" onclick="delNews('${esc(n.id)}')">ลบ</button>` : ""}</div></div>`;

function news() {
  return `<h2>ข่าวสารและประชาสัมพันธ์</h2>${AS && DB ? `<div class="box"><b>➕ เพิ่มข่าว / ร้านเปิดใหม่</b><select id="nk">${NEWS_KINDS.map(x => `<option>${x}</option>`).join("")}</select><input id="nt" placeholder="หัวข้อข่าว"><textarea id="nb" rows="3" placeholder="รายละเอียด"></textarea><input type="file" id="nf" accept="image/*"><button class="btn" onclick="addNews()">เผยแพร่ข่าว</button></div>` : `<div class="warn">เฉพาะเจ้าของเว็บที่ล็อกอินเท่านั้นที่เพิ่มข่าวได้</div>`}<div class="grid">${NW.map(n => ncard(n, 1)).join("") || "<div class=mut>ยังไม่มีข่าว</div>"}</div>`;
}

async function addNews() {
  const t = $("#nt").value.trim();
  if (!t) { toast("ใส่หัวข้อข่าว"); return }
  try {
    let u = null;
    const f = $("#nf").files[0];
    if (f) { const r = await AS.upload(await rs2(f, 900)); u = r.url }
    await DB.collection("news").add({ k: $("#nk").value, t, b: $("#nb").value.trim(), u, d: Date.now() });
  } catch (e) { toast("เพิ่มข่าวไม่สำเร็จ: " + (e && (e.code || e.message) || e)) }
}

function delNews(id) {
  if (sure("n" + id, "กด ลบ อีกครั้งเพื่อยืนยันการลบข่าว"))
    DB.collection("news").doc(id).delete().catch(() => toast("ลบไม่สำเร็จ"));
}

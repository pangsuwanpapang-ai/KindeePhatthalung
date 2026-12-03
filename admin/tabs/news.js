// ===== แท็บข่าวสาร: เพิ่ม / แก้ไข / ลบข่าว =====

let NEWS_EDIT = null; // {i: ตำแหน่งข่าวเดิม หรือ -1 ถ้าข่าวใหม่, d: ฉบับร่าง}

function newsTab() {
  if (NEWS_EDIT) return newsForm();
  return `<div class="row" style="justify-content:space-between"><h2 style="margin:0">ข่าวสาร (${SITE.news.length})</h2><button class="btn" onclick="newsNew()">➕ เพิ่มข่าว</button></div><div class="mut">ข่าวบนสุดคือข่าวล่าสุด และ 3 ข่าวแรกจะแสดงในหน้าแรก</div>
<div class="alist">${SITE.news.map((n, i) => `<div class="aitem">${n.u ? `<img src="${esc(imgSrc(n.u))}" alt="">` : `<div class="noimg">📰</div>`}<div class="grow"><span class="chip">${esc(n.k)}</span> <b>${esc(n.t)}</b><div class="mut">${esc((n.b || "").slice(0, 80))}</div></div>
<button class="btn alt sm" ${i ? "" : "disabled"} onclick="newsMove(${i},-1)" title="เลื่อนขึ้น">⬆️</button><button class="btn alt sm" ${i < SITE.news.length - 1 ? "" : "disabled"} onclick="newsMove(${i},1)" title="เลื่อนลง">⬇️</button><button class="btn alt sm" onclick="newsEdit(${i})">✏️ แก้ไข</button><button class="btn alt sm" onclick="newsDel(${i})">🗑️</button></div>`).join("") || "<div class=mut>ยังไม่มีข่าว</div>"}</div>`;
}

function newsForm() {
  const d = NEWS_EDIT.d;
  return `<h2>${NEWS_EDIT.i < 0 ? "เพิ่มข่าว" : "แก้ไขข่าว"}</h2><div class="box">
${imgField(d.u, "newsPickImg", "newsRemoveImg()", "รูปข่าว")}
<label class="lb">ประเภท<select id="nf_k">${NEWS_KINDS.map(x => `<option ${d.k == x ? "selected" : ""}>${x}</option>`).join("")}</select></label>
<label class="lb">หัวข้อข่าว *<input id="nf_t" value="${esc(d.t)}"></label>
<label class="lb">รายละเอียด<textarea id="nf_b" rows="4">${esc(d.b)}</textarea></label>
<div class="lb" style="margin-top:14px">📍 สถานที่ (ไม่ใส่ก็ได้ ถ้าใส่ หน้าข่าวจะมีปุ่มนำทางและแผนที่)</div>
<label class="lb">เป็นร้านที่มีในเว็บแล้ว?<select id="nf_sid" onchange="newsRead();render()"><option value="">ไม่ใช่ / ใส่ที่ตั้งเอง</option>${SITE.shops.map(s => `<option value="${s.id}" ${d.sid == s.id ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select></label>
${d.sid ? `<div class="mut">ใช้ที่ตั้งของร้านนี้ และหน้าข่าวจะมีปุ่ม "ดูร้าน"</div>` : `<label class="lb">ชื่อสถานที่ / ชื่อร้าน<input id="nf_where" value="${esc(d.where)}" placeholder="เช่น ระดา RADA (Rada Camp & Chill)"></label>
<label class="lb">ที่อยู่<input id="nf_addr" value="${esc(d.addr)}" placeholder="เช่น 404 ตำบลลำปำ อำเภอเมืองพัทลุง"></label>
<label class="lb">ลิงก์ Google Maps หรือพิกัด<input id="nf_loc" value="${esc(d.loc)}" placeholder="วางลิงก์จาก Google Maps หรือพิกัด เช่น 7.6166, 100.0740" onchange="mapPrev(this.closest('.box'))"></label>${mapHelp()}`}
<div class="row"><button class="btn" onclick="newsSave()">💾 บันทึกข่าวนี้</button><button class="btn alt" onclick="newsCancel()">ยกเลิก</button></div></div>`;
}

function newsRead() {
  const d = NEWS_EDIT.d;
  if ($("#nf_t")) { d.k = $("#nf_k").value; d.t = $("#nf_t").value.trim(); d.b = $("#nf_b").value.trim() }
  if ($("#nf_sid")) d.sid = +$("#nf_sid").value || null;
  for (const k of ["where", "addr", "loc"]) { const e = $("#nf_" + k); if (e) d[k] = cleanTxt(e.value) || null }
  if (d.sid) d.where = d.addr = d.loc = null;
}

const newsOrigImg = () => NEWS_EDIT.i >= 0 ? SITE.news[NEWS_EDIT.i].u : null;

const newsId = () => Date.now().toString(36); // รหัสข่าวสำหรับลิงก์ #/news/<id>
function newsNew() { NEWS_EDIT = { i: -1, d: { id: newsId(), k: NEWS_KINDS[0], t: "", b: "", u: null } }; render() }
function newsEdit(i) { NEWS_EDIT = { i, d: { ...SITE.news[i] } }; render() }

async function newsPickImg(f) {
  if (!f) return;
  newsRead();
  try {
    const d = NEWS_EDIT.d;
    if (d.u && d.u != newsOrigImg()) dropFile(d.u);
    d.u = await addImage(f, "news", "news");
    render();
  } catch (e) { toast(e.message) }
}

function newsRemoveImg() {
  newsRead();
  const d = NEWS_EDIT.d;
  if (d.u && d.u != newsOrigImg()) dropFile(d.u);
  d.u = null;
  render();
}

function newsSave() {
  newsRead();
  const { i, d } = NEWS_EDIT;
  if (!d.t) { toast("กรุณาใส่หัวข้อข่าว"); return }
  if (!d.id) d.id = i >= 0 ? String(i) : newsId(); // ข่าวเก่า: ใช้ลำดับเดิมเป็นรหัส ลิงก์ที่เคยแชร์จะยังใช้ได้
  if (i >= 0) {
    const o = SITE.news[i];
    if (o.u && o.u != d.u) dropFile(o.u);
    SITE.news[i] = d;
  } else SITE.news.unshift(d);
  NEWS_EDIT = null;
  changed((i >= 0 ? "แก้ไขข่าว " : "เพิ่มข่าว ") + d.t);
}

function newsCancel() {
  const d = NEWS_EDIT.d;
  if (d.u && d.u != newsOrigImg()) dropFile(d.u);
  NEWS_EDIT = null;
  render();
}

function newsMove(i, dir) {
  const a = SITE.news, j = i + dir;
  [a[i], a[j]] = [a[j], a[i]];
  changed("จัดลำดับข่าว");
}

function newsDel(i) {
  const n = SITE.news[i];
  if (!confirm(`ลบข่าว "${n.t}" ใช่ไหม?`)) return;
  dropFile(n.u);
  SITE.news.splice(i, 1);
  changed("ลบข่าว " + n.t);
}

// ===== แท็บร้านอาหาร: เพิ่ม / แก้ไข / ลบ / รูปร้าน =====

let SHOP_EDIT = null; // {orig: ร้านเดิม หรือ null ถ้าเป็นร้านใหม่, d: ฉบับร่าง}

const SHOP_FIELDS = [
  ["name", "ชื่อร้าน *"],
  ["sub", "ประเภทย่อย เช่น ก๋วยเตี๋ยวเรือ"],
  ["addr", "ที่อยู่"],
  ["tel", "เบอร์โทร"],
  ["hours", "เวลาเปิด-ปิด เช่น 08:00-16:00 (หยุดวันจันทร์)"],
  ["price", "ช่วงราคา เช่น ต่ำกว่า 100 บาท"]
];

function shopsTab() {
  if (SHOP_EDIT) return shopForm();
  const list = SITE.shops;
  return `<div class="row" style="justify-content:space-between"><h2 style="margin:0">ร้านอาหาร (${list.length})</h2><button class="btn" onclick="shopNew()">➕ เพิ่มร้านใหม่</button></div>
<div class="alist">${list.map(s => `<div class="aitem">${s.img ? `<img src="${esc(imgSrc(s.img))}" alt="">` : `<div class="noimg">${CATS[s.cat] ? CATS[s.cat][0] : "🍽️"}</div>`}<div class="grow"><b>${esc(s.name)}</b><div class="mut">${CATS[s.cat] ? CATS[s.cat][1] : "ยังไม่จัดหมวด"}${s.img ? "" : " · ยังไม่มีรูป"}</div></div><button class="btn alt sm" onclick="shopEdit(${s.id})">✏️ แก้ไข</button><button class="btn alt sm" onclick="shopDel(${s.id})">🗑️</button></div>`).join("") || "<div class=mut>ยังไม่มีร้าน</div>"}</div>`;
}

function shopForm() {
  const d = SHOP_EDIT.d;
  return `<h2>${SHOP_EDIT.orig ? "แก้ไขร้าน" : "เพิ่มร้านใหม่"}</h2><div class="box">
${imgField(d.img, "shopPickImg", "shopRemoveImg()", "รูปร้าน")}
${SHOP_FIELDS.map(([k, l]) => `<label class="lb">${l}<input id="sf_${k}" value="${esc(d[k])}"></label>`).join("")}
<label class="lb">หมวดหมู่<select id="sf_cat"><option value="">ยังไม่จัดหมวด</option>${Object.entries(CATS).map(([k, c]) => `<option value="${k}" ${d.cat == k ? "selected" : ""}>${c[0]} ${c[1]}</option>`).join("")}</select></label>
<label class="lb">ราคาสูงสุดต่อคน (ตัวเลข ใช้กับตัวกรองงบ)<input id="sf_pmax" type="number" min="0" value="${d.pmax || ""}"></label>
<label class="lb">จุดเด่นของร้าน<textarea id="sf_desc" rows="3">${esc(d.desc)}</textarea></label>
<div class="row"><button class="btn" onclick="shopSave()">💾 ตกลง</button><button class="btn alt" onclick="shopCancel()">ยกเลิก</button></div></div>`;
}

// อ่านค่าจากฟอร์มเข้าฉบับร่าง
function shopRead() {
  const d = SHOP_EDIT.d, v = k => { const e = $("#sf_" + k); return e ? e.value.trim() || null : d[k] };
  SHOP_FIELDS.forEach(([k]) => d[k] = v(k));
  d.cat = v("cat"); d.desc = v("desc");
  const pm = +($("#sf_pmax") || {}).value; d.pmax = pm > 0 ? pm : null;
}

function shopNew() {
  const id = Math.max(0, ...SITE.shops.map(s => s.id)) + 1;
  SHOP_EDIT = { orig: null, d: { id, name: "", cat: null, sub: null, addr: null, tel: null, hours: null, price: null, pmax: null, desc: null, img: null } };
  render();
}

function shopEdit(id) {
  const s = SITE.shops.find(x => x.id == id);
  SHOP_EDIT = { orig: s, d: { ...s } };
  render();
}

async function shopPickImg(f) {
  if (!f) return;
  shopRead();
  try {
    const d = SHOP_EDIT.d, origImg = SHOP_EDIT.orig && SHOP_EDIT.orig.img;
    if (d.img && d.img != origImg) dropFile(d.img); // รูปที่เพิ่งเลือกแล้วเปลี่ยนอีก
    d.img = await addImage(f, "shops", "shop" + d.id);
    render();
  } catch (e) { toast(e.message) }
}

function shopRemoveImg() {
  shopRead();
  const d = SHOP_EDIT.d, origImg = SHOP_EDIT.orig && SHOP_EDIT.orig.img;
  if (d.img && d.img != origImg) dropFile(d.img);
  d.img = null;
  render();
}

function shopSave() {
  shopRead();
  const { orig, d } = SHOP_EDIT;
  if (!d.name) { toast("กรุณาใส่ชื่อร้าน"); return }
  if (orig) {
    if (orig.img && orig.img != d.img) dropFile(orig.img);
    Object.assign(orig, d);
  } else SITE.shops.push(d);
  SHOP_EDIT = null;
  changed((orig ? "แก้ไขร้าน " : "เพิ่มร้าน ") + d.name);
}

function shopCancel() {
  const { orig, d } = SHOP_EDIT;
  if (d.img && d.img != (orig && orig.img)) dropFile(d.img);
  SHOP_EDIT = null;
  render();
}

function shopDel(id) {
  const s = SITE.shops.find(x => x.id == id);
  if (!confirm(`ลบร้าน "${s.name}" ใช่ไหม?`)) return;
  dropFile(s.img);
  SITE.shops = SITE.shops.filter(x => x.id != id);
  changed("ลบร้าน " + s.name);
}

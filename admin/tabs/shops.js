// ===== แท็บร้านอาหาร: เพิ่ม / แก้ไข / ลบ / รูปร้าน =====

let SHOP_EDIT = null; // {orig: ร้านเดิม หรือ null ถ้าเป็นร้านใหม่, d: ฉบับร่าง}

const SHOP_FIELDS = [
  ["name", "ชื่อร้าน *"],
  ["sub", "ประเภทย่อย เช่น ก๋วยเตี๋ยวเรือ"],
  ["addr", "ที่อยู่ (ใส่ที่อยู่จริงเท่านั้น ถ้ามี Plus Code เช่น J39J+J6 ใส่ไว้หน้าที่อยู่ = ปักหมุดตรงจุด)"],
  ["loc", "📍 ลิงก์ Google Maps หรือพิกัด (ไม่บังคับ: ใส่แล้วหน้าเว็บแสดงแผนที่)"],
  ["near", "🚩 จุดสังเกต / วิธีไป (สำคัญมากถ้ายังไม่ปักหมุด) เช่น ติดถนนบายพาส ขาเข้าเมือง ตรงข้ามปั๊ม ปตท."],
  ["tel", "เบอร์โทร"],
  ["hours", "เวลาเปิด-ปิด เช่น 08:00-16:00 (หยุดวันจันทร์)"],
  ["price", "ช่วงราคา เช่น ต่ำกว่า 100 บาท"]
];

function shopsTab() {
  if (SHOP_EDIT) return shopForm();
  const list = SITE.shops;
  return `<div class="row" style="justify-content:space-between"><h2 style="margin:0">ร้านอาหาร (${list.length})</h2><button class="btn" onclick="shopNew()">➕ เพิ่มร้านใหม่</button></div>
${list.some(s => !pinned(s)) ? `<div class="box warnbox">📍 มี <b>${list.filter(s => !pinned(s)).length} ร้าน</b>ที่ยังไม่ปักหมุด หน้าเว็บจะแสดง "ยังไม่ได้ปักหมุด" แทนแผนที่ · กด ✏️ แก้ไข แล้ววางลิงก์ Google Maps ของร้านในช่อง "ลิงก์ Google Maps หรือพิกัด" แผนที่จะกลับมาเอง</div>` : ""}
<div class="alist">${list.map(s => `<div class="aitem">${s.img ? `<img src="${esc(imgSrc(s.img))}" alt="">` : `<div class="noimg">${CATS[s.cat] ? CATS[s.cat][0] : "🍽️"}</div>`}<div class="grow"><b>${esc(s.name)}</b><div class="mut">${CATS[s.cat] ? CATS[s.cat][1] : "ยังไม่จัดหมวด"}${s.img ? "" : " · ยังไม่มีรูปปก"}${(s.gallery || []).length ? ` · 📸 ${s.gallery.length} รูปในแกลเลอรี` : ""}${pinned(s) ? " · ✅ ปักหมุดแล้ว" : ` · <span class="warn">⚠️ ยังไม่ปักหมุด (หน้าเว็บไม่แสดงแผนที่)</span>`}</div></div><button class="btn alt sm" onclick="shopEdit(${s.id})">✏️ แก้ไข</button><button class="btn alt sm" onclick="shopDel(${s.id})">🗑️</button></div>`).join("") || "<div class=mut>ยังไม่มีร้าน</div>"}</div>`;
}

function shopForm() {
  const d = SHOP_EDIT.d;
  return `<h2>${SHOP_EDIT.orig ? "แก้ไขร้าน" : "เพิ่มร้านใหม่"}</h2><div class="box">
${imgField(d.img, "shopPickImg", "shopRemoveImg()", "รูปปก")}
${galleryEditor(d)}
${SHOP_FIELDS.map(([k, l]) => `<label class="lb">${l}<input id="sf_${k}" value="${esc(d[k])}" ${k == "loc" ? `placeholder="วางลิงก์จาก Google Maps หรือพิกัด เช่น 7.6166, 100.0740" onchange="mapPrev(this.closest('.box'))"` : k == "addr" ? `oninput="addrWarn(this)"` : ""}></label>${k == "addr" ? `<div class="warn addrwarn" ${addrOdd(d.addr) ? "" : "hidden"}>⚠️ ช่องนี้ดูเหมือนข้อความอธิบาย ไม่ใช่ที่อยู่ หน้าเว็บจะแสดงข้อความนี้ทั้งหมดให้ลูกค้าเห็น ใส่แค่ที่อยู่ (เช่น 404 ถ.... ต.คูหาสวรรค์ อ.เมืองพัทลุง) แล้วย้ายคำอธิบายทางไปไว้ช่อง "จุดสังเกต"</div>` : ""}${k == "loc" ? mapHelp() : ""}`).join("")}
<label class="lb">หมวดหมู่<select id="sf_cat"><option value="">ยังไม่จัดหมวด</option>${Object.entries(CATS).map(([k, c]) => `<option value="${k}" ${d.cat == k ? "selected" : ""}>${c[0]} ${c[1]}</option>`).join("")}</select></label>
<label class="lb">ราคาสูงสุดต่อคน (ตัวเลข ใช้กับตัวกรองงบ)<input id="sf_pmax" type="number" min="0" value="${d.pmax || ""}"></label>
<label class="lb">จุดเด่นของร้าน<textarea id="sf_desc" rows="3">${esc(d.desc)}</textarea></label>
<div class="row"><button class="btn" onclick="shopSave()">💾 บันทึกร้านนี้</button><button class="btn alt" onclick="shopCancel()">ยกเลิก</button></div></div>`;
}

// อ่านค่าจากฟอร์มเข้าฉบับร่าง
function shopRead() {
  const d = SHOP_EDIT.d, v = k => { const e = $("#sf_" + k); return e ? cleanTxt(e.value) || null : d[k] };
  (d.gallery || []).forEach((g, i) => { const k = $("#gk_" + i), t = $("#gc_" + i); if (k) g.kind = k.value; if (t) g.cap = t.value.trim().slice(0, 60) });
  SHOP_FIELDS.forEach(([k]) => d[k] = v(k));
  d.cat = v("cat"); d.desc = v("desc");
  const pm = +($("#sf_pmax") || {}).value; d.pmax = pm > 0 ? pm : null;
}

// ที่อยู่ที่ดูเป็นประโยคอธิบาย (เช่น ก๊อปคำตอบมาจากแชตบอท) ไม่ใช่ที่อยู่จริง
const addrOdd = a => !!a && (a.length > 140 || /ยังไม่มี|ไม่พบ|ครับ|ค่ะ|แนะนำให้|ตรวจสอบ|ข้อมูลจาก/.test(a));
function addrWarn(el) { const w = el.closest(".box").querySelector(".addrwarn"); if (w) w.hidden = !addrOdd(el.value.trim()) }

function shopNew() {
  const id = Math.max(0, ...SITE.shops.map(s => s.id)) + 1;
  SHOP_EDIT = { orig: null, d: { id, name: "", cat: null, sub: null, addr: null, loc: null, near: null, tel: null, hours: null, price: null, pmax: null, desc: null, img: null, gallery: [] } };
  render();
}

function shopEdit(id) {
  const s = SITE.shops.find(x => x.id == id);
  SHOP_EDIT = { orig: s, d: { ...s, gallery: (s.gallery || []).map(g => ({ ...g })) } };
  render();
}

async function shopPickImg(f) {
  if (!f) return;
  shopRead();
  try {
    const d = SHOP_EDIT.d, origImg = SHOP_EDIT.orig && SHOP_EDIT.orig.img;
    if (d.img && d.img != origImg) dropFile(d.img); // รูปที่เพิ่งเลือกแล้วเปลี่ยนอีก
    d.img = await addImage(f, "shops", "shop" + d.id, null, 1600); // รูปปกโชว์กว้างทั้งแถบ เก็บละเอียดกว่ารูปอื่น
    render();
    const im = new Image; im.onload = () => { if (im.naturalWidth < 900) toast(`⚠️ รูปปกนี้เล็กไป (กว้าง ${im.naturalWidth}px) บนหน้าเว็บจะไม่คม แนะนำรูปกว้าง 1200px ขึ้นไป เช่น ถ่ายเองหรือบันทึกรูปต้นฉบับ ไม่ใช่แคปหน้าจอ/รูปย่อ`) }; im.src = PREV[d.img];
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
    const keep = new Set(d.gallery.map(g => g.src));
    (orig.gallery || []).forEach(g => { if (!keep.has(g.src)) dropFile(g.src) });
    Object.assign(orig, d);
  } else SITE.shops.push(d);
  SHOP_EDIT = null;
  changed((orig ? "แก้ไขร้าน " : "เพิ่มร้าน ") + d.name);
}

function shopCancel() {
  const { orig, d } = SHOP_EDIT;
  if (d.img && d.img != (orig && orig.img)) dropFile(d.img);
  const had = new Set(((orig && orig.gallery) || []).map(g => g.src));
  d.gallery.forEach(g => { if (!had.has(g.src)) dropFile(g.src) });
  SHOP_EDIT = null;
  render();
}

function shopDel(id) {
  const s = SITE.shops.find(x => x.id == id);
  if (!confirm(`ลบร้าน "${s.name}" ใช่ไหม?`)) return;
  dropFile(s.img);
  (s.gallery || []).forEach(g => dropFile(g.src));
  SITE.shops = SITE.shops.filter(x => x.id != id);
  changed("ลบร้าน " + s.name);
}

// ===== แกลเลอรีรูปของร้าน (เมนูแนะนำ / บรรยากาศ / อื่น ๆ) =====
function galleryEditor(d) {
  const g = d.gallery || (d.gallery = []);
  return `<div class="lb" style="margin-top:14px">📸 แกลเลอรีรูป (${g.length} รูป) <span class="mut">— รูปเมนูเด็ดใส่ชื่อเมนูและราคาในคำบรรยาย จะขึ้นในหัวข้อ "เมนูแนะนำ"</span></div>
<div class="galed">${g.map((it, i) => `<div class="gi"><img src="${esc(imgSrc(it.src))}" alt="">
<select id="gk_${i}" aria-label="ประเภทรูป">${Object.entries(GAL_KINDS).map(([k, v]) => `<option value="${k}" ${it.kind == k ? "selected" : ""}>${v[0]} ${v[1]}</option>`).join("")}</select>
<input id="gc_${i}" value="${esc(it.cap)}" maxlength="60" placeholder="เช่น ข้าวผัดปู 80 บาท" aria-label="คำบรรยาย">
<div class="row"><button class="btn alt sm" onclick="galMove(${i},-1)" ${i ? "" : "disabled"} aria-label="เลื่อนไปก่อน">←</button><button class="btn alt sm" onclick="galMove(${i},1)" ${i < g.length - 1 ? "" : "disabled"} aria-label="เลื่อนไปหลัง">→</button><button class="btn alt sm" onclick="galDel(${i})" aria-label="ลบรูป">🗑️</button></div></div>`).join("")}
<label class="gi add">📷<b>เพิ่มรูป</b><small>เลือกได้หลายรูปพร้อมกัน</small><input type="file" accept="image/*" multiple hidden onchange="galAdd(this.files);this.value=''"></label></div>`;
}

async function galAdd(files) {
  shopRead();
  const d = SHOP_EDIT.d;
  for (const f of files) {
    try { d.gallery.push({ src: await addImage(f, "shops", "shop" + d.id + "g"), kind: "food", cap: "" }) }
    catch (e) { toast(e.message) }
  }
  render();
}

function galDel(i) {
  shopRead();
  const { orig, d } = SHOP_EDIT, it = d.gallery[i];
  if (!((orig && orig.gallery) || []).some(g => g.src == it.src)) dropFile(it.src); // รูปที่เพิ่งเพิ่ม ทิ้งได้เลย
  d.gallery.splice(i, 1);
  render();
}

function galMove(i, dir) {
  shopRead();
  const g = SHOP_EDIT.d.gallery, j = i + dir;
  if (j < 0 || j >= g.length) return;
  [g[i], g[j]] = [g[j], g[i]];
  render();
}

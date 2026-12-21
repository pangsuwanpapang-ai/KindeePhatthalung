// ===== สถานะของหลังบ้าน รูปภาพ และการเผยแพร่ =====

let SITE = null;          // สำเนาข้อมูลที่กำลังแก้ไข
let LOADED_SHA = null;    // sha ของไฟล์ข้อมูลตอนโหลด
let NEW_FILES = {};       // path -> base64 (ไฟล์ใหม่ที่ยังไม่เผยแพร่)
let DEL_FILES = new Set();// ไฟล์เก่าที่จะลบตอนเผยแพร่
let PREV = {};            // path -> dataURL (พรีวิวรูปที่ยังไม่ขึ้นเว็บ)
let CHANGES = [];         // รายการสิ่งที่แก้ (ใช้แสดงและเป็นข้อความ commit)
let BUSY = false;

const $ = s => document.querySelector(s);
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));

function toast(t) {
  let d = $("#toast");
  if (!d) { d = document.createElement("div"); d.id = "toast"; document.body.appendChild(d) }
  d.textContent = t; d.className = "on";
  clearTimeout(d._t); d._t = setTimeout(() => d.className = "", 5000);
}

// รูปสำหรับแสดงในหลังบ้าน (รูปใหม่ใช้พรีวิวในเครื่อง)
const imgSrc = p => p ? (PREV[p] || p) : null;

function changed(msg) { CHANGES.push(msg); render() }

// ฟอร์มร้าน/ข่าวที่เปิดค้างอยู่ (ยังไม่กดบันทึก) คืนค่าข้อความบอกว่ากำลังแก้อะไร
function openDraft() {
  if (typeof SHOP_EDIT != "undefined" && SHOP_EDIT) return (SHOP_EDIT.orig ? "กำลังแก้ร้าน " : "กำลังเพิ่มร้าน ") + (SHOP_EDIT.d.name || ($("#sf_name") || {}).value || "");
  if (typeof NEWS_EDIT != "undefined" && NEWS_EDIT) return (NEWS_EDIT.i < 0 ? "กำลังเพิ่มข่าว " : "กำลังแก้ข่าว ") + (NEWS_EDIT.d.t || "");
  return "";
}
// บันทึกฟอร์มที่เปิดค้างให้อัตโนมัติ คืนค่า false ถ้าบันทึกไม่ได้ (เช่น ยังไม่ใส่ชื่อ)
function saveDraft() {
  if (typeof SHOP_EDIT != "undefined" && SHOP_EDIT) { shopSave(); if (SHOP_EDIT) return false }
  if (typeof NEWS_EDIT != "undefined" && NEWS_EDIT) { newsSave(); if (NEWS_EDIT) return false }
  return true;
}

// ===== รูปภาพ =====
// ย่อรูปให้กว้างไม่เกิน max px คืนค่า {b64, url}
function resizeImage(f, max) {
  return new Promise((ok, no) => {
    const u = URL.createObjectURL(f), im = new Image;
    im.onload = () => {
      const z = Math.min(1, max / im.width), c = document.createElement("canvas");
      c.width = Math.round(im.width * z); c.height = Math.round(im.height * z);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      const url = c.toDataURL("image/jpeg", .82);
      ok({ url, b64: url.split(",")[1] });
    };
    im.onerror = () => { URL.revokeObjectURL(u); no(new Error("เปิดรูปนี้ไม่ได้ ใช้ไฟล์ JPG/PNG/WEBP (รูป HEIC จาก iPhone ให้แปลงเป็น JPG ก่อน)")) };
    im.src = u;
  });
}

// เพิ่มรูปใหม่ในโฟลเดอร์ folder คืนค่า path ใหม่ (และนัดลบรูปเดิม oldPath)
async function addImage(file, folder, name, oldPath, max = 1200) {
  const r = await resizeImage(file, max);
  const path = `images/${folder}/${name}-${Date.now()}.jpg`;
  NEW_FILES[path] = r.b64;
  PREV[path] = r.url;
  dropFile(oldPath);
  return path;
}

// เลิกใช้ไฟล์: ถ้ายังไม่เผยแพร่ก็ทิ้ง ถ้าอยู่บนเว็บแล้วก็นัดลบ
function dropFile(path) {
  if (!path || /^https?:/.test(path)) return;
  if (NEW_FILES[path]) { delete NEW_FILES[path]; delete PREV[path] }
  else DEL_FILES.add(path);
}

// ช่องเลือกรูป (ใช้ซ้ำในทุกแท็บ) onPick = ชื่อฟังก์ชันที่รับไฟล์
function imgField(path, onPick, onRemove, label = "รูป") {
  return `<div class="imgf">${path ? `<img src="${esc(imgSrc(path))}" alt="">` : `<div class="noimg">ยังไม่มี${label}</div>`}
<div><label class="btn alt sm">📷 ${path ? "เปลี่ยน" : "เพิ่ม"}${label}<input type="file" accept="image/*" hidden onchange="${onPick}(this.files[0]);this.value=''"></label>${path ? ` <button class="btn alt sm" onclick="${onRemove}">🗑️ ลบ${label}</button>` : ""}</div></div>`;
}

// ===== ตำแหน่งบนแผนที่ (ช่อง loc ของร้านและข่าว) =====
function mapHelp() {
  return `<details class="maphelp"><summary>วิธีเอาลิงก์จาก Google Maps</summary><ol>
<li>เปิด Google Maps แล้วค้นหา<b>ชื่อร้าน</b> กดเข้าไปที่ร้าน (ต้องเห็นชื่อร้าน รูป รีวิว ไม่ใช่แค่รหัสอย่าง J3FH+FG)</li>
<li>กด <b>แชร์</b> แล้ว <b>คัดลอกลิงก์</b> นำมาวางในช่องนี้ ลูกค้ากดแล้วจะเปิดหน้าร้านพร้อมชื่อเลย</li>
<li>ถ้าร้านยังไม่มีบน Google: กดค้างตรงจุดที่ร้านตั้งอยู่ แล้วคัดลอก Plus Code ไปใส่หน้าช่องที่อยู่ (ได้แผนที่ตรงจุด แต่ไม่ขึ้นชื่อร้าน)</li>
<li>กด <b>ดูตำแหน่ง</b> ด้านล่าง เพื่อเช็กว่าหมุดตรงร้าน</li></ol></details>
<div class="row" style="margin:4px 0 8px"><button type="button" class="btn alt sm" onclick="mapPrev(this.closest('.box'))">🔎 ดูตำแหน่งบนแผนที่</button><span class="mapnote mut"></span></div><div class="mapprev"></div>`;
}

// แสดงแผนที่ตัวอย่างจากค่าที่กรอกในฟอร์ม (ร้าน: sf_*, ข่าว: nf_*)
function mapPrev(box) {
  if (!box) return;
  const v = id => { const e = box.querySelector("#" + id); return e ? e.value.trim() : "" };
  const sw = box.querySelector("#sf_where"), sp = sw ? splitWhere(sw.value.trim(), SHOP_EDIT ? SHOP_EDIT.d : {}) : {};
  const p = { name: v("sf_name") || v("nf_where"), addr: sw ? sp.addr : v("nf_addr"), loc: sw ? sp.loc : v("nf_loc") };
  const note = box.querySelector(".mapnote"), out = box.querySelector(".mapprev");
  if (!hasPlace(p)) { note.textContent = "ใส่ชื่อ ที่อยู่ หรือลิงก์ก่อน"; out.innerHTML = ""; return }
  note.textContent = geo(p) ? "✅ ใช้พิกัดจากลิงก์ หมุดตรงจุด หน้าเว็บจะแสดงแผนที่นี้"
    : plusCode(p) && mapLink(p) ? "✅ ครบเลย: Plus Code ทำแผนที่ตรงจุด + ลิงก์แชร์ทำให้กดแล้วเปิดหน้าร้าน (ชื่อ รูป รีวิว) บน Google Maps"
    : plusCode(p) ? "✅ ที่อยู่มี Plus Code หมุดตรงจุด หน้าเว็บจะแสดงแผนที่นี้ · แต่ Plus Code เป็นแค่ \"จุด\" เปิดใน Google Maps จะขึ้นเป็นรหัส ไม่ขึ้นชื่อร้าน ถ้าอยากให้ขึ้นหน้าร้าน ให้วางลิงก์แชร์ของร้านในช่อง 📍 ด้วย (ดูวิธีด้านบน)"
    : mapLink(p) ? "📍 ลิงก์สั้นใช้นำทางได้ตรงจุด แต่ฝังแผนที่ไม่ได้: หน้าเว็บจะแสดงปุ่ม \"เปิดหมุดใน Google Maps\" แทน (อยากได้แผนที่ ให้ใช้ลิงก์ยาวหรือพิกัด)"
    : p.loc ? "⚠️ อ่านลิงก์/พิกัดนี้ไม่ได้ หน้าเว็บจะขึ้น \"ยังไม่ได้ปักหมุด\" (ตัวอย่างด้านล่างเป็นการเดาจากชื่อ)"
    : "⚠️ ยังไม่ปักหมุด หน้าเว็บจะไม่แสดงแผนที่ (ตัวอย่างด้านล่างเดาจากชื่อ อาจผิดที่) วางลิงก์ Google Maps เพื่อปักหมุด";
  out.innerHTML = `<iframe class="map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${esc(mapEmbed(p))}" title="ตัวอย่างแผนที่"></iframe>`;
}

// ===== เผยแพร่ =====
async function publish() {
  if (BUSY) return;
  if (!saveDraft()) return; // ฟอร์มที่ยังไม่กดบันทึก บันทึกให้ก่อน ไม่งั้นร้าน/ข่าวที่กรอกจะไม่ขึ้นเว็บ
  if (!CHANGES.length) return;
  BUSY = true; render(); toast("⏳ กำลังเผยแพร่...");
  try {
    if (await ghContentSha() != LOADED_SHA) {
      toast("⚠️ มีการแก้ไขข้อมูลจากที่อื่นหลังจากคุณเปิดหน้านี้ กด \"โหลดใหม่\" แล้วแก้อีกครั้ง (การแก้ไขที่ยังไม่เผยแพร่จะหาย)");
      return;
    }
    const files = [{ path: GH.contentPath, b64: b64FromText(serializeSite(SITE)) }];
    for (const p in NEW_FILES) files.push({ path: p, b64: NEW_FILES[p] });
    const dels = [...DEL_FILES].map(p => ({ path: p, del: true }));
    const msg = "หลังบ้าน: " + CHANGES.slice(0, 5).join(", ") + (CHANGES.length > 5 ? ` และอีก ${CHANGES.length - 5} รายการ` : "");
    try { LOADED_SHA = await ghCommit([...files, ...dels], msg) }
    catch (e) { if (!dels.length) throw e; LOADED_SHA = await ghCommit(files, msg) } // ไฟล์ที่จะลบอาจไม่มีอยู่แล้ว
    NEW_FILES = {}; DEL_FILES = new Set(); CHANGES = [];
    toast("✅ เผยแพร่แล้ว หน้าเว็บจะอัปเดตภายใน 1–10 นาที");
  } catch (e) {
    toast("❌ เผยแพร่ไม่สำเร็จ: " + e.message);
  } finally { BUSY = false; render() }
}

addEventListener("beforeunload", e => { if (CHANGES.length || openDraft()) { e.preventDefault(); e.returnValue = "" } });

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

// ===== เผยแพร่ =====
async function publish() {
  if (BUSY || !CHANGES.length) return;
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

addEventListener("beforeunload", e => { if (CHANGES.length) { e.preventDefault(); e.returnValue = "" } });

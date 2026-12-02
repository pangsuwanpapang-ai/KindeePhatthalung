// ===== แท็บคลิป "พาไปกิน": ลิงก์ YouTube หรืออัปโหลด MP4 =====

const MAX_MP4 = 20 * 1024 * 1024;

function videosTab() {
  return `<h2>คลิปพาไปกิน (${SITE.videos.length})</h2>
<div class="box"><b>➕ เพิ่มคลิป</b>
<label class="lb">ชื่อร้าน / ชื่อคลิป *<input id="vf_n"></label>
<label class="lb">คำอธิบาย<input id="vf_d"></label>
<label class="lb">หมวดหมู่<select id="vf_c">${Object.entries(CATS).map(([k, c]) => `<option value="${k}">${c[1]}</option>`).join("")}</select></label>
<label class="lb">ลิงก์ YouTube<input id="vf_u" placeholder="https://www.youtube.com/watch?v=..."></label>
<label class="lb">หรืออัปโหลดไฟล์ MP4 (ไม่เกิน 20 MB)<input id="vf_f" type="file" accept="video/mp4"></label>
<button class="btn" onclick="vidAdd()">เพิ่มคลิป</button></div>
<div class="alist">${SITE.videos.map((v, i) => `<div class="aitem"><div class="noimg">🎬</div><div class="grow"><b>${esc(v.n)}</b> <span class="chip">${(CATS[v.c] || ["", "อื่น ๆ"])[1]}</span><div class="mut">${esc(v.d)}<br>${esc(v.u)}</div></div><button class="btn alt sm" onclick="vidDel(${i})">🗑️</button></div>`).join("") || "<div class=mut>ยังไม่มีคลิป</div>"}</div>`;
}

async function vidAdd() {
  const n = $("#vf_n").value.trim(), u = $("#vf_u").value.trim(), f = $("#vf_f").files[0];
  if (!n) { toast("กรุณาใส่ชื่อคลิป"); return }
  if (!u && !f) { toast("ใส่ลิงก์ YouTube หรือเลือกไฟล์ MP4"); return }
  let path = u;
  if (!u) {
    if (f.type != "video/mp4") { toast("รองรับเฉพาะไฟล์ MP4"); return }
    if (f.size > MAX_MP4) { toast("ไฟล์ใหญ่เกิน 20 MB กรุณาย่อคลิป หรืออัปขึ้น YouTube แล้วใช้ลิงก์แทน"); return }
    toast("⏳ กำลังเตรียมไฟล์...");
    path = `videos/clip-${Date.now()}.mp4`;
    NEW_FILES[path] = await b64FromFile(f);
  } else if (!/youtu\.?be/.test(u)) { toast("ลิงก์ต้องเป็นลิงก์ YouTube"); return }
  SITE.videos.unshift({ n, d: $("#vf_d").value.trim(), c: $("#vf_c").value, u: path });
  changed("เพิ่มคลิป " + n);
}

function vidDel(i) {
  const v = SITE.videos[i];
  if (!confirm(`ลบคลิป "${v.n}" ใช่ไหม?`)) return;
  dropFile(v.u);
  SITE.videos.splice(i, 1);
  changed("ลบคลิป " + v.n);
}

// ===== หน้า "พาไปกิน" (คลิปวิดีโอ) =====

function vid() {
  return `<h2>🎬 พาไปกิน</h2><div class="box"><input type="file" id="vf" accept="video/mp4"><input id="vn" placeholder="ชื่อร้านอาหาร"><input id="vd" placeholder="คำอธิบาย"><select id="vc">${Object.entries(CATS).map(([k, c]) => `<option value="${k}">${c[1]}</option>`).join("")}</select><button class="btn" onclick="addVid()">เพิ่มคลิป</button><div class="mut">${AS && DB ? "คลิปบันทึกถาวรและทุกคนที่เปิดเว็บเห็นร่วมกัน (MP4 ไม่เกิน 20 MB)" : "ยังไม่ได้เปิดที่เก็บคลิปถาวร คลิปจะหายเมื่อปิดหน้า"}</div></div>
<div class="grid">${vids.map(v => `<div class="card" style="cursor:default"><video src="${v.u}" controls preload="metadata"></video><div class="bd"><b>${esc(v.n)}</b> <span class="chip">${(CATS[v.c] || ["", "อื่น ๆ"])[1]}</span><div class="mut">${esc(v.d)}</div></div></div>`).join("") || "<div class=mut>ยังไม่มีคลิป</div>"}</div>`;
}

async function addVid() {
  const f = $("#vf").files[0];
  if (!f || f.type != "video/mp4") { toast("เลือกไฟล์ MP4"); return }
  if (AS && DB && f.size > 20 * 1024 * 1024) { toast("ไฟล์ใหญ่เกิน 20 MB กรุณาย่อคลิปก่อนอัปโหลด"); return }
  const m = { n: $("#vn").value || "ไม่ระบุชื่อ", d: $("#vd").value, c: $("#vc").value };
  if (AS && DB) {
    try {
      const r = await AS.upload(f);
      await DB.collection("videos").add({ ...m, u: r.url, by: user.name, t: Date.now() });
      return;
    } catch (e) { toast("อัปโหลดไม่สำเร็จ: " + (e && (e.code || e.message) || e) + " (ไฟล์ต้องไม่เกิน 20 MB) จะเก็บชั่วคราวในเครื่องแทน") }
  }
  vids.push({ ...m, u: URL.createObjectURL(f) });
  render();
}

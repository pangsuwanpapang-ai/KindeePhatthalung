// ===== หน้า "พาไปกิน" (ข้อมูลจาก VIDEOS ใน data.js) =====

// ดึงรหัสคลิปจากลิงก์ YouTube (ถ้าไม่ใช่ YouTube คืนค่า null)
const ytId = u => { const m = String(u).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : null };

function vid() {
  return `<h2>🎬 พาไปกิน</h2><div class="grid">${VIDEOS.map(v => {
    const y = ytId(v.u);
    const player = y
      ? `<iframe src="https://www.youtube.com/embed/${y}" style="width:100%;aspect-ratio:16/9;border:0;display:block" allowfullscreen loading="lazy" title="${esc(v.n)}"></iframe>`
      : `<video src="${esc(v.u)}" controls preload="metadata"></video>`;
    return `<div class="card" style="cursor:default">${player}<div class="bd"><b>${esc(v.n)}</b> <span class="chip">${(CATS[v.c] || ["", "อื่น ๆ"])[1]}</span><div class="mut">${esc(v.d)}</div></div></div>`;
  }).join("") || "<div class=mut>ยังไม่มีคลิปในตอนนี้ แวะมาดูใหม่เร็ว ๆ นี้นะ</div>"}</div>`;
}

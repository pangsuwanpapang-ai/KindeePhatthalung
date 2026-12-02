// ===== หน้าพาไปกิน (คลิป) =====

const ytId = u => { const m = String(u).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : null };

function videoCard(v) {
  const y = ytId(v.u);
  const player = y
    ? `<iframe src="https://www.youtube-nocookie.com/embed/${y}" allowfullscreen loading="lazy" title="${esc(v.n)}" allow="encrypted-media;picture-in-picture"></iframe>`
    : `<video src="${esc(v.u)}" controls preload="metadata"></video>`;
  return `<article class="news vid">${player}<div class="bd"><b>${esc(v.n)}</b> ${CATS[v.c] ? `<span class="chip">${CATS[v.c][0]} ${CATS[v.c][1]}</span>` : ""}<div class="mut">${esc(v.d)}</div></div></article>`;
}

function videosPage() {
  return `${secHead("🎬 พาไปกิน")}<div class="mut" style="margin-top:-4px">คลิปพาชิมร้านอร่อยในพัทลุง</div>
${VIDEOS.length ? `<div class="grid" style="margin-top:14px;grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">${VIDEOS.map(videoCard).join("")}</div>` : emptyState("🎥", "ยังไม่มีคลิปในตอนนี้ แวะมาดูใหม่เร็ว ๆ นี้นะ")}`;
}

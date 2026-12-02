// ===== หน้ารายละเอียดร้าน (นำทาง / ถูกใจ / แชร์ / รีวิว) =====

let rs = 5; // คะแนนดาวที่เลือกในฟอร์มรีวิว

function shop() {
  const s = shops.find(x => x.id == cur);
  if (!s) return `<div class="box">ไม่พบร้านนี้ <button class="btn alt" onclick="go('list')">กลับไปหน้าร้านอาหาร</button></div>`;
  const c = CATS[s.cat], rv = revs.filter(x => x.sid == s.id).sort((a, b) => b.d - a.d), lk = likes.includes(s.id);
  return `<div class="box">${gi(s) ? `<img src="${gi(s)}" alt="${esc(s.name)}" style="width:100%;max-height:300px;object-fit:cover;border-radius:14px">` : `<div style="font-size:4rem;text-align:center">${c ? c[0] : "🍽️"}</div>`}
<h1 style="margin:0;color:var(--pri)">${esc(s.name)}</h1>${c ? `<span class="chip">${c[1]}</span>` : ""}${s.sub ? `<span class="chip">${esc(s.sub)}</span>` : ""}
${s.desc ? `<p>${esc(s.desc)}</p>` : ""}<p>📍 ${esc(s.addr || NA)}<br>🕒 เวลาเปิด-ปิด: ${esc(s.hours || NA)}<br>💰 ราคา: ${esc(s.price || NA)}<br>📞 ${s.tel ? `<a href="tel:${esc(s.tel)}">${esc(s.tel)}</a>` : NA}<br>⭐ ${stars(avg(s.id))}${rv.length ? ` (${rv.length} รีวิว)` : ""}</p>
<div class="row"><a class="btn" style="text-decoration:none" target="_blank" rel="noopener" href="${maps(s)}">🧭 นำทางไปร้านนี้</a>${MEMBER_ON ? `<button class="btn alt" onclick="like(${s.id})">${lk ? "❤️ ถูกใจแล้ว" : "🤍 ถูกใจ"}</button>` : ""}<button class="btn alt" onclick="share(${s.id})">🔗 แชร์</button></div></div>
${MEMBER_ON ? `<h2>รีวิว</h2>${reviewBox(s.id, rv)}
${rv.map(x => `<div class="box"><b>${esc(x.u)}</b> <span class="stars">${"★".repeat(x.s)}${"☆".repeat(5 - x.s)}</span> <span class="mut">${new Date(x.d).toLocaleDateString("th-TH")}</span><br>${esc(x.t)}${user && x.uid == user.uid ? `<div style="text-align:right"><button class="btn alt sm" onclick="delMyReview(${s.id})">🗑️ ลบรีวิวของฉัน</button></div>` : ""}</div>`).join("") || "<div class=mut>ยังไม่มีรีวิว เป็นคนแรกที่รีวิวร้านนี้เลย!</div>"}` : ""}`;
}

// ฟอร์มรีวิว: ยังไม่ล็อกอิน = ปุ่มเข้าสู่ระบบ, รีวิวแล้ว = ไม่แสดง
function reviewBox(sid, rv) {
  if (!AUTH_READY) return "";
  if (!user) return `<div class="box" style="text-align:center">อยากบอกต่อความอร่อย? <button class="btn" onclick="needLogin('shop',${sid})">เข้าสู่ระบบเพื่อรีวิว</button></div>`;
  if (rv.some(x => x.uid == user.uid)) return "";
  return `<div class="box"><b>รีวิวของคุณ</b><div>${[1, 2, 3, 4, 5].map(i => `<span class="star ${i <= rs ? "on" : ""}" onclick="rs=${i};render()">★</span>`).join("")}</div><textarea id="rt" rows="2" maxlength="1000" placeholder="ชอบอะไร เมนูไหนเด็ด บอกต่อกันหน่อย"></textarea><button class="btn" onclick="addRev(${sid})">ส่งรีวิว</button><div id="re" class="mut"></div></div>`;
}

async function like(id) {
  if (!user) { needLogin("shop", id); return }
  const on = !likes.includes(id);
  try {
    await updateMe({ likes: firebase.firestore.FieldValue[on ? "arrayUnion" : "arrayRemove"](id) });
    likes = on ? [...likes, id] : likes.filter(x => x != id);
    user.likes = likes;
    render();
  } catch (e) { toast("ไม่สำเร็จ: " + authErr(e)) }
}

function share(id) {
  const s = shops.find(x => x.id == id), t = s.name + " - กินไหนดี พัทลุง";
  if (navigator.share) navigator.share({ title: t, url: location.href }).catch(() => { });
  else try { navigator.clipboard.writeText(t + " " + location.href); toast("คัดลอกลิงก์แล้ว") } catch (e) { toast(t) }
}

async function addRev(id) {
  const t = $("#rt").value.trim(), e = $("#re");
  if (t.length < 3) { e.textContent = "กรุณาเขียนความคิดเห็นอย่างน้อย 3 ตัวอักษร"; return }
  if (BAD.some(w => t.toLowerCase().includes(w))) { e.textContent = "ข้อความไม่เหมาะสม"; return }
  e.textContent = "⏳ กำลังส่ง...";
  try {
    await saveReview(id, rs, t);
    $("#rt").value = "";
    rs = 5;
    toast("ขอบคุณสำหรับรีวิว 🙏");
    render();
  } catch (err) { e.textContent = "ส่งไม่สำเร็จ: " + authErr(err) }
}

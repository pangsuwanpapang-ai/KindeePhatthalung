// ===== หน้าโปรไฟล์ผู้ใช้ =====

function prof() {
  const mine = revs.filter(r => r.u == user.name), lk = shops.filter(s => likes.includes(s.id)), av = user.av || "😋", im = av.startsWith("data:");
  return `<div class="hero" style="padding:26px 18px"><div style="width:96px;height:96px;border-radius:50%;margin:0 auto 8px;border:4px solid #fff;background:#fff3d6 ${im ? `url(${av}) center/cover` : ""};display:grid;place-items:center;font-size:3rem">${im ? "" : av}</div><h1 style="margin:0;font-size:1.6rem">${esc(user.name)}</h1><div>${esc(user.bio || "นักชิมประจำพัทลุง 🍜")}</div><div class="row" style="justify-content:center;margin-top:12px"><span class="chip">❤️ ${lk.length} ร้านที่ถูกใจ</span><span class="chip">⭐ ${mine.length} รีวิว</span></div></div>
<div class="box"><b>✏️ แก้ไขข้อมูล</b><div class="row" style="margin:6px 0">${["😋", "🐯", "🍜", "☕", "🍲", "🍛", "🥢"].map(e => `<button class="btn alt" style="padding:6px 12px" onclick="setAv('${e}')">${e}</button>`).join("")}<label class="btn alt" style="cursor:pointer;padding:6px 12px">📷 รูปโปรไฟล์<input type="file" accept="image/*" hidden onchange="setAvImg(this.files[0]);this.value=''"></label></div><input id="pn" value="${esc(user.name)}" placeholder="ชื่อผู้ใช้"><input id="pe" value="${esc(user.email)}" placeholder="อีเมล"><textarea id="pb" rows="2" placeholder="แนะนำตัวสั้น ๆ">${esc(user.bio || "")}</textarea><div class="row"><button class="btn" onclick="saveProf()">บันทึก</button><button class="btn alt" onclick="logout()">ออกจากระบบ</button></div></div>
<h2>❤️ ร้านที่ถูกใจ</h2><div class="grid">${lk.map(card).join("") || "<div class=mut>ยังไม่มีร้านที่ถูกใจ</div>"}</div><h2>📝 ประวัติรีวิว</h2>${mine.map(r => `<div class="box"><b>${esc(shops.find(s => s.id == r.sid)?.name || "")}</b> <span class="mut">${"★".repeat(r.s)}</span><br>${esc(r.t)}</div>`).join("") || "<div class=mut>ยังไม่มีรีวิว</div>"}`;
}

function setAv(e) {
  user.av = e;
  if (!sv("kd_user", user)) toast("บันทึกรูปโปรไฟล์ไม่ได้ ลองใช้รูปที่เล็กลง");
  render();
}

// ย่อรูปโปรไฟล์ให้กว้างไม่เกิน 200px แล้วเก็บเป็น dataURL
function setAvImg(f) {
  if (!f) return;
  const u = URL.createObjectURL(f), im = new Image;
  im.onload = () => {
    const z = Math.min(1, 200 / im.width), c = document.createElement("canvas");
    c.width = Math.round(im.width * z); c.height = Math.round(im.height * z);
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    URL.revokeObjectURL(u);
    setAv(c.toDataURL("image/jpeg", .8));
  };
  im.onerror = () => { URL.revokeObjectURL(u); toast("เปิดรูปนี้ไม่ได้ ใช้ไฟล์ JPG/PNG/WEBP (รูป HEIC จาก iPhone ให้แปลงเป็น JPG ก่อน)") };
  im.src = u;
}

function saveProf() {
  const o = user.name, n = $("#pn").value.trim() || o;
  if (n != o) { revs.forEach(r => { if (r.u == o) r.u = n }); sv("kd_rev", revs) }
  user = { ...user, name: n, email: $("#pe").value.trim(), bio: $("#pb").value.trim() };
  sv("kd_user", user);
  render();
}

function logout() { user = null; sv("kd_user", null); render() }

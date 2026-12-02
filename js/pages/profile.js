// ===== หน้าโปรไฟล์สมาชิก =====

const AVATARS = ["😋", "🐯", "🍜", "☕", "🍲", "🍛", "🥢", "🍰", "🦐", "🌶️"];
const GENDERS = ["ไม่ระบุ", "ชาย", "หญิง", "อื่น ๆ"];
let PROF_EDIT = false;

// อายุจากวันเกิด (yyyy-mm-dd)
function ageOf(b) {
  if (!b) return null;
  const d = new Date(b), n = new Date();
  return n.getFullYear() - d.getFullYear() - (n < new Date(n.getFullYear(), d.getMonth(), d.getDate()) ? 1 : 0);
}

// รูปโปรไฟล์ (อีโมจิ หรือรูปที่อัปโหลด)
function avatar(av, size) {
  const im = String(av || "").startsWith("data:");
  return `<div class="av" style="width:${size}px;height:${size}px;font-size:${size * .5}px;${im ? `background-image:url('${av}')` : ""}">${im ? "" : esc(av || "😋")}</div>`;
}

function prof() {
  if (!AUTH_READY) return `<div class="box">⏳ กำลังโหลด...</div>`;
  if (!user) return authPage();
  const mine = revs.filter(r => r.uid == user.uid).sort((a, b) => b.d - a.d), lk = shops.filter(s => likes.includes(s.id));
  return `<div class="hero" style="padding:26px 18px">${avatar(user.av, 96)}<h1 style="margin:8px 0 0;font-size:1.6rem">${esc(user.name)}</h1><div>${esc(user.bio || "นักชิมประจำพัทลุง 🍜")}</div>
<div class="row" style="justify-content:center;margin-top:12px"><span class="chip">❤️ ${lk.length} ร้านที่ถูกใจ</span><span class="chip">⭐ ${mine.length} รีวิว</span></div>
<div class="row" style="justify-content:center;margin-top:12px"><button class="btn alt" onclick="PROF_EDIT=!PROF_EDIT;render()">✏️ แก้ไขโปรไฟล์</button><button class="btn alt" onclick="signOut()">ออกจากระบบ</button></div></div>
${PROF_EDIT ? profForm() : privateInfo()}
<h2>❤️ ร้านที่ถูกใจ</h2><div class="grid">${lk.map(card).join("") || "<div class=mut>ยังไม่มีร้านที่ถูกใจ กด 🤍 ถูกใจ ในหน้าร้านเพื่อเก็บไว้ที่นี่</div>"}</div>
<h2>📝 รีวิวของฉัน</h2>${mine.map(r => { const s = shops.find(x => x.id == r.sid); return `<div class="box"><b>${s ? `<a href="#" onclick="go('shop',${r.sid});return false">${esc(s.name)}</a>` : "ร้านที่ถูกลบแล้ว"}</b> <span class="stars">${"★".repeat(r.s)}</span> <span class="mut">${new Date(r.d).toLocaleDateString("th-TH")}</span><br>${esc(r.t)}<div style="text-align:right"><button class="btn alt sm" onclick="delMyReview(${r.sid})">🗑️ ลบรีวิว</button></div></div>` }).join("") || "<div class=mut>ยังไม่มีรีวิว</div>"}`;
}

// กล่องข้อมูลส่วนตัว (แสดงเฉพาะเจ้าของบัญชี)
function privateInfo() {
  const age = ageOf(user.birth), fav = (user.fav || []).filter(k => CATS[k]);
  const rows = [
    ["ชื่อ-นามสกุล", user.real],
    ["อีเมล", user.email],
    ["เบอร์โทร", user.phone],
    ["วันเกิด", user.birth ? new Date(user.birth).toLocaleDateString("th-TH", { day: "numeric", month: "long", year: "numeric" }) + (age != null ? ` (${age} ปี)` : "") : ""],
    ["เพศ", user.gender && user.gender != "ไม่ระบุ" ? user.gender : ""]
  ];
  return `<div class="box private"><div class="row" style="justify-content:space-between"><b>🔒 ข้อมูลส่วนตัว</b><span class="mut">เห็นเฉพาะคุณ</span></div>
<div class="pinfo">${rows.map(([l, v]) => `<div class="mut">${l}</div><div>${v ? esc(v) : `<span class="mut">-</span>`}</div>`).join("")}
<div class="mut">อาหารที่ชอบ</div><div>${fav.length ? fav.map(k => `<span class="chip">${CATS[k][0]} ${CATS[k][1]}</span>`).join("") : `<span class="mut">-</span>`}</div></div>
${user.real || user.phone || user.birth || fav.length ? "" : `<div class="mut" style="margin-top:6px">ยังไม่ได้กรอก กด ✏️ แก้ไขโปรไฟล์ เพื่อเพิ่มข้อมูล</div>`}</div>`;
}

function profForm() {
  return `<div class="box"><b>✏️ แก้ไขโปรไฟล์</b>
<div class="mut" style="margin-top:6px">รูปโปรไฟล์</div><div class="row" style="margin:6px 0">${AVATARS.map(e => `<button class="avbtn ${user.av == e ? "on" : ""}" onclick="setAv('${e}')">${e}</button>`).join("")}<label class="btn alt sm" style="cursor:pointer">📷 อัปโหลดรูป<input type="file" accept="image/*" hidden onchange="setAvImg(this.files[0]);this.value=''"></label></div>
<label class="lb">ชื่อที่แสดง<input id="pn" maxlength="40" value="${esc(user.name)}"></label>
<label class="lb">แนะนำตัวสั้น ๆ<textarea id="pb" rows="2" maxlength="200">${esc(user.bio || "")}</textarea></label>
<div class="mut">อีเมล: ${esc(user.email || "-")}${user.google ? " (เข้าด้วย Google)" : ""}</div>
<div class="private"><b>🔒 ข้อมูลส่วนตัว</b> <span class="mut">(ไม่บังคับ · เห็นเฉพาะคุณ ไม่แสดงให้คนอื่นเห็น)</span>
<label class="lb">ชื่อ-นามสกุล<input id="pr_real" maxlength="80" autocomplete="name" value="${esc(user.real || "")}"></label>
<div class="row"><label class="lb" style="flex:1;min-width:140px">เบอร์โทร<input id="pr_phone" type="tel" maxlength="10" inputmode="numeric" autocomplete="tel" placeholder="0812345678" value="${esc(user.phone || "")}"></label>
<label class="lb" style="flex:1;min-width:140px">วันเกิด<input id="pr_birth" type="date" max="${new Date().toISOString().slice(0, 10)}" value="${esc(user.birth || "")}"></label>
<label class="lb" style="flex:1;min-width:140px">เพศ<select id="pr_gender">${GENDERS.map(g => `<option ${user.gender == g ? "selected" : ""}>${g}</option>`).join("")}</select></label></div>
<div class="lb">อาหารที่ชอบ</div><div class="row">${Object.entries(CATS).map(([k, c]) => `<label class="favc"><input type="checkbox" value="${k}" ${(user.fav || []).includes(k) ? "checked" : ""}> ${c[0]} ${c[1]}</label>`).join("")}</div></div>
<div class="row" style="margin-top:8px"><button class="btn" onclick="saveProf()">💾 บันทึก</button>${user.google ? "" : `<button class="btn alt" onclick="changePw()">🔑 เปลี่ยนรหัสผ่าน</button>`}<button class="btn alt" onclick="PROF_EDIT=false;render()">ยกเลิก</button></div></div>`;
}

async function saveProf() {
  const n = $("#pn").value.trim(), b = $("#pb").value.trim();
  const real = $("#pr_real").value.trim(), phone = $("#pr_phone").value.replace(/[\s-]/g, ""), birth = $("#pr_birth").value, gender = $("#pr_gender").value;
  const fav = [...document.querySelectorAll(".favc input:checked")].map(x => x.value);
  if (n.length < 2) { toast("ชื่อต้องมีอย่างน้อย 2 ตัวอักษร"); return }
  if (BAD.some(w => (n + " " + b).toLowerCase().includes(w))) { toast("มีคำไม่เหมาะสม"); return }
  if (phone && !/^0\d{8,9}$/.test(phone)) { toast("เบอร์โทรไม่ถูกต้อง (เช่น 0812345678)"); return }
  if (birth && (birth > new Date().toISOString().slice(0, 10) || birth < "1900-01-01")) { toast("วันเกิดไม่ถูกต้อง"); return }
  try {
    const renamed = n != user.name;
    await updateMe({ name: n, bio: b, real, phone, birth, gender, fav });
    if (renamed) await renameMyReviews(n);
    PROF_EDIT = false; toast("✅ บันทึกโปรไฟล์แล้ว"); render();
  } catch (e) { toast("บันทึกไม่สำเร็จ: " + authErr(e)) }
}

async function setAv(e) {
  try { await updateMe({ av: e }); render() }
  catch (err) { toast("เปลี่ยนรูปไม่สำเร็จ: " + authErr(err)) }
}

// ย่อรูปโปรไฟล์เหลือ 160px แล้วเก็บในโปรไฟล์ (ไม่ต้องใช้ที่เก็บไฟล์)
function setAvImg(f) {
  if (!f) return;
  const u = URL.createObjectURL(f), im = new Image;
  im.onload = () => {
    const z = 160 / Math.min(im.width, im.height), c = document.createElement("canvas");
    c.width = c.height = 160;
    const w = im.width * z, h = im.height * z;
    c.getContext("2d").drawImage(im, (160 - w) / 2, (160 - h) / 2, w, h); // ครอปตรงกลางเป็นสี่เหลี่ยม
    URL.revokeObjectURL(u);
    setAv(c.toDataURL("image/jpeg", .8));
  };
  im.onerror = () => { URL.revokeObjectURL(u); toast("เปิดรูปนี้ไม่ได้ ใช้ไฟล์ JPG/PNG/WEBP (รูป HEIC จาก iPhone ให้แปลงเป็น JPG ก่อน)") };
  im.src = u;
}

async function changePw() {
  try { await resetPw(user.email); toast("✅ ส่งลิงก์ตั้งรหัสผ่านใหม่ไปที่ " + user.email + " แล้ว") }
  catch (e) { toast("ส่งไม่สำเร็จ: " + authErr(e)) }
}

async function delMyReview(sid) {
  if (!confirm("ลบรีวิวนี้ใช่ไหม?")) return;
  try { await deleteReview(sid); toast("ลบรีวิวแล้ว") }
  catch (e) { toast("ลบไม่สำเร็จ: " + authErr(e)) }
}

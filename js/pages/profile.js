// ===== หน้าโปรไฟล์ (สมาชิก) / ร้านที่ถูกใจ (ผู้เยี่ยมชม) =====

const AVATARS = ["😋", "🐯", "🍜", "☕", "🍲", "🍛", "🥢", "🍰", "🦐", "🌶️", "🪷", "🐃"];
const GENDERS = ["ไม่ระบุ", "ชาย", "หญิง", "อื่น ๆ"];
let PF = { edit: false, tab: "likes" };

function ageOf(b) {
  if (!b) return null;
  const d = new Date(b), n = new Date();
  return n.getFullYear() - d.getFullYear() - (n < new Date(n.getFullYear(), d.getMonth(), d.getDate()) ? 1 : 0);
}

function mePage() {
  if (MEMBER_ON && !AUTH_READY) return `<div class="skel" style="height:220px"></div>`;
  if (!user) return guestPage();
  const mine = revs.filter(r => r.uid == user.uid).sort((a, b) => b.d - a.d);
  const lk = likeList().map(shopById).filter(Boolean);
  const tab = (k, l) => `<button class="${PF.tab == k ? "on" : ""}" onclick="PF.tab='${k}';refresh()">${l}</button>`;
  return `${gameCard()}
<div class="row" style="margin:14px 0 4px"><button class="btn ${PF.edit ? "alt" : ""}" onclick="PF.edit=!PF.edit;refresh()">✏️ ${PF.edit ? "ปิดการแก้ไข" : "แก้ไขโปรไฟล์"}</button><button class="btn ghost" onclick="signOut()">ออกจากระบบ</button></div>
${PF.edit ? profileForm() : ""}
<div class="cols pgame"><div>${dailyBox()}</div><div>${badgeBox()}</div></div>
${PF.edit ? "" : privateInfo()}
<div class="tabs" style="margin-top:18px">${tab("likes", `❤️ ถูกใจ (${lk.length})`)}${tab("reviews", `⭐ รีวิวของฉัน (${mine.length})`)}${tab("recent", "🕒 เพิ่งดู")}</div>
${PF.tab == "likes" ? shopGrid(lk, "ยังไม่มีร้านที่ถูกใจ กด 🤍 บนการ์ดร้านเพื่อเก็บไว้ที่นี่")
    : PF.tab == "reviews" ? (mine.map(r => { const s = shopById(r.sid); return `<div class="box"><div class="row between"><b>${s ? `<a href="${link("shop/" + r.sid)}">${esc(s.name)}</a>` : "ร้านที่ถูกลบแล้ว"}</b><span class="mut">${ago(r.d)}</span></div><div class="stars">${"★".repeat(r.s)}${"☆".repeat(5 - r.s)}</div><div style="white-space:pre-wrap">${esc(r.t)}</div><div style="text-align:right"><button class="btn alt sm" onclick="removeReview(${r.sid})">🗑️ ลบ</button></div></div>` }).join("") || emptyState("✍️", "ยังไม่มีรีวิว ลองรีวิวร้านที่เคยไปกินดูสิ"))
    : shopGrid(recent.map(shopById).filter(Boolean), "ยังไม่ได้ดูร้านไหน")}`;
}

// ผู้เยี่ยมชม: ร้านที่ถูกใจ (เก็บในเครื่อง) + ชวนสมัคร
function guestPage() {
  const lk = localLikes.map(shopById).filter(Boolean), rc = recent.map(shopById).filter(Boolean);
  const s = gameStats();
  return `${MEMBER_ON ? `<div class="join"><div class="jn-txt"><span class="jn-tag">🎟️ ฟรี! ไม่มีค่าใช้จ่าย</span>
<h1>รับ <em>บัตรนักชิม</em> ของคุณเอง</h1><p>สะสม XP เลื่อนเลเวลจาก 🥚 ไข่ต้มมือใหม่ จนเป็น 👑 เซียนกินพัทลุง</p>
<ul class="jn-perks"><li><span>🏆</span>เก็บเหรียญตรา ${BADGES.length} แบบ และภารกิจรายวัน</li><li><span>✍️</span>รีวิว ให้ดาว แนบรูปอาหารได้</li><li><span>❤️</span>ร้านที่ถูกใจซิงก์ทุกเครื่อง</li><li><span>⚡</span>ตอนนี้คุณมี ${s.xp} XP ในเครื่องนี้ สมัครแล้วย้ายเข้าบัญชีทันที</li></ul>
<div class="row"><button class="btn big jn-go" onclick="AUTH_TAB='up';needLogin('me')">🎉 สมัครฟรีเลย</button><button class="btn alt" onclick="AUTH_TAB='in';needLogin('me')">มีบัญชีแล้ว เข้าสู่ระบบ</button></div></div>
<div class="jn-pet" aria-hidden="true"><span class="jn-b b1">🏆</span><span class="jn-b b2">🍜</span><span class="jn-b b3">⭐</span><span class="jn-b b4">💖</span>${tigerBody()}</div></div>
${secHead("👀 ความคืบหน้าของคุณ (ยังไม่ได้บันทึกเข้าบัญชี)")}` : ""}
${gameCard()}
<div class="cols pgame" style="margin-top:14px"><div>${dailyBox()}</div><div>${badgeBox()}</div></div>
${secHead("❤️ ร้านที่ถูกใจ")}${MEMBER_ON && lk.length ? `<div class="mut" style="margin-top:-6px;margin-bottom:8px">เก็บไว้ในเครื่องนี้ เมื่อเข้าสู่ระบบจะย้ายเข้าบัญชีให้อัตโนมัติ</div>` : ""}
${shopGrid(lk, "ยังไม่มีร้านที่ถูกใจ กด 🤍 บนการ์ดร้านเพื่อเก็บไว้ที่นี่")}
${rc.length ? `${secHead("🕒 ร้านที่เพิ่งดู")}<div class="hscroll">${rc.map(shopCard).join("")}</div>` : ""}`;
}

// ข้อมูลส่วนตัว (เห็นเฉพาะเจ้าของบัญชี)
function privateInfo() {
  const age = ageOf(user.birth), fav = (user.fav || []).filter(k => CATS[k]);
  const rows = [
    ["ชื่อ-นามสกุล", user.real], ["อีเมล", user.email], ["เบอร์โทร", user.phone],
    ["วันเกิด", user.birth ? new Date(user.birth).toLocaleDateString("th-TH", { day: "numeric", month: "long", year: "numeric" }) + (age != null ? ` (${age} ปี)` : "") : ""],
    ["เพศ", user.gender && user.gender != "ไม่ระบุ" ? user.gender : ""]
  ];
  const empty = !user.real && !user.phone && !user.birth && !fav.length;
  return `<div class="box"><div class="row between"><h2 style="font-size:1.1rem">🔒 ข้อมูลส่วนตัว</h2><span class="mut">เห็นเฉพาะคุณ</span></div>
<div class="pinfo">${rows.map(([l, v]) => `<span class="mut">${l}</span><span>${v ? esc(v) : `<span class="mut">-</span>`}</span>`).join("")}
<span class="mut">อาหารที่ชอบ</span><span>${fav.length ? fav.map(k => `<span class="chip">${CATS[k][0]} ${CATS[k][1]}</span>`).join(" ") : `<span class="mut">-</span>`}</span></div>
${empty ? `<div class="mut" style="margin-top:8px">ยังไม่ได้กรอก กด ✏️ แก้ไขโปรไฟล์ เพื่อเพิ่มข้อมูล</div>` : ""}</div>`;
}

function profileForm() {
  return `<div class="box"><h2 style="font-size:1.1rem">✏️ แก้ไขโปรไฟล์</h2>
<div class="lb">รูปโปรไฟล์</div><div class="row">${AVATARS.map(e => `<button class="avbtn ${user.av == e ? "on" : ""}" onclick="setAv('${e}')" aria-label="เลือก ${e}">${e}</button>`).join("")}<label class="btn alt sm" style="cursor:pointer">📷 อัปโหลดรูป<input type="file" accept="image/*" hidden onchange="setAvImg(this.files[0]);this.value=''"></label></div>
<label class="lb">ชื่อที่แสดง (คนอื่นเห็นในรีวิว)<input id="pf_name" maxlength="40" value="${esc(user.name)}"></label>
<label class="lb">แนะนำตัวสั้น ๆ<textarea id="pf_bio" rows="2" maxlength="200">${esc(user.bio || "")}</textarea></label>
<div class="private"><b>🔒 ข้อมูลส่วนตัว</b> <span class="mut">(ไม่บังคับ · เห็นเฉพาะคุณ)</span>
<label class="lb">ชื่อ-นามสกุล<input id="pf_real" maxlength="80" autocomplete="name" value="${esc(user.real || "")}"></label>
<div class="row" style="align-items:flex-start"><label class="lb grow" style="min-width:150px">เบอร์โทร<input id="pf_phone" type="tel" maxlength="12" inputmode="numeric" autocomplete="tel" placeholder="0812345678" value="${esc(user.phone || "")}"></label>
<label class="lb grow" style="min-width:150px">วันเกิด<input id="pf_birth" type="date" min="1900-01-01" max="${new Date().toISOString().slice(0, 10)}" value="${esc(user.birth || "")}"></label>
<label class="lb grow" style="min-width:120px">เพศ<select id="pf_gender">${GENDERS.map(g => `<option ${user.gender == g ? "selected" : ""}>${g}</option>`).join("")}</select></label></div>
<div class="lb">อาหารที่ชอบ</div><div class="row">${Object.entries(CATS).map(([k, c]) => `<label class="favc"><input type="checkbox" id="pf_fav_${k}" value="${k}" ${(user.fav || []).includes(k) ? "checked" : ""}> ${c[0]} ${c[1]}</label>`).join("")}</div></div>
<div class="mut">อีเมล: ${esc(user.email || "-")}${user.google ? " (เข้าด้วย Google)" : ""}</div>
<div class="row" style="margin-top:10px"><button class="btn" onclick="saveProfile()">💾 บันทึก</button>${user.google ? "" : `<button class="btn alt" onclick="changePw()">🔑 เปลี่ยนรหัสผ่าน</button>`}</div></div>`;
}

async function saveProfile() {
  const name = $("#pf_name").value.trim(), bio = $("#pf_bio").value.trim(), real = $("#pf_real").value.trim();
  const phone = $("#pf_phone").value.replace(/[\s-]/g, ""), birth = $("#pf_birth").value, gender = $("#pf_gender").value;
  const fav = Object.keys(CATS).filter(k => $("#pf_fav_" + k).checked);
  if (name.length < 2) return toast("ชื่อต้องมีอย่างน้อย 2 ตัวอักษร");
  if (hasBad(name + " " + bio)) return toast("มีคำไม่เหมาะสม");
  if (phone && !/^0\d{8,9}$/.test(phone)) return toast("เบอร์โทรไม่ถูกต้อง (เช่น 0812345678)");
  if (birth && (birth > new Date().toISOString().slice(0, 10) || birth < "1900-01-01")) return toast("วันเกิดไม่ถูกต้อง");
  try {
    const renamed = name != user.name;
    await updateMe({ name, bio, real, phone, birth, gender, fav });
    if (renamed) await syncMyReviews({ u: name });
    PF.edit = false; toast("✅ บันทึกโปรไฟล์แล้ว"); renderChrome(); refresh();
  } catch (e) { toast("บันทึกไม่สำเร็จ: " + authErr(e)) }
}

async function setAv(av) {
  try {
    await updateMe({ av });
    await syncMyReviews({ av: revAv() });
    renderChrome(); refresh();
  } catch (e) { toast("เปลี่ยนรูปไม่สำเร็จ: " + authErr(e)) }
}

async function setAvImg(f) {
  if (!f) return;
  try { await setAv(await squareImage(f, 160)) } catch (e) { toast(e.message) }
}

async function changePw() {
  try { await resetPw(user.email); toast("✅ ส่งลิงก์ตั้งรหัสผ่านใหม่ไปที่ " + user.email + " แล้ว") }
  catch (e) { toast("ส่งไม่สำเร็จ: " + authErr(e)) }
}

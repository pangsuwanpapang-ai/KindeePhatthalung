// ===== หน้าเข้าสู่ระบบ / สมัครสมาชิก / ลืมรหัสผ่าน =====

let AUTH_TAB = "in";   // in | up | reset
let AUTH_BUSY = false;

function loginPage() {
  if (!MEMBER_ON) return emptyState("🔧", "<b>ระบบสมาชิกกำลังจะเปิดเร็ว ๆ นี้</b><br>ระหว่างนี้กด 🤍 เก็บร้านที่ชอบไว้ในเครื่องได้เลย", `<a class="btn" href="${link("me")}">ดูร้านที่ถูกใจ</a>`);
  if (!AUTH_READY) return `<div class="login"><div class="skel" style="height:360px"></div></div>`;
  if (user) return emptyState("👋", "คุณเข้าสู่ระบบแล้ว", `<a class="btn" href="${link("me")}">ไปที่โปรไฟล์</a>`);
  if (!FB) return emptyState("📡", "เชื่อมต่อระบบสมาชิกไม่สำเร็จ ลองรีเฟรชหน้าอีกครั้ง");

  const tab = (k, l) => `<button class="${AUTH_TAB == k ? "on" : ""}" onclick="AUTH_TAB='${k}';refresh()">${l}</button>`;
  let form;
  if (AUTH_TAB == "up") form = `
<label class="lb">ชื่อที่แสดง<input id="au_name" maxlength="40" autocomplete="nickname" placeholder="เช่น นักชิมพัทลุง"></label>
<label class="lb">อีเมล<input id="au_email" type="email" autocomplete="email" placeholder="you@example.com"></label>
<label class="lb">รหัสผ่าน (อย่างน้อย 8 ตัว)<input id="au_pw" type="password" autocomplete="new-password"></label>
<label class="lb">ยืนยันรหัสผ่าน<input id="au_pw2" type="password" autocomplete="new-password" onkeydown="if(event.key=='Enter')doSignUp()"></label>
<button class="btn wide" onclick="doSignUp()">สมัครสมาชิก</button>`;
  else if (AUTH_TAB == "reset") form = `
<h2 style="font-size:1.15rem">ลืมรหัสผ่าน</h2><div class="mut">ใส่อีเมลที่ใช้สมัคร เราจะส่งลิงก์ตั้งรหัสผ่านใหม่ไปให้</div>
<label class="lb">อีเมล<input id="au_email" type="email" autocomplete="email" onkeydown="if(event.key=='Enter')doReset()"></label>
<button class="btn wide" onclick="doReset()">ส่งลิงก์ตั้งรหัสผ่านใหม่</button>
<div style="margin-top:10px"><a href="#" onclick="AUTH_TAB='in';refresh();return false">← กลับไปเข้าสู่ระบบ</a></div>`;
  else form = `
<label class="lb">อีเมล<input id="au_email" type="email" autocomplete="email" onkeydown="if(event.key=='Enter')$('#au_pw').focus()"></label>
<label class="lb">รหัสผ่าน<input id="au_pw" type="password" autocomplete="current-password" onkeydown="if(event.key=='Enter')doSignIn()"></label>
<button class="btn wide" onclick="doSignIn()">เข้าสู่ระบบ</button>
<div style="margin-top:10px;text-align:right"><a href="#" class="mut" onclick="AUTH_TAB='reset';refresh();return false">ลืมรหัสผ่าน?</a></div>`;

  return `<div class="login"><div class="center" style="margin-bottom:14px"><div style="font-size:2.6rem">🍜</div><h1 style="font-size:1.5rem">${AUTH_TAB == "up" ? "สมัครสมาชิก" : "ยินดีต้อนรับกลับ"}</h1><div class="mut">รีวิวร้าน เก็บร้านที่ชอบ ใช้ได้ทุกเครื่อง</div></div>
<div class="box">${AUTH_TAB == "reset" ? "" : `<div class="tabs">${tab("in", "เข้าสู่ระบบ")}${tab("up", "สมัครสมาชิก")}</div>`}
${form}<div id="au_msg" class="amsg" role="alert"></div>
${AUTH_TAB == "reset" ? "" : `<div class="or">หรือ</div><button class="btn gbtn wide" onclick="doGoogle()"><b style="color:#4285f4;font-size:1.1rem">G</b> ดำเนินการต่อด้วย Google</button>`}
</div></div>`;
}

function authMsg(t, ok) { const e = $("#au_msg"); if (e) { e.textContent = t; e.className = "amsg " + (ok ? "ok" : "") } }
const fval = id => ($("#" + id) || {}).value || "";
const isEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

async function authRun(fn) {
  if (AUTH_BUSY) return;
  AUTH_BUSY = true; $$(".login .btn").forEach(b => b.disabled = true);
  try { await fn() } catch (e) { authMsg(authErr(e)) }
  finally { AUTH_BUSY = false; $$(".login .btn").forEach(b => b.disabled = false) }
}

function doSignIn() {
  const email = fval("au_email").trim(), pw = fval("au_pw");
  if (!isEmail(email)) return authMsg("กรุณาใส่อีเมลให้ถูกต้อง");
  if (!pw) return authMsg("กรุณาใส่รหัสผ่าน");
  authRun(async () => { authMsg("⏳ กำลังเข้าสู่ระบบ...", 1); await signIn(email, pw); toast("👋 ยินดีต้อนรับกลับ!") });
}

function doSignUp() {
  const name = fval("au_name").trim(), email = fval("au_email").trim(), pw = fval("au_pw"), pw2 = fval("au_pw2");
  if (name.length < 2) return authMsg("ชื่อที่แสดงต้องมีอย่างน้อย 2 ตัวอักษร");
  if (hasBad(name)) return authMsg("ชื่อนี้ไม่เหมาะสม");
  if (!isEmail(email)) return authMsg("กรุณาใส่อีเมลให้ถูกต้อง");
  if (pw.length < 8) return authMsg("รหัสผ่านต้องยาวอย่างน้อย 8 ตัว");
  if (pw != pw2) return authMsg("รหัสผ่านทั้งสองช่องไม่ตรงกัน");
  authRun(async () => { authMsg("⏳ กำลังสมัครสมาชิก...", 1); await signUp(name, email, pw); toast("🎉 สมัครสมาชิกสำเร็จ ยินดีต้อนรับ!") });
}

function doGoogle() { authRun(() => signInGoogle()) }

function doReset() {
  const email = fval("au_email").trim();
  if (!isEmail(email)) return authMsg("กรุณาใส่อีเมลให้ถูกต้อง");
  authRun(async () => { await resetPw(email); authMsg("✅ ถ้าอีเมลนี้มีบัญชีอยู่ เราส่งลิงก์ตั้งรหัสผ่านใหม่ไปแล้ว (ดูในจดหมายขยะด้วย)", 1) });
}

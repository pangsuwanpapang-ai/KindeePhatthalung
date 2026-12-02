// ===== หน้าเข้าสู่ระบบ / สมัครสมาชิก / ลืมรหัสผ่าน =====

let AUTH_TAB = "in";   // in = เข้าสู่ระบบ, up = สมัครสมาชิก, reset = ลืมรหัสผ่าน
let AUTH_BUSY = false;

// ส่งไปหน้าเข้าสู่ระบบ แล้วกลับมาหน้าเดิมเมื่อเข้าเสร็จ
function needLogin(v, x) {
  if (!MEMBER_ON) { toast("ระบบสมาชิกยังไม่เปิดใช้งาน"); return }
  AFTER = { v: v || "prof", x };
  AUTH_TAB = "in";
  go("auth");
}

function authPage() {
  if (!MEMBER_ON) return `<div class="login"><div class="box" style="text-align:center"><div style="font-size:3rem">🔧</div><b>ระบบสมาชิกยังไม่เปิดใช้งาน</b><div class="mut">ดูร้านอาหารได้ตามปกติ ระบบสมาชิกและรีวิวจะเปิดเร็ว ๆ นี้</div><button class="btn" style="margin-top:10px" onclick="go('home')">กลับหน้าแรก</button></div></div>`;
  if (!AUTH_READY) return `<div class="login box">⏳ กำลังโหลด...</div>`;
  if (user) return `<div class="login box">คุณเข้าสู่ระบบแล้ว <button class="btn" onclick="go('prof')">ไปที่โปรไฟล์</button></div>`;
  if (!FB) return `<div class="login box">เชื่อมต่อระบบสมาชิกไม่สำเร็จ ลองรีเฟรชหน้าอีกครั้ง</div>`;

  const tab = (k, l) => `<button class="${AUTH_TAB == k ? "on" : ""}" onclick="AUTH_TAB='${k}';render()">${l}</button>`;
  const dis = AUTH_BUSY ? "disabled" : "";
  let form;
  if (AUTH_TAB == "up") form = `
<label class="lb">ชื่อที่แสดง<input id="au_name" maxlength="40" autocomplete="nickname" placeholder="เช่น นักชิมพัทลุง"></label>
<label class="lb">อีเมล<input id="au_email" type="email" autocomplete="email"></label>
<label class="lb">รหัสผ่าน (อย่างน้อย 8 ตัว)<input id="au_pw" type="password" autocomplete="new-password"></label>
<label class="lb">ยืนยันรหัสผ่าน<input id="au_pw2" type="password" autocomplete="new-password" onkeydown="if(event.key=='Enter')doSignUp()"></label>
<button class="btn wide" ${dis} onclick="doSignUp()">สมัครสมาชิก</button>`;
  else if (AUTH_TAB == "reset") form = `
<div class="mut">ใส่อีเมลที่ใช้สมัคร เราจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปให้</div>
<label class="lb">อีเมล<input id="au_email" type="email" autocomplete="email" onkeydown="if(event.key=='Enter')doReset()"></label>
<button class="btn wide" ${dis} onclick="doReset()">ส่งลิงก์ตั้งรหัสผ่านใหม่</button>
<div style="margin-top:8px"><a href="#" onclick="AUTH_TAB='in';render();return false">← กลับไปเข้าสู่ระบบ</a></div>`;
  else form = `
<label class="lb">อีเมล<input id="au_email" type="email" autocomplete="email" onkeydown="if(event.key=='Enter')$('#au_pw').focus()"></label>
<label class="lb">รหัสผ่าน<input id="au_pw" type="password" autocomplete="current-password" onkeydown="if(event.key=='Enter')doSignIn()"></label>
<button class="btn wide" ${dis} onclick="doSignIn()">เข้าสู่ระบบ</button>
<div style="margin-top:8px;text-align:right"><a href="#" class="mut" onclick="AUTH_TAB='reset';render();return false">ลืมรหัสผ่าน?</a></div>`;

  return `<div class="login"><div class="hero" style="padding:24px 18px"><h1 style="font-size:1.6rem">🍜 กินไหนดี พัทลุง</h1>สมัครสมาชิกเพื่อรีวิวและเก็บร้านที่ชอบ</div>
<div class="box">${AUTH_TAB == "reset" ? "" : `<div class="tabs">${tab("in", "เข้าสู่ระบบ")}${tab("up", "สมัครสมาชิก")}</div>`}
${form}<div id="au_msg" class="amsg"></div>
${AUTH_TAB == "reset" ? "" : `<div class="or"><span>หรือ</span></div><button class="btn gbtn wide" ${dis} onclick="doGoogle()"><b style="color:#4285f4">G</b> เข้าสู่ระบบด้วย Google</button>`}
</div></div>`;
}

function authMsg(t, ok) { const e = $("#au_msg"); if (e) { e.textContent = t; e.className = "amsg " + (ok ? "ok" : "") } }
const val = id => ($("#" + id) || {}).value || "";
const isEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

async function authRun(fn) {
  if (AUTH_BUSY) return;
  AUTH_BUSY = true;
  document.querySelectorAll(".login .btn").forEach(b => b.disabled = true);
  try { await fn() }
  catch (e) { authMsg(authErr(e)) }
  finally {
    AUTH_BUSY = false;
    document.querySelectorAll(".login .btn").forEach(b => b.disabled = false);
  }
}

function doSignIn() {
  const email = val("au_email").trim(), pw = val("au_pw");
  if (!isEmail(email)) return authMsg("กรุณาใส่อีเมลให้ถูกต้อง");
  if (!pw) return authMsg("กรุณาใส่รหัสผ่าน");
  authRun(async () => { authMsg("⏳ กำลังเข้าสู่ระบบ...", 1); await signIn(email, pw) });
}

function doSignUp() {
  const name = val("au_name").trim(), email = val("au_email").trim(), pw = val("au_pw"), pw2 = val("au_pw2");
  if (name.length < 2) return authMsg("ชื่อที่แสดงต้องมีอย่างน้อย 2 ตัวอักษร");
  if (BAD.some(w => name.toLowerCase().includes(w))) return authMsg("ชื่อนี้ไม่เหมาะสม");
  if (!isEmail(email)) return authMsg("กรุณาใส่อีเมลให้ถูกต้อง");
  if (pw.length < 8) return authMsg("รหัสผ่านต้องยาวอย่างน้อย 8 ตัว");
  if (pw != pw2) return authMsg("รหัสผ่านทั้งสองช่องไม่ตรงกัน");
  authRun(async () => { authMsg("⏳ กำลังสมัครสมาชิก...", 1); await signUp(name, email, pw); toast("🎉 สมัครสมาชิกสำเร็จ ยินดีต้อนรับ!") });
}

function doGoogle() { authRun(async () => { await signInGoogle() }) }

function doReset() {
  const email = val("au_email").trim();
  if (!isEmail(email)) return authMsg("กรุณาใส่อีเมลให้ถูกต้อง");
  authRun(async () => {
    await resetPw(email);
    authMsg("✅ ถ้าอีเมลนี้มีบัญชีอยู่ เราได้ส่งลิงก์ตั้งรหัสผ่านใหม่ไปแล้ว (ดูในกล่องจดหมายขยะด้วย)", 1);
  });
}

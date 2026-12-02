// ===== หน้าเข้าสู่ระบบ / สมัครสมาชิก =====

function login() {
  $("#app").innerHTML = `<div class="login"><div class="hero"><h1>🍜 กินไหนดี พัทลุง</h1>วันนี้กินอะไรดี ให้ AI ช่วยเลือก!</div><div class="box"><div class="warn">⚠️ ระบบสมาชิกแบบทดลอง: กรอกอะไรก็ได้เพื่อเข้าใช้งาน ไม่มีฐานข้อมูล และเว็บไม่เก็บรหัสผ่านของคุณ</div>
<input id="lu" placeholder="ชื่อผู้ใช้งาน"><input id="le" type="email" placeholder="อีเมล"><input id="lp" type="password" placeholder="รหัสผ่าน"><input id="lc" type="password" placeholder="ยืนยันรหัสผ่าน (เฉพาะสมัครสมาชิก)">
<div class="row"><button class="btn" onclick="enter(1)">สมัครสมาชิก</button><button class="btn alt" onclick="enter(0)">เข้าสู่ระบบ</button><button class="btn alt" onclick="enter(2)">ทดลองใช้งาน</button></div><div id="le2" class="mut"></div></div></div>`;
}

// m: 0 = เข้าสู่ระบบ, 1 = สมัครสมาชิก, 2 = ทดลองใช้งาน
function enter(m) {
  let n = $("#lu").value.trim(), e = $("#le").value.trim();
  if (m == 1 && $("#lp").value != $("#lc").value) { $("#le2").textContent = "รหัสผ่านไม่ตรงกัน"; return }
  if (m == 2) n = "ผู้ทดลองใช้";
  user = { name: n || "สมาชิก", email: e };
  sv("kd_user", user);
  go("home");
}

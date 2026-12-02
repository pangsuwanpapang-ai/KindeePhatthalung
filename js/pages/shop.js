// ===== หน้ารายละเอียดร้าน (แก้ไข / ลบ / ถูกใจ / แชร์ / รีวิว) =====

let rs = 5; // คะแนนดาวที่เลือกในฟอร์มรีวิว

function shop() {
  const s = shops.find(x => x.id == cur);
  if (!s) return "ไม่พบร้าน";
  const c = CATS[s.cat], rv = revs.filter(x => x.sid == s.id).reverse(), lk = likes.includes(s.id);
  return `<div class="box">${gi(s) ? `<img src="${gi(s)}" alt="" style="width:100%;max-height:300px;object-fit:cover;border-radius:14px"><button class="btn alt" style="padding:4px 12px;margin:4px 0" onclick="delImg(${s.id})">🗑️ ลบรูปนี้</button>` : `<div style="font-size:4rem;text-align:center">${c ? c[0] : "🍽️"}</div>`}<div class="mut">📷 เพิ่มรูปร้านนี้: <input type="file" accept="image/*" onchange="setImg(${s.id},this.files[0]);this.value=''"><br>หาภาพจริงได้ที่ <a target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(s.name + ' พัทลุง')}">🔎 Google Images</a> หรือ <a target="_blank" rel="noopener" href="${maps(s)}">📍 รูปใน Google Maps</a> แล้วบันทึกรูป (ที่คุณมีสิทธิ์ใช้) มาอัปโหลด</div><h1 style="margin:0;color:var(--pri)">${esc(s.name)}</h1><span class="chip">${c ? c[1] : "รอจัดหมวด"}</span><span class="chip">${esc(s.sub || NA)}</span>
<p>${esc(s.desc || "จุดเด่น: " + NA)}</p><p>📍 ${esc(s.addr || NA)}<br>🕒 เวลาเปิด-ปิด: ${esc(s.hours || NA)}<br>💰 ราคา: ${esc(s.price || NA)}<br>📞 ${esc(s.tel || NA)}<br>⭐ ${stars(avg(s.id))}</p>
<div class="warn">ยังไม่มีพิกัดที่ตรวจสอบได้ ปุ่มนำทางจึงค้นหาด้วยชื่อร้านและที่อยู่ใน Google Maps ส่วนรูปร้านอัปโหลดเองได้ด้านบน</div>
<div class="row"><a class="btn" style="text-decoration:none" target="_blank" rel="noopener" href="${maps(s)}">🧭 นำทางไปร้านนี้</a><button class="btn alt" onclick="like(${s.id})">${lk ? "❤️ ถูกใจแล้ว" : "🤍 ถูกใจ"}</button><button class="btn alt" onclick="share(${s.id})">🔗 แชร์</button><button class="btn alt" onclick="delShop(${s.id})">🗑️ ลบ</button></div></div>${editForm(s)}
<h2>รีวิว</h2><div class="box"><div>${[1, 2, 3, 4, 5].map(i => `<span class="star ${i <= rs ? "on" : ""}" onclick="rs=${i};render()">★</span>`).join("")}</div><textarea id="rt" rows="2" placeholder="เขียนความคิดเห็น"></textarea><button class="btn" onclick="addRev(${s.id})">ส่งรีวิว</button><div id="re" class="mut"></div></div>
${rv.map(x => `<div class="box"><b>${esc(x.u)}</b> <span class="mut">${"★".repeat(x.s)}</span><br>${esc(x.t)}</div>`).join("") || "<div class=mut>ยังไม่มีรีวิว</div>"}`;
}

function editForm(s) {
  const f = (k, l, v) => `<input id="e${k}" placeholder="${l}" value="${esc(v)}">`;
  return `<details class="box"><summary style="cursor:pointer;font-weight:600">✏️ แก้ไขข้อมูลร้าน</summary>${f("n", "ชื่อร้าน", s.name)}<select id="ec"><option value="">รอจัดหมวด</option>${Object.entries(CATS).map(([k, c]) => `<option value="${k}" ${s.cat == k ? "selected" : ""}>${c[1]}</option>`).join("")}</select>${f("s", "ประเภทย่อย เช่น ก๋วยเตี๋ยวเรือ", s.sub)}${f("a", "ที่อยู่", s.addr)}${f("t", "เบอร์โทร", s.tel)}${f("h", "เวลาเปิด-ปิด เช่น 08:00-16:00 (หยุดวันจันทร์)", s.hours)}${f("p", "ช่วงราคา เช่น ต่ำกว่า 100 บาท", s.price)}<input id="epm" type="number" min="0" placeholder="ราคาสูงสุดต่อคน (ตัวเลข ใช้กับตัวกรองงบ)" value="${s.pmax || ""}"><textarea id="ed" rows="2" placeholder="จุดเด่นของร้าน">${esc(s.desc)}</textarea><button class="btn" onclick="saveShop(${s.id})">บันทึกข้อมูลร้าน</button></details>`;
}

function saveShop(id) {
  const s = shops.find(x => x.id == id);
  if (!s) return;
  const g = k => $("#e" + k).value.trim() || null, n = g("n");
  if (!n) { toast("กรุณาใส่ชื่อร้าน"); return }
  const pm = +$("#epm").value;
  Object.assign(s, { name: n, cat: g("c"), sub: g("s"), addr: g("a"), tel: g("t"), hours: g("h"), price: g("p"), pmax: pm > 0 ? pm : null, desc: g("d") });
  sv("kd_shops", shops);
  render();
}

function delShop(id) {
  if (sure("s" + id, "กด 🗑️ ลบ อีกครั้งเพื่อยืนยันการลบร้าน")) {
    shops = shops.filter(s => s.id != id);
    likes = likes.filter(x => x != id);
    if (SEED.some(s => s.id == id) && !gone.includes(id)) { gone.push(id); sv("kd_gone", gone) }
    sv("kd_shops", shops); sv("kd_like", likes);
    go("list");
  }
}

function like(id) {
  likes = likes.includes(id) ? likes.filter(x => x != id) : [...likes, id];
  sv("kd_like", likes);
  render();
}

function share(id) {
  const s = shops.find(x => x.id == id), t = s.name + " - กินไหนดี พัทลุง";
  if (navigator.share) navigator.share({ title: t, url: location.href }).catch(() => { });
  else try { navigator.clipboard.writeText(t + " " + location.href); toast("คัดลอกลิงก์แล้ว") } catch (e) { toast(t) }
}

function addRev(id) {
  const t = $("#rt").value.trim(), e = $("#re");
  if (t.length < 3) { e.textContent = "กรุณาเขียนความคิดเห็นอย่างน้อย 3 ตัวอักษร"; return }
  if (BAD.some(w => t.toLowerCase().includes(w))) { e.textContent = "ข้อความไม่เหมาะสม"; return }
  if (revs.some(x => x.sid == id && x.u == user.name)) { e.textContent = "คุณรีวิวร้านนี้ไปแล้ว"; return }
  revs.push({ sid: id, u: user.name, s: rs, t, d: Date.now() });
  sv("kd_rev", revs);
  render();
}

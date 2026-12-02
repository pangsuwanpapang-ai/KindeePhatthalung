// ===== แท็บรูปหน้าเว็บ: พื้นหลังแถบหัวหน้าแรก + รูปการ์ดหมวดหมู่ =====

const HERO_TINTS = [["soft", "อ่อน (เห็นรูปชัด)"], ["mid", "กลาง (แนะนำ)"], ["strong", "เข้ม (อ่านตัวหนังสือง่ายสุด)"]];

function heroSection() {
  const h = SITE.hero, imgs = h.imgs;
  return `<h2>รูปพื้นหลังแถบหัวหน้าแรก</h2><div class="mut">ใส่ได้ 1–5 รูป ถ้ามีหลายรูปจะสลับเป็นสไลด์ทุก 6 วินาที · แนะนำรูปแนวนอน กว้าง 1600px ขึ้นไป · ถ้าไม่ใส่รูป จะแสดงสีชมพูส้มแบบเดิม</div>
<div class="box" style="margin-top:10px">
<div class="heroprev ${imgs.length ? "tint-" + esc(h.tint) : ""}" style="${imgs.length ? `background-image:url('${esc(imgSrc(imgs[0]))}')` : ""}"><b>วันนี้กินอะไรดี?</b><span>ตัวอย่างหน้าตาแถบหัว</span></div>
<div class="galed" style="margin-top:10px">${imgs.map((p, i) => `<div class="gi"><img src="${esc(imgSrc(p))}" alt=""><div class="mut">รูปที่ ${i + 1}</div>
<div class="row"><button class="btn alt sm" onclick="heroMove(${i},-1)" ${i ? "" : "disabled"} aria-label="เลื่อนไปก่อน">←</button><button class="btn alt sm" onclick="heroMove(${i},1)" ${i < imgs.length - 1 ? "" : "disabled"} aria-label="เลื่อนไปหลัง">→</button><button class="btn alt sm" onclick="heroDel(${i})" aria-label="ลบรูป">🗑️</button></div></div>`).join("")}
${imgs.length < 5 ? `<label class="gi add">🖼️<b>เพิ่มรูปพื้นหลัง</b><small>เหลือได้อีก ${5 - imgs.length} รูป</small><input type="file" accept="image/*" multiple hidden onchange="heroAdd(this.files);this.value=''"></label>` : ""}</div>
${imgs.length ? `<label class="lb">ความเข้มของสีชมพูที่ทับบนรูป<select onchange="heroTint(this.value)">${HERO_TINTS.map(([k, l]) => `<option value="${k}" ${h.tint == k ? "selected" : ""}>${l}</option>`).join("")}</select></label>` : ""}</div>`;
}

async function heroAdd(files) {
  const imgs = SITE.hero.imgs; let n = 0;
  for (const f of [...files].slice(0, 5 - imgs.length)) {
    try { imgs.push(await addImage(f, "hero", "hero", null, 1800)); n++ } catch (e) { toast(e.message) }
  }
  if (n) changed(`เพิ่มรูปพื้นหลังหน้าแรก ${n} รูป`);
}
function heroDel(i) { dropFile(SITE.hero.imgs[i]); SITE.hero.imgs.splice(i, 1); changed("ลบรูปพื้นหลังหน้าแรก") }
function heroMove(i, d) { const a = SITE.hero.imgs, j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; changed("เรียงรูปพื้นหลังหน้าแรกใหม่") }
function heroTint(v) { SITE.hero.tint = v; changed("ปรับสีทับรูปพื้นหลังหน้าแรก") }

function catsTab() {
  return `${heroSection()}<h2 style="margin-top:24px">รูปหมวดหมู่ (หน้าแรก)</h2><div class="mut">ถ้าไม่ใส่รูป หน้าเว็บจะแสดงสีพื้นกับอีโมจิแทน</div>
<div class="grid" style="margin-top:10px">${Object.entries(CATS).map(([k, c]) => {
    const p = SITE.catImg[k];
    return `<div class="box" style="margin:0"><div class="catprev" style="background:${p ? `linear-gradient(#0000,#000b),url('${esc(imgSrc(p))}') center/cover` : CG[k]}">${p ? "" : `<span style="font-size:2.4rem">${c[0]}</span>`}<b>${c[1]}</b></div>
<div class="row" style="margin-top:8px"><label class="btn alt sm">📷 ${p ? "เปลี่ยนรูป" : "เพิ่มรูป"}<input type="file" accept="image/*" hidden onchange="catPick('${k}',this.files[0]);this.value=''"></label>${p ? `<button class="btn alt sm" onclick="catRemove('${k}')">🗑️ ลบรูป</button>` : ""}</div></div>`;
  }).join("")}</div>`;
}

async function catPick(k, f) {
  if (!f) return;
  try {
    const p = await addImage(f, "categories", k);
    dropFile(SITE.catImg[k]);
    SITE.catImg[k] = p;
    changed("เปลี่ยนรูปหมวด" + CATS[k][1]);
  } catch (e) { toast(e.message) }
}

function catRemove(k) {
  dropFile(SITE.catImg[k]);
  delete SITE.catImg[k];
  changed("ลบรูปหมวด" + CATS[k][1]);
}

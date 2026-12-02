// ===== แท็บหมวดหมู่: รูปการ์ดหมวดหมู่ในหน้าแรก =====

function catsTab() {
  return `<h2>รูปหมวดหมู่ (หน้าแรก)</h2><div class="mut">ถ้าไม่ใส่รูป หน้าเว็บจะแสดงสีพื้นกับอีโมจิแทน</div>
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

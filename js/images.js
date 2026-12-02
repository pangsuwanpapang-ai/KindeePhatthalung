// ===== การจัดการรูปภาพ (ย่อรูป อัปโหลด ลบ) =====

// ย่อรูปให้กว้างไม่เกิน max px คืนค่า {b: Blob, d: dataURL}
function shrink(f, max) {
  return new Promise((ok, no) => {
    if (!f) return no("nofile");
    const u = URL.createObjectURL(f), im = new Image;
    im.onload = () => {
      try {
        const z = Math.min(1, max / im.width), c = document.createElement("canvas");
        c.width = Math.round(im.width * z); c.height = Math.round(im.height * z);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        const d = c.toDataURL("image/jpeg", .75);
        c.toBlob(b => ok({ b, d }), "image/jpeg", .8);
      } catch (e) { no(e) }
    };
    im.onerror = () => { URL.revokeObjectURL(u); no("decode") };
    im.src = u;
  });
}

// ย่อรูปแล้วคืนเป็น Blob (ใช้กับรูปข่าว)
const rs2 = (f, m) => new Promise(r => {
  const im = new Image;
  im.onload = () => {
    const z = Math.min(1, m / im.width), c = document.createElement("canvas");
    c.width = im.width * z; c.height = im.height * z;
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    c.toBlob(r, "image/jpeg", .8);
  };
  im.src = URL.createObjectURL(f);
});

function imgErr(e) {
  toast(e == "decode"
    ? "เปิดรูปนี้ไม่ได้ ใช้ไฟล์ JPG/PNG/WEBP (รูป HEIC จาก iPhone ให้แคปหน้าจอหรือแปลงเป็น JPG ก่อน)"
    : "เพิ่มรูปไม่สำเร็จ: " + (e && (e.code || e.message) || e));
}

// อัปโหลดรูปขึ้นที่เก็บร่วม ถ้าไม่ได้ให้เก็บในเครื่องแทน (local)
async function putImg(f, max, coll, key, local) {
  toast("⏳ กำลังเพิ่มรูป...");
  let r;
  try { r = await shrink(f, max) } catch (e) { imgErr(e); return }
  if (AS && DB) {
    try {
      const up = await AS.upload(r.b);
      await DB.collection(coll).doc(String(key)).set({ u: up.url, t: Date.now() });
      toast("✅ เพิ่มรูปแล้ว ทุกคนที่เปิดเว็บจะเห็นรูปนี้");
      return;
    } catch (e) { console.warn("shared upload failed", e) }
  }
  local(r.d);
}

// รูปหมวดหมู่
function setCI(k, f) {
  putImg(f, 500, "catimg", k, d => {
    CI[k] = d;
    toast(sv("kd_catimg", CI) ? "✅ เพิ่มรูปแล้ว (เก็บในเครื่องนี้)" : "✅ เพิ่มรูปแล้ว แต่บันทึกถาวรไม่ได้ รูปจะหายเมื่อปิดหน้า");
    render();
  });
}

// รูปร้าน
function setImg(id, f) {
  putImg(f, 700, "shopimg", id, d => {
    IMG[id] = d;
    toast(sv("kd_img", IMG) ? "✅ เพิ่มรูปแล้ว (เก็บในเครื่องนี้)" : "✅ เพิ่มรูปแล้ว แต่บันทึกถาวรไม่ได้ รูปจะหายเมื่อปิดหน้า");
    render();
  });
}

async function delImg(id) {
  delete IMG[id]; sv("kd_img", IMG);
  const s = shops.find(x => x.id == id);
  if (s && s.img) { delete s.img; sv("kd_shops", shops) }
  if (SI[id] && DB) {
    try { await DB.collection("shopimg").doc(String(id)).delete() } catch (e) { toast("ลบรูปไม่สำเร็จ") }
  }
  render();
}

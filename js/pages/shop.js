// ===== หน้าร้าน: ข้อมูล แผนที่ รีวิว และร้านคล้ายกัน =====

let RS = 5;        // ดาวที่เลือกในฟอร์มรีวิว
let RV_PH = [];     // รูปที่เลือกแนบกับรีวิว (dataURL ที่ย่อแล้ว)
let GAL = { sid: null, tab: "all", list: [], food: [], rv: {} }; // แกลเลอรีของร้านที่เปิดอยู่

function shopPage(id) {
  const s = shopById(id);
  if (!s) return emptyState("🤔", "ไม่พบร้านนี้ อาจถูกลบไปแล้ว", `<a class="btn" href="${link("explore")}">ดูร้านทั้งหมด</a>`);
  if (recent[0] != s.id) addRecent(s.id);
  const c = CATS[s.cat], o = openState(s), liked = isLiked(s.id);
  const similar = SHOPS.filter(x => x.id != s.id && x.cat == s.cat).slice(0, 4);
  const url = location.href.split("#")[0] + link("shop/" + s.id);
  const im = shopImg(s);
  return `<div class="cover" ${picStyle(s)}>${picEmoji(s)}${im ? `<img class="cv-img" src="${esc(im)}" alt="" onload="coverFit(this)">` : ""}<button class="icon-btn back" onclick="history.length>1?history.back():go('explore')" aria-label="ย้อนกลับ">←</button></div>
<div class="shop-head"><div class="row" style="margin-bottom:6px">${c ? `<a class="chip" href="${link("explore?cat=" + s.cat)}" style="text-decoration:none">${c[0]} ${c[1]}</a>` : ""}${s.sub ? `<span class="chip">${esc(s.sub)}</span>` : ""}${o ? `<span class="chip ${o.open ? "ok" : "no"}">${o.text}</span>` : ""}</div>
<h1>${esc(s.name)}</h1><div class="row" style="margin-top:6px">${ratingHTML(s.id)}${s.price ? `<span class="mut">· 💰 ${esc(s.price)}</span>` : ""}</div>
<div class="actions"><a class="act" href="${esc(maps(s))}" target="_blank" rel="noopener"><span class="i">${navAct(s)[0]}</span>${navAct(s)[1]}</a>
<a class="act ${s.tel ? "" : "off"}" href="${s.tel ? "tel:" + esc(s.tel) : "#"}"><span class="i">📞</span>โทร</a>
<button class="act" onclick="toggleLike(${s.id})"><span class="i">${liked ? "❤️" : "🤍"}</span>${liked ? "ถูกใจแล้ว" : "ถูกใจ"}</button>
<button class="act" onclick="shareLink(${esc(JSON.stringify(s.name + " - กินไหนดี พัทลุง"))},'${esc(url)}')"><span class="i">🔗</span>แชร์</button></div></div>
${galleryBlock(s)}

<div class="cols" style="margin-top:16px"><div>
${s.desc ? `<div class="box"><h2 style="font-size:1.1rem;margin-bottom:6px">จุดเด่นของร้าน</h2>${esc(s.desc)}</div>` : ""}
<div class="box"><h2 style="font-size:1.1rem;margin-bottom:10px">ข้อมูลร้าน</h2><div class="info">
<span class="i">📍</span><span>${s.addr ? esc(s.addr) : mapLink(s) ? `<a href="${esc(s.loc)}" target="_blank" rel="noopener">ดูตำแหน่งร้านบน Google Maps</a>` : NA}</span>
${s.near && pinned(s) ? `<span class="i">🚩</span><span>${esc(s.near)}</span>` : ""}
<span class="i">🕒</span><span>${esc(s.hours || NA)}</span>
<span class="i">💰</span><span>${esc(s.price || NA)}</span>
<span class="i">📞</span><span>${s.tel ? `<a href="tel:${esc(s.tel)}">${esc(s.tel.replace(/^(\d{3})(\d{3})(\d+)$/, "$1-$2-$3"))}</a>` : NA}</span></div>
${mapBlock(s, s.tel)}</div>
</div><div>${reviewsBlock(s)}</div></div>
${similar.length ? `${secHead("ร้านอื่นในหมวดนี้", "ดูทั้งหมด", link("explore?cat=" + s.cat))}<div class="grid">${similar.map(shopCard).join("")}</div>` : ""}`;
}

function reviewsBlock(s) {
  if (!MEMBER_ON) return `<div class="box center"><div style="font-size:2rem">⭐</div><b>ระบบรีวิวกำลังจะเปิด</b><div class="mut">เร็ว ๆ นี้สมาชิกจะรีวิวและให้คะแนนร้านได้</div></div>`;
  const rv = shopRevs(s.id), n = rv.length, a = avg(s.id);
  const dist = [5, 4, 3, 2, 1].map(k => [k, rv.filter(r => r.s == k).length]);
  return `<div class="box" id="reviews"><h2 style="font-size:1.1rem;margin-bottom:10px">รีวิว (${n})</h2>
${!REVS_READY ? `<div class="skel" style="height:80px"></div>` : n ? `<div class="rsum"><div class="center"><div class="big">${a.toFixed(1)}</div><div class="stars">${"★".repeat(Math.round(a))}${"☆".repeat(5 - Math.round(a))}</div><div class="mut">${n} รีวิว</div></div>
<div class="bars">${dist.map(([k, c]) => `<div class="bar"><span>${k}</span><i><b style="width:${n ? c / n * 100 : 0}%"></b></i><span>${c}</span></div>`).join("")}</div></div>` : ""}
${reviewForm(s)}
<div style="margin-top:8px">${rv.map(r => `<div class="rv">${avatar(r.av, 38)}<div class="grow"><div class="row between"><b>${esc(r.u)}</b><span class="mut" style="font-size:.8rem">${ago(r.d)}</span></div><div class="stars" style="font-size:.85rem">${"★".repeat(r.s)}${"☆".repeat(5 - r.s)}</div><div class="t">${esc(r.t)}</div>${revPhotosHTML(s.id, r.uid)}${user && r.uid == user.uid ? `<div class="row" style="margin-top:6px"><label class="btn alt sm">📷 ${myPhotos(s.id).length ? "เปลี่ยนรูป" : "เพิ่มรูป"}<input type="file" accept="image/*" multiple hidden onchange="addPhotosToMyReview(${s.id},this.files);this.value=''"></label><button class="btn alt sm" onclick="removeReview(${s.id})">🗑️ ลบรีวิวของฉัน</button></div>` : ""}</div></div>`).join("") || (REVS_READY ? `<div class="mut center" style="padding:10px">ยังไม่มีรีวิว มาเป็นคนแรกกัน!</div>` : "")}</div></div>`;
}

// รูปปกความละเอียดต่ำ: ถ้าต้องขยายเกิน 1.5 เท่าจะแตก → โชว์รูปขนาดจริงให้คม บนพื้นหลังรูปเดียวกันแบบเบลอ
function coverFit(img) {
  const c = img.parentElement;
  if (!c || !img.naturalWidth) return;
  const sc = Math.max(c.clientWidth / img.naturalWidth, c.clientHeight / img.naturalHeight);
  if (sc > 1.5) { c.style.setProperty("--cv", `url("${img.src}")`); c.classList.add("lowres") }
}

// ปุ่มชวนแนบรูป: ยังไม่ล็อกอิน = ไปล็อกอิน, มีฟอร์มรีวิว = เลื่อนไปพิมพ์, รีวิวแล้ว = เลื่อนไปที่รีวิว (มีปุ่มเพิ่มรูป)
function gotoReview(sid) {
  if (AUTH_READY && !user) return needLogin("shop/" + sid);
  const t = $("#rvt"), box = $("#reviews");
  (t || box)?.scrollIntoView({ behavior: "smooth", block: "center" });
  if (t) setTimeout(() => t.focus({ preventScroll: true }), 450);
}

function reviewForm(s) {
  if (!AUTH_READY) return "";
  if (!user) return `<div class="private center">อยากบอกต่อความอร่อย?<div style="margin-top:8px"><button class="btn" onclick="needLogin('shop/${s.id}')">เข้าสู่ระบบเพื่อรีวิว</button></div></div>`;
  if (myReview(s.id)) return "";
  return `<div class="rvform"><div class="rf-h"><b>✍️ ให้คะแนนร้านนี้</b><span class="rf-mood" id="rfmood">${RS_MOOD[RS]}</span></div>
<div class="stars-in" role="radiogroup" aria-label="คะแนน">${[1, 2, 3, 4, 5].map(i => `<button class="star ${i <= RS ? "on" : ""}" role="radio" aria-checked="${i == RS}" aria-label="${i} ดาว" onclick="rsPick(${i})">★</button>`).join("")}</div>
<textarea id="rvt" rows="3" maxlength="1000" placeholder="ชอบอะไร เมนูไหนเด็ด บรรยากาศเป็นยังไง เล่าให้เพื่อนนักชิมฟังหน่อย"></textarea>
<div class="rv-ph" id="rvph">${rvPhHTML()}</div><div class="row between rf-foot"><span id="rvm" class="mut"></span><button class="btn rf-send" onclick="submitReview(${s.id})">🚀 ส่งรีวิว</button></div></div>`;
}
const RS_MOOD = ["", "😣 ไม่ไหวเลย", "😕 พอกินได้", "🙂 โอเคนะ", "😋 อร่อย!", "🤩 อร่อยมาก ต้องไปซ้ำ!"];
function rsPick(i) {
  RS = i;
  $$(".stars-in .star").forEach((b, j) => { b.classList.toggle("on", j < i); b.setAttribute("aria-checked", j + 1 == i); b.classList.remove("spop"); if (j < i) { void b.offsetWidth; b.style.animationDelay = j * 40 + "ms"; b.classList.add("spop") } });
  const m = $("#rfmood"); if (m) { m.textContent = RS_MOOD[i]; m.classList.remove("bump"); void m.offsetWidth; m.classList.add("bump") }
}

async function submitReview(id) {
  const t = $("#rvt").value.trim(), m = $("#rvm");
  if (t.length < 3) { m.textContent = "เขียนอย่างน้อย 3 ตัวอักษร"; return }
  if (hasBad(t)) { m.textContent = "มีคำไม่เหมาะสม"; return }
  m.textContent = "⏳ กำลังส่ง...";
  try {
    const ph = RV_PH.slice();
    await saveReview(id, RS, t); // ฟอร์มอาจหายไปแล้วระหว่างรอ (Firestore อัปเดตหน้าทันที) จึงไม่แตะฟอร์มหลังจากนี้
    RS = 5; RV_PH = [];
    if (ph.length) { try { await saveReviewPhotos(id, ph); refresh() } catch (e) { toast("ส่งรีวิวแล้ว แต่อัปโหลดรูปไม่สำเร็จ: " + authErr(e)); return } }
    toast("🙏 ขอบคุณสำหรับรีวิว!");
  }
  catch (e) { m.textContent = "ส่งไม่สำเร็จ: " + authErr(e) }
}

async function removeReview(sid) {
  if (!confirm("ลบรีวิวนี้ใช่ไหม?")) return;
  try { await deleteReview(sid); toast("ลบรีวิวแล้ว") } catch (e) { toast("ลบไม่สำเร็จ: " + authErr(e)) }
}

// ===== แกลเลอรีของร้าน: รูปจากแอดมิน (เมนูแนะนำ/บรรยากาศ) + รูปจากรีวิวสมาชิก =====
function shopPhotos(s) {
  const own = s.gallery.map(g => { const k = GAL_KINDS[g.kind] ? g.kind : "other"; return { src: g.src, cap: g.cap || GAL_KINDS[k][1], kind: k, named: !!g.cap } });
  const fromRev = (PHOTOS[s.id] || []).flatMap(p => {
    const r = revs.find(x => x.sid == s.id && x.uid == p.uid);
    return r ? p.ph.filter(okPhoto).map(src => ({ src, cap: "รูปจากรีวิวของ " + r.u, kind: "rev" })) : [];
  });
  return [...own, ...fromRev];
}
const okPhoto = u => typeof u == "string" && u.startsWith("data:image/jpeg;base64,");
const myPhotos = sid => user ? ((PHOTOS[sid] || []).find(p => p.uid == user.uid) || { ph: [] }).ph : [];

function galleryBlock(s) {
  if (FB && PHOTOS[s.id] === undefined) setTimeout(() => loadPhotos(s.id));
  if (GAL.sid != s.id) { GAL = { sid: s.id, tab: "all", list: [], food: [], rv: {} }; RV_PH = [] }
  const all = shopPhotos(s);
  GAL.food = all.filter(p => p.kind == "food" && p.named); // เมนูที่ใส่ชื่อไว้ ขึ้นในแถบ "เมนูแนะนำ"
  const tabs = [["all", "ทั้งหมด"], ["food", "🍽️ เมนู"], ["vibe", "🌿 บรรยากาศ"], ["rev", "💬 จากรีวิว"], ["other", "📷 อื่น ๆ"]]
    .map(([k, l]) => [k, l, k == "all" ? all.length : all.filter(p => p.kind == k).length]).filter(t => t[2]);
  if (!tabs.some(t => t[0] == GAL.tab)) GAL.tab = "all";
  GAL.list = GAL.tab == "all" ? all : all.filter(p => p.kind == GAL.tab);
  const max = 8, more = GAL.list.length - max;

  const menu = GAL.food.length ? `${secHead("🍽️ เมนูแนะนำ")}<div class="hscroll dishes">${GAL.food.map((p, i) => `<button class="dish" onclick="openLightbox(GAL.food,${i})"><img loading="lazy" src="${esc(p.src)}" alt="${esc(p.cap)}"><span>${esc(p.cap)}</span></button>`).join("")}</div>` : "";
  if (!all.length) return menu + (PHOTOS[s.id] === null ? `<div class="skel" style="height:120px;margin-top:16px"></div>` : MEMBER_ON ? `<div class="gal-empty"><span class="ge-fr" aria-hidden="true"><i>🍜</i><i>🌿</i><i>✨</i></span><div class="grow"><b>เป็นคนแรกที่แชร์รูปร้านนี้!</b><span class="mut">ถ่ายเมนูเด็ดหรือมุมโปรด แนบมากับรีวิว ช่วยเพื่อนนักชิมตัดสินใจง่ายขึ้น</span></div><button class="btn sm" onclick="gotoReview(${s.id})">📷 รีวิว + แนบรูป</button></div>` : "");

  return menu + `<div class="gal-head"><span class="stk n${Math.min(3, all.length)}" aria-hidden="true">${all.slice(0, 3).reverse().map(p => `<img src="${esc(p.src)}" alt="">`).join("")}</span><div><h2>รูปภาพเพิ่มเติม <span class="mut" style="font-size:.9rem">(${all.length})</span></h2><small>Photo gallery</small></div></div>
${tabs.length > 1 ? `<div class="tabs gal-tabs">${tabs.map(([k, l, n]) => `<button class="${GAL.tab == k ? "on" : ""}" onclick="GAL.tab='${k}';refresh()">${l} <small>${n}</small></button>`).join("")}</div>` : ""}
<div class="gal">${GAL.list.slice(0, max).map((p, i) => `<button class="g" onclick="openLightbox(GAL.list,${i})" aria-label="ดูรูป ${esc(p.cap)}"><img loading="lazy" src="${esc(p.src)}" alt="${esc(p.cap)}">${p.named || p.kind == "rev" ? `<span class="cap">${esc(p.kind == "rev" ? "💬 รีวิว" : p.cap)}</span>` : ""}${i == max - 1 && more > 0 ? `<span class="more">+${more + 1}</span>` : ""}</button>`).join("")}</div>`;
}

// รูปใต้รีวิวแต่ละอัน
function revPhotosHTML(sid, uid) {
  const p = (PHOTOS[sid] || []).find(x => x.uid == uid);
  if (!p) return "";
  const items = GAL.rv[uid] = p.ph.filter(okPhoto).map(src => ({ src, cap: "" }));
  return items.length ? `<div class="rv-thumbs">${items.map((it, i) => `<img loading="lazy" src="${esc(it.src)}" alt="รูปจากรีวิว" onclick="openLightbox(GAL.rv['${esc(uid)}'],${i})">`).join("")}</div>` : "";
}

// ===== แนบรูปกับรีวิว (สูงสุด 3 รูป ย่อในเครื่องก่อนส่ง) =====
function shrinkPhoto(f) {
  return new Promise((ok, no) => {
    const u = URL.createObjectURL(f), im = new Image;
    im.onload = () => {
      URL.revokeObjectURL(u);
      let max = 1000, q = .75, out;
      do {
        const z = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas");
        c.width = Math.round(im.width * z); c.height = Math.round(im.height * z);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        out = c.toDataURL("image/jpeg", q); max *= .85; q = Math.max(.45, q - .08);
      } while (out.length > 240000 && max > 300);
      ok(out);
    };
    im.onerror = () => { URL.revokeObjectURL(u); no(new Error("เปิดรูปนี้ไม่ได้ ลองใช้ไฟล์ JPG หรือ PNG")) };
    im.src = u;
  });
}

function rvPhHTML() {
  return RV_PH.map((u, i) => `<div class="th"><img src="${u}" alt=""><button onclick="RV_PH.splice(${i},1);$('#rvph').innerHTML=rvPhHTML()" aria-label="เอารูปออก">✕</button></div>`).join("")
    + (RV_PH.length < 3 ? `<label class="th add">📷<small>เพิ่มรูป (${RV_PH.length}/3)</small><input type="file" accept="image/*" multiple hidden onchange="rvPhAdd(this.files);this.value=''"></label>` : "");
}

async function rvPhAdd(files) {
  for (const f of [...files].slice(0, 3 - RV_PH.length)) {
    try { RV_PH.push(await shrinkPhoto(f)) } catch (e) { toast(e.message) }
  }
  const b = $("#rvph"); if (b) b.innerHTML = rvPhHTML();
}

async function addPhotosToMyReview(sid, files) {
  const ph = [];
  for (const f of [...files].slice(0, 3)) { try { ph.push(await shrinkPhoto(f)) } catch (e) { toast(e.message) } }
  if (!ph.length) return;
  toast("⏳ กำลังอัปโหลดรูป...");
  try { await saveReviewPhotos(sid, ph); toast("📸 เพิ่มรูปในรีวิวแล้ว"); refresh() } catch (e) { toast("อัปโหลดไม่สำเร็จ: " + authErr(e)) }
}

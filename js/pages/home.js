// ===== หน้าแรก + วงล้อสุ่มหมวดอาหาร =====

function home() {
  const top = shops.filter(s => avg(s.id) > 0).sort((a, b) => avg(b.id) - avg(a.id)).slice(0, 4);
  const day = shops.length ? shops[new Date().getDate() % shops.length] : null;
  return `<div class="hero"><h1>วันนี้กินอะไรดี ให้ AI ช่วยเลือก!</h1><input id="hq" placeholder="ค้นหาร้านอาหารหรือเมนู" onkeydown="if(event.key=='Enter')sq()"><br><button class="btn alt" onclick="sq()">ค้นหา</button></div>
<div class="spin" id="sp">${wheel()}<div id="res" style="margin-top:10px;min-height:60px">🎲 กดปุ่มด้านล่างเพื่อหมุนวงล้อ</div></div><div style="text-align:center"><button class="btn big" onclick="roll()">สุ่มเลย! วันนี้กินอะไรดี?</button></div>
<h2>หมวดหมู่ยอดนิยม</h2><div class="cats">${Object.entries(CATS).map(([k, c]) => { const im = CS[k] || CI[k]; return `<div class="card cc" onclick="go('list','${k}')" style="background:${im ? `linear-gradient(#0000,#000b),url(${im}) center/cover` : CG[k]}"><div class="ce">${im ? "" : c[0]}</div><b>${c[1]}</b><label class="up" onclick="event.stopPropagation()">📷 เพิ่มรูป<input type="file" accept="image/*" hidden onchange="setCI('${k}',this.files[0]);this.value=''"></label></div>` }).join("")}</div>
<h2>ร้านแนะนำประจำวัน</h2><div class="grid">${day ? card(day) : '<div class="mut">ยังไม่มีร้านในระบบ</div>'}</div><h2>ยอดนิยมจากคะแนนรีวิว</h2><div class="grid">${top.map(card).join("") || '<div class="mut">ยังไม่มีร้านที่ได้รับรีวิว เข้าไปให้คะแนนร้านที่เคยกินได้เลย</div>'}</div>
<h2>ร้านเปิดใหม่ / ข่าวสาร</h2><div class="grid">${NW.slice(0, 3).map(n => ncard(n)).join("") || '<div class="warn">ยังไม่มีข่าวหรือร้านเปิดใหม่ ดูหน้าข่าวสารเพื่อเพิ่มเนื้อหา</div>'}</div>`;
}

// ค้นหาจากหน้าแรก -> ไปหน้ารายการร้าน
function sq() { q = (($("#hq") || {}).value || "").trim(); go("list", null, 1) }

// ===== วงล้อ =====
let rot = 0, spinning = false;

function wheel() {
  const k = Object.keys(CATS), a = Math.PI * 2 / 5;
  let p = "";
  k.forEach((x, i) => {
    const a0 = i * a - Math.PI / 2, a1 = a0 + a, am = (a0 + a1) / 2,
      P = (r, t) => [160 + r * Math.cos(t), 160 + r * Math.sin(t)],
      s = P(150, a0), e = P(150, a1), e1 = P(98, am), l1 = P(68, am), d = am * 180 / Math.PI + 90;
    p += `<path d="M160 160 L${s[0]} ${s[1]} A150 150 0 0 1 ${e[0]} ${e[1]} Z" fill="${WC[i]}" stroke="#fff" stroke-width="3"/><text transform="translate(${e1[0]} ${e1[1]}) rotate(${d})" text-anchor="middle" font-size="32">${CATS[x][0]}</text><text transform="translate(${l1[0]} ${l1[1]}) rotate(${d})" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" stroke="#4a2c17" stroke-width=".6" paint-order="stroke">${WN[i]}</text>`;
  });
  return `<div style="position:relative;width:min(320px,92%);margin:0 auto"><div style="position:absolute;top:-14px;left:50%;transform:translateX(-50%);font-size:2.2rem;z-index:2;color:#fff;text-shadow:0 0 6px #000">▼</div><svg id="wh" viewBox="0 0 320 320" style="width:100%;display:block;transform:rotate(${rot}deg);transition:transform 4.5s cubic-bezier(.12,.8,.12,1);filter:drop-shadow(0 4px 8px #0004)"><circle cx="160" cy="160" r="156" fill="#fff" stroke="#c8512b" stroke-width="5"/>${p}<circle cx="160" cy="160" r="24" fill="#fff" stroke="#c8512b" stroke-width="4"/><text x="160" y="169" text-anchor="middle" font-size="24">🎯</text></svg></div>`;
}

function roll() {
  if (spinning) return;
  spinning = true;
  const k = Object.keys(CATS), idx = Math.floor(Math.random() * 5), j = (Math.random() - .5) * 50;
  rot = rot - rot % 360 + 2160 + 360 - ((idx + .5) * 72 + j);
  $("#wh").style.transform = `rotate(${rot}deg)`;
  $("#res").innerHTML = "🥁 กำลังหมุน... ลุ้นไหมนะ!";
  setTimeout(() => {
    spinning = false;
    const key = k[idx], c = CATS[key], r = $("#res");
    if (r) r.innerHTML = `<div style="font-size:1.6rem">🎉 ${c[0]} <b>${c[1]}</b> 🎉</div><button class="btn" onclick="go('list','${key}')">ดูร้านอาหารหมวดนี้</button>`;
  }, 4600);
}

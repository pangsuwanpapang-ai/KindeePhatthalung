// ===== หน้าค้นหาร้าน (ตัวกรองอัปเดตผลทันที ไม่โหลดหน้าใหม่) =====

let EX = { q: "", cat: "", sub: "", budget: 0, rate: 0, open: false, sort: "best" };

function explorePage() {
  const p = ROUTE.q;
  // เปิดหน้าใหม่ = ตั้งตัวกรองจากลิงก์ / วาดซ้ำ (เช่น รีวิวอัปเดต) = เก็บตัวกรองเดิม
  if (EX.h !== location.hash) EX = { q: p.get("q") || "", cat: CATS[p.get("cat")] ? p.get("cat") : "", sub: "", budget: 0, rate: 0, open: false, sort: "best" };
  afterRender = exploreUpdate;
  return `<div class="filters"><div class="search"><input id="exq" type="search" placeholder="ค้นหาชื่อร้าน เมนู ที่อยู่" value="${esc(EX.q)}" oninput="EX.q=this.value;exploreUpdate(true)" aria-label="ค้นหา"></div>
<div class="chips" id="excats" style="margin-top:10px"></div><div class="chips" id="exsubs"></div></div>
<div class="toolbar"><div id="excount" class="mut grow"></div>
<div class="chips" style="padding:0" id="exmore"></div>
<select id="exsort" onchange="EX.sort=this.value;exploreUpdate()" aria-label="เรียงลำดับ"><option value="best">แนะนำ</option><option value="rate">คะแนนสูงสุด</option><option value="reviews">รีวิวเยอะสุด</option><option value="cheap">ราคาประหยัด</option><option value="name">ชื่อ ก-ฮ</option></select></div>
<div id="exres"></div>`;
}

const exChip = (on, label, fn) => `<button class="fchip ${on ? "on" : ""}" onclick="${fn};exploreUpdate()">${label}</button>`;

function exploreFilter() {
  const q = EX.q.trim().toLowerCase();
  let r = SHOPS.filter(s =>
    (!EX.cat || s.cat == EX.cat) &&
    (!EX.sub || (s.sub || "").includes(EX.sub) || (s.name || "").includes(EX.sub)) &&
    (!q || [s.name, s.sub, s.desc, s.addr, CATS[s.cat] && CATS[s.cat][1]].join(" ").toLowerCase().includes(q)) &&
    (!EX.budget || (s.pmax && s.pmax <= EX.budget)) &&
    (!EX.rate || avg(s.id) >= EX.rate) &&
    (!EX.open || (openState(s) || {}).open)
  );
  const by = {
    best: () => { const order = ranked().map(s => s.id); return (a, b) => order.indexOf(a.id) - order.indexOf(b.id) },
    rate: () => (a, b) => avg(b.id) - avg(a.id) || revCount(b.id) - revCount(a.id),
    reviews: () => (a, b) => revCount(b.id) - revCount(a.id),
    cheap: () => (a, b) => (a.pmax || 1e9) - (b.pmax || 1e9),
    name: () => (a, b) => a.name.localeCompare(b.name, "th")
  };
  return r.sort(by[EX.sort]());
}

function exploreUpdate(typing) {
  if (!$("#exres")) return;
  if (!typing) {
    $("#excats").innerHTML = exChip(!EX.cat, "ทั้งหมด", "EX.cat='';EX.sub=''") + Object.entries(CATS).map(([k, c]) => exChip(EX.cat == k, `${c[0]} ${c[1]}`, `EX.cat='${k}';EX.sub=''`)).join("");
    $("#exsubs").innerHTML = EX.cat ? SUBS[EX.cat].map(x => exChip(EX.sub == x, x, `EX.sub=EX.sub=='${x}'?'':'${x}'`)).join("") : "";
    $("#exsubs").classList.toggle("hide", !EX.cat);
    const hasHours = SHOPS.some(openState);
    $("#exmore").innerHTML = BUDGETS.map(([v, l]) => exChip(EX.budget == v, "💰 " + l, `EX.budget=EX.budget==${v}?0:${v}`)).join("")
      + (revs.length ? exChip(EX.rate == 4, "⭐ 4 ดาวขึ้นไป", "EX.rate=EX.rate?0:4") : "")
      + (hasHours ? exChip(EX.open, "🕒 เปิดอยู่ตอนนี้", "EX.open=!EX.open") : "");
    $("#exsort").value = EX.sort;
  }
  const r = exploreFilter(), any = EX.q || EX.cat || EX.budget || EX.rate || EX.open;
  $("#excount").textContent = `พบ ${r.length} ร้าน`;
  $("#exres").innerHTML = shopGrid(r, "ไม่พบร้านที่ตรงกับเงื่อนไข" + (any ? `<div style="margin-top:12px"><button class="btn alt" onclick="EX={...EX,q:'',cat:'',sub:'',budget:0,rate:0,open:false};$('#exq').value='';exploreUpdate()">ล้างตัวกรอง</button></div>` : ""));
  // เก็บเงื่อนไขไว้ในลิงก์ (กดย้อนกลับ/แชร์แล้วได้ผลเดิม)
  const qs = new URLSearchParams();
  if (EX.q) qs.set("q", EX.q); if (EX.cat) qs.set("cat", EX.cat);
  const h = "#/explore" + (qs.toString() ? "?" + qs : "");
  if (location.hash != h) history.replaceState(null, "", h);
  EX.h = h;
}

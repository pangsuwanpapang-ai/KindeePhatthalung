// ===== เชื่อมต่อ GitHub API: อ่านไฟล์และบันทึกการเปลี่ยนแปลงลง repo =====

const GH = {
  owner: "pangsuwanpapang-ai",
  repo: "KindeePhatthalung",
  branch: "main",
  contentPath: "data/content.js",
  token: null
};

async function gh(path, opt = {}) {
  const r = await fetch(`https://api.github.com/repos/${GH.owner}/${GH.repo}${path}`, {
    ...opt,
    cache: "no-store",
    headers: {
      "Accept": "application/vnd.github+json",
      "Authorization": "Bearer " + GH.token,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(opt.body ? { "Content-Type": "application/json" } : {})
    }
  });
  if (!r.ok) {
    let msg = r.status + "";
    try { msg += " " + (await r.json()).message } catch (e) { }
    const err = new Error(msg); err.status = r.status; throw err;
  }
  return r.status == 204 ? null : r.json();
}

// ===== แปลงข้อความ/ไฟล์ เป็น base64 =====
function b64FromBytes(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
const b64FromText = t => b64FromBytes(new TextEncoder().encode(t));
const textFromB64 = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, "")), c => c.charCodeAt(0)));
const b64FromFile = f => f.arrayBuffer().then(a => b64FromBytes(new Uint8Array(a)));

// ===== ตรวจ token ว่าเขียน repo ได้ =====
async function ghCheckToken() {
  const r = await gh("");
  if (!r.permissions || !r.permissions.push) throw new Error("token นี้ไม่มีสิทธิ์เขียน repo");
  return r;
}

// ===== อ่าน data/content.js คืนค่า {site, sha} =====
// อ่านจาก sha ของ commit ล่าสุดตรง ๆ (ถ้าอ้างชื่อ branch GitHub อาจส่งข้อมูลเก่าที่แคชไว้มาให้ช่วงสั้น ๆ หลังเผยแพร่)
async function ghHeadSha() { return (await gh(`/git/ref/heads/${GH.branch}`)).object.sha }
async function ghLoadContent() {
  const f = await gh(`/contents/${GH.contentPath}?ref=${await ghHeadSha()}`);
  const text = textFromB64(f.content);
  const m = text.match(/window\.SITE\s*=\s*([\s\S]*);\s*$/);
  if (!m) throw new Error("อ่านไฟล์ข้อมูลไม่ได้ (รูปแบบไม่ถูกต้อง)");
  return { site: JSON.parse(m[1]), sha: f.sha };
}

// sha ปัจจุบันของไฟล์ข้อมูลบน GitHub (ใช้เช็กว่ามีคนแก้ซ้อนไหม)
async function ghContentSha() {
  return (await gh(`/contents/${GH.contentPath}?ref=${await ghHeadSha()}`)).sha;
}

function serializeSite(site) {
  return "// ข้อมูลเนื้อหาของเว็บ: แก้ไขผ่านหน้าหลังบ้าน (admin.html) เท่านั้น\nwindow.SITE = " + JSON.stringify(site, null, 2) + ";\n";
}

// ===== บันทึกหลายไฟล์ใน commit เดียว =====
// files: [{path, b64}] = เพิ่ม/แก้ไฟล์, [{path, del:true}] = ลบไฟล์
// คืนค่า sha ของไฟล์ข้อมูลหลังบันทึก (ถ้ามีในรายการ)
async function ghCommit(files, message) {
  const ref = await gh(`/git/ref/heads/${GH.branch}`);
  const head = await gh(`/git/commits/${ref.object.sha}`);
  const tree = [];
  let contentSha = null;
  for (const f of files) {
    if (f.del) { tree.push({ path: f.path, mode: "100644", type: "blob", sha: null }); continue }
    const b = await gh("/git/blobs", { method: "POST", body: JSON.stringify({ content: f.b64, encoding: "base64" }) });
    if (f.path == GH.contentPath) contentSha = b.sha;
    tree.push({ path: f.path, mode: "100644", type: "blob", sha: b.sha });
  }
  const t = await gh("/git/trees", { method: "POST", body: JSON.stringify({ base_tree: head.tree.sha, tree }) });
  const c = await gh("/git/commits", { method: "POST", body: JSON.stringify({ message, tree: t.sha, parents: [ref.object.sha] }) });
  await gh(`/git/refs/heads/${GH.branch}`, { method: "PATCH", body: JSON.stringify({ sha: c.sha }) });
  return contentSha;
}

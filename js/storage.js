// ===== ข้อมูลของผู้ใช้ที่เก็บในเครื่อง (localStorage) และสถานะของแอป =====
// ข้อมูลร้าน รูป ข่าว และคลิป มาจาก js/data.js เท่านั้น ผู้ใช้ทั่วไปแก้ไขไม่ได้

const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d } catch (e) { return d } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch (e) { return false } };

// ล้างข้อมูลจากเวอร์ชันเก่าที่ผู้ใช้เคยแก้ร้าน/รูปได้
["kd_shops", "kd_img", "kd_catimg", "kd_gone"].forEach(k => { try { localStorage.removeItem(k) } catch (e) { } });

const shops = SHOPS;
let revs  = ld("kd_rev", []);   // รีวิวของผู้ใช้
let likes = ld("kd_like", []);  // ร้านที่ถูกใจ
let user  = ld("kd_user", null);

// สถานะหน้าจอ
let V = "home", cur = null, cat = null, sb = "", q = "", fp = "", fr = 0, sort = "rate";

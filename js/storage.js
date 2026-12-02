// ===== การเก็บข้อมูลในเครื่อง (localStorage) และสถานะของแอป =====

const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d } catch (e) { return d } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch (e) { return false } };

// ข้อมูลที่บันทึกในเครื่อง
let IMG   = ld("kd_img", {});      // รูปร้าน (เก็บในเครื่อง)
let SI    = {};                    // รูปร้าน (ที่เก็บร่วมออนไลน์)
let CI    = ld("kd_catimg", {});   // รูปหมวดหมู่ (เก็บในเครื่อง)
let CS    = {};                    // รูปหมวดหมู่ (ที่เก็บร่วมออนไลน์)
let gone  = ld("kd_gone", []);     // id ร้านเริ่มต้นที่ถูกลบ
let shops = ld("kd_shops", SEED.map(s => ({ ...s })));
let revs  = ld("kd_rev", []);
let likes = ld("kd_like", []);
let user  = ld("kd_user", null);
let vids  = [];
let NW    = [];                    // ข่าวสาร

// เติมร้านเริ่มต้นที่ยังไม่มี (ยกเว้นร้านที่ผู้ใช้ลบไปแล้ว)
SEED.forEach(s => { if (!gone.includes(s.id) && !shops.some(x => x.id == s.id)) shops.push({ ...s }) });

// สถานะหน้าจอ
let V = "home", cur = null, cat = null, sb = "", q = "", fp = "", fr = 0, sort = "rate";

// บริการออนไลน์ (assets / db) ถ้ามี
let AS = null, DB = null;

// ===== ข้อมูลในเครื่อง (localStorage) และสถานะของแอป =====
// ข้อมูลร้าน รูป ข่าว และคลิป มาจาก data/content.js (แก้ผ่านหลังบ้าน)
// สมาชิก รีวิว และร้านที่ถูกใจ มาจาก Firebase (js/auth.js)

const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d } catch (e) { return d } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch (e) { return false } };

// ล้างข้อมูลจากเวอร์ชันเก่า (ระบบสมาชิกปลอมที่เก็บในเครื่อง)
["kd_shops", "kd_img", "kd_catimg", "kd_gone", "kd_user", "kd_rev", "kd_like"].forEach(k => { try { localStorage.removeItem(k) } catch (e) { } });

const shops = SHOPS;
let revs  = [];    // รีวิวทั้งหมด (จาก Firestore)
let likes = [];    // ร้านที่ผู้ใช้คนนี้ถูกใจ
let user  = null;  // สมาชิกที่ล็อกอินอยู่ หรือ null

// สถานะหน้าจอ
let V = "home", cur = null, cat = null, sb = "", q = "", fp = "", fr = 0, sort = "rate";
let AFTER = { v: "prof" }; // หน้าที่จะกลับไปหลังเข้าสู่ระบบ

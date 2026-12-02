// ===== ข้อมูลคงที่: หมวดหมู่ ร้านเริ่มต้น สีวงล้อ =====

const CATS = {
  cafe:    ["☕", "คาเฟ่"],
  order:   ["🍳", "อาหารตามสั่ง"],
  shabu:   ["🍲", "ชาบู / หมูกระทะ"],
  noodle:  ["🍜", "ก๋วยเตี๋ยว"],
  general: ["🍛", "ร้านอาหารทั่วไป"]
};

const SUBS = {
  cafe:    ["ร้านกาแฟ", "คาเฟ่ถ่ายรูปสวย", "คาเฟ่ขนมหวาน", "คาเฟ่บรรยากาศดี"],
  order:   ["อาหารตามสั่ง", "ข้าวผัด", "จานเดียว", "ราคาประหยัด"],
  shabu:   ["ชาบู", "หมูกระทะ", "บุฟเฟ่ต์", "ปิ้งย่าง"],
  noodle:  ["ก๋วยเตี๋ยวเรือ", "ต้มยำ", "หมู", "เนื้อ", "ไก่"],
  general: ["อาหารใต้", "อาหารไทย", "ข้าวแกง", "ร้านอาหารครอบครัว"]
};

// พื้นหลังการ์ดหมวดหมู่ (เมื่อยังไม่มีรูป)
const CG = {
  cafe:    "linear-gradient(135deg,#6f4e37,#c68b59)",
  order:   "linear-gradient(135deg,#e8a33d,#c8512b)",
  shabu:   "linear-gradient(135deg,#b3261e,#e8673d)",
  noodle:  "linear-gradient(135deg,#d9a441,#8a4b2a)",
  general: "linear-gradient(135deg,#7a8f3a,#e8a33d)"
};

// รูปการ์ดหมวดหมู่ (วางไฟล์ใน images/categories/ แล้วใส่ชื่อไฟล์ เช่น cafe: "images/categories/cafe.jpg")
const CAT_IMG = {};

// สีและชื่อบนวงล้อสุ่ม
const WC = ["#c8512b", "#f2b632", "#8a4b2a", "#e8884a", "#d9a441"];
const WN = ["คาเฟ่", "ตามสั่ง", "ชาบู/หมูกระทะ", "ก๋วยเตี๋ยว", "อาหารทั่วไป"];

// ข่าวสาร (ใหม่สุดไว้บนสุด)
// ตัวอย่าง: {k:"ร้านเปิดใหม่", t:"หัวข้อข่าว", b:"รายละเอียด", u:"images/news/ข่าว1.jpg"}
// k = ร้านเปิดใหม่ / เมนูใหม่ / โปรโมชั่น / คาเฟ่เปิดใหม่ / ร้านยอดนิยมประจำเดือน / กิจกรรมอาหาร
const NEWS = [];

// คลิป "พาไปกิน" — u เป็นลิงก์ YouTube หรือไฟล์ .mp4 ในโฟลเดอร์ videos/
// ตัวอย่าง: {n:"ชื่อร้าน", d:"คำอธิบาย", c:"noodle", u:"https://www.youtube.com/watch?v=xxxx"}
const VIDEOS = [];

// คำไม่สุภาพที่ไม่อนุญาตในรีวิว
const BAD = ["ควย", "เหี้ย", "สัส", "fuck"];

const NA = "ยังไม่มีข้อมูล";

// ข้อมูลร้านที่ตรวจสอบได้จากหน้าร้านบน Wongnai เท่านั้น; ช่องที่ไม่มีข้อมูลเป็น null
// ใส่รูปร้าน: วางไฟล์ใน images/shops/ แล้วเพิ่ม img:"images/shops/ชื่อไฟล์.jpg" ในร้านนั้น
// ฟิลด์ id ห้ามซ้ำและห้ามเปลี่ยน (รีวิวและร้านที่ถูกใจของผู้ใช้ผูกกับ id)
const SHOPS = [
  {id:1,name:"T-ZA ชาปากยูน ถนนพัฒนา",cat:"cafe",sub:"ร้านกาแฟ/ชา",addr:"109/17 ถนนพัฒนา คูหาสวรรค์ เมืองพัทลุง พัทลุง",tel:"0936197273",hours:null,price:"ต่ำกว่า 100 บาท",pmax:100,desc:"ชาเข้มแบบคนใต้ เน้นซื้อกลับและเดลิเวอรี ที่นั่งไม่มาก"},
  {id:2,name:"ARIN VEGAN อาหารเจ วีแกน อฤณ",cat:"general",sub:"อาหารเจ/วีแกน",addr:null,tel:null,hours:null,price:null,pmax:null,desc:null},
  {id:3,name:"ไข่หมึกผัดกระเพรา",cat:"order",sub:"อาหารตามสั่ง",addr:null,tel:null,hours:null,price:null,pmax:null,desc:null},
  {id:4,name:"ลานนา วอเตอร์ไซด์ พัทลุง",cat:null,sub:null,addr:null,tel:null,hours:null,price:null,pmax:null,desc:null},
  {id:5,name:"ก๋วยเตี๋ยวเรือพัทลุง",cat:"noodle",sub:"ก๋วยเตี๋ยวเรือ",addr:null,tel:null,hours:null,price:"ต่ำกว่า 100 บาท",pmax:100,desc:"ก๋วยเตี๋ยวเรือสไตล์พัทลุง น้ำตกเข้มข้น เส้นเล็กเนื้อและเส้นหมี่หมู ชามเล็ก 20 บาท ชามใหญ่ 30 บาท (ราคาจากรีวิวปี 2021 อาจเปลี่ยนแล้ว)"},
  {id:6,name:"ก๋วยเตี๋ยว ไม่รู้จบ (Mai Roo Job)",cat:"noodle",sub:"ก๋วยเตี๋ยว/อาหารตามสั่ง",addr:"188 ม.8 เขาเจียก เมืองพัทลุง พัทลุง",tel:"0828854551",hours:null,price:null,pmax:null,desc:"ก๋วยเตี๋ยว อาหารตามสั่ง และเครื่องดื่ม/น้ำผลไม้"},
  {id:7,name:"ขวัญ ก๋วยเตี๋ยวน้ำ",cat:"noodle",sub:"ก๋วยเตี๋ยวน้ำ",addr:null,tel:null,hours:null,price:null,pmax:null,desc:null},
  {id:8,name:"กระเพราไร้น้ำมัน",cat:"order",sub:"อาหารตามสั่ง",addr:null,tel:null,hours:null,price:null,pmax:null,desc:null}
];

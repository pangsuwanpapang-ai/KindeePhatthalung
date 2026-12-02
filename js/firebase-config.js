// ===== ค่าเชื่อมต่อ Firebase (ระบบสมาชิก + รีวิว) =====
// วิธีได้ค่า: Firebase Console → Project settings → Your apps → Web app → SDK setup and configuration → Config
// ค่าพวกนี้เปิดเผยได้ (ไม่ใช่รหัสลับ) ความปลอดภัยอยู่ที่ Firestore rules ในไฟล์ firebase/firestore.rules
// ถ้าเป็น null: ระบบสมาชิกและรีวิวจะปิดไว้ แต่เว็บยังดูได้ปกติ

window.FIREBASE_CONFIG = null;

/* ตัวอย่าง:
window.FIREBASE_CONFIG = {
  apiKey: "AIza...",
  authDomain: "kindee-xxxx.firebaseapp.com",
  projectId: "kindee-xxxx",
  storageBucket: "kindee-xxxx.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef"
};
*/

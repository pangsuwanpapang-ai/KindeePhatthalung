// ===== app.js: เริ่มต้นเว็บ (โหลดท้ายสุด) =====

renderFooter();
chatMount();
route();
initFirebase();

// กด / เพื่อไปค้นหา
addEventListener("keydown", e => {
  if (e.key == "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
    e.preventDefault();
    if (ROUTE.name != "explore") go("explore");
    setTimeout(() => { const q = $("#exq"); if (q) q.focus() }, 50);
  }
  if (e.key == "Escape" && $("#chat").classList.contains("on")) chatToggle();
});

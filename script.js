// ما تحتاج تعدل هذا الملف — أضف أعمالك في works.js
(function () {
  var grid = document.getElementById("grid");
  var list = window.WORKS || [];

  // خلفية الواجهة = أول صورة
  var firstPhoto = list.find(function (w) { return w.type === "photo"; });
  if (firstPhoto) document.getElementById("heroBg").style.backgroundImage = "url('" + firstPhoto.src + "')";

  list.forEach(function (w, i) {
    var el = document.createElement("div");
    el.className = "item";
    el.dataset.type = w.type; el.dataset.cat = w.cat || "";
    el.dataset.index = i;
    if (w.type === "video") {
      el.innerHTML =
        '<video src="' + w.src + '" muted loop playsinline preload="metadata"' +
        (w.poster ? ' poster="' + w.poster + '"' : "") + "></video>" +
        '<span class="play">▶ فيديو</span>';
      var v = el.querySelector("video");
      el.addEventListener("mouseenter", function () { v.play().catch(function () {}); });
      el.addEventListener("mouseleave", function () { v.pause(); });
    } else {
      el.innerHTML = '<img src="' + w.src + '" alt="' + (w.title || "") + '" loading="lazy" />';
    }
    if (w.title) el.innerHTML += '<div class="cap">' + w.title + "</div>";
    el.addEventListener("click", function () { openLB(i); });
    grid.appendChild(el);
  });

  // ظهور تدريجي
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("show"); io.unobserve(e.target); } });
  }, { threshold: 0.1 });
  grid.querySelectorAll(".item").forEach(function (el) { io.observe(el); });

  // الفلاتر
  var current = "all";
  document.getElementById("filters").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    document.querySelectorAll("#filters button").forEach(function (x) { x.classList.remove("active"); });
    b.classList.add("active");
    current = b.dataset.filter;
    grid.querySelectorAll(".item").forEach(function (el) {
      el.classList.toggle("hidden", current !== "all" && el.dataset.type !== current && el.dataset.cat !== current);
    });
  });

  // Lightbox
  var lb = document.getElementById("lightbox"), stage = document.getElementById("lbStage"),
      cap = document.getElementById("lbCaption"), idx = 0;
  function visible() {
    return list.map(function (_, i) { return i; })
      .filter(function (i) { return current === "all" || list[i].type === current || list[i].cat === current; });
  }
  function openLB(i) {
    idx = i;
    var w = list[i];
    stage.innerHTML = w.type === "video"
      ? '<video src="' + w.src + '" controls autoplay playsinline></video>'
      : '<img src="' + w.src + '" alt="" />';
    cap.textContent = w.title || "";
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeLB() { lb.classList.remove("open"); stage.innerHTML = ""; document.body.style.overflow = ""; }
  function step(d) {
    var v = visible(), p = v.indexOf(idx);
    openLB(v[(p + d + v.length) % v.length]);
  }
  document.getElementById("lbClose").onclick = closeLB;
  document.getElementById("lbNext").onclick = function () { step(1); };
  document.getElementById("lbPrev").onclick = function () { step(-1); };
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLB(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLB();
    if (e.key === "ArrowLeft") step(1);
    if (e.key === "ArrowRight") step(-1);
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();

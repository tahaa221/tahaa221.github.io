// ما تحتاج تعدل هذا الملف — أضف أعمالك في works.js
(function () {
  var CATS = {
    tv:      { name: "برامج ولقاءات", desc: "حوارات تلفزيونية، بودكاست، وتغطيات" },
    wedding: { name: "أعراس",          desc: "خطوبة، زفاف، وتفاصيل يومكم" },
    social:  { name: "سوشيال ميديا",   desc: "ريلز، إعلانات، ومحتوى للصفحات" }
  };
  var list = window.WORKS || [];
  var $ = function (id) { return document.getElementById(id); };
  var grid = $("grid");
  var current = "all";

  // ---------- Nav ----------
  var nav = $("nav");
  function onScroll() { nav.classList.toggle("solid", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // ---------- Hero slideshow ----------
  var heroes = list.filter(function (w) { return w.hero; });
  if (!heroes.length) heroes = list.filter(function (w) { return w.type === "photo"; }).slice(0, 5);
  var slidesEl = $("slides"), bars = $("heroBars"), slides = [], si = 0, timer;
  heroes.forEach(function (w, i) {
    var s = document.createElement("div");
    s.className = "slide";
    s.style.backgroundImage = "url('" + w.src + "')";
    slidesEl.appendChild(s); slides.push(s);
    var b = document.createElement("i");
    b.onclick = function () { show(i); };
    bars.appendChild(b);
  });
  function show(i) {
    if (!slides.length) return;
    slides[si].classList.remove("on"); bars.children[si].classList.remove("on");
    si = (i + slides.length) % slides.length;
    void bars.children[si].offsetWidth;
    slides[si].classList.add("on"); bars.children[si].classList.add("on");
    clearTimeout(timer); timer = setTimeout(function () { show(si + 1); }, 5500);
  }
  if (slides.length) { slides[0].classList.add("on"); bars.children[0].classList.add("on"); timer = setTimeout(function () { show(1); }, 5500); }
  if (slides.length < 2) bars.style.display = "none";

  // ---------- Service cards ----------
  var cards = $("cards");
  Object.keys(CATS).forEach(function (key, n) {
    var items = list.filter(function (w) { return w.cat === key; });
    if (!items.length) return;
    var cover = items.filter(function (w) { return w.cover; })[0] || items[0];
    var c = document.createElement("a");
    c.className = "card reveal"; c.href = "#works";
    c.innerHTML = '<img src="' + cover.src + '" alt="" loading="lazy" />' +
      '<div class="card-body"><small>0' + (n + 1) + " · " + items.length + " عمل</small>" +
      "<h3>" + CATS[key].name + "</h3><span>" + CATS[key].desc + "</span></div>";
    c.addEventListener("click", function () { setFilter(key); });
    cards.appendChild(c);
  });

  // ---------- Filters ----------
  var filters = $("filters");
  function addBtn(key, label, count) {
    var b = document.createElement("button");
    b.dataset.filter = key;
    b.innerHTML = label + "<sup>" + count + "</sup>";
    b.onclick = function () { setFilter(key); };
    filters.appendChild(b);
  }
  addBtn("all", "الكل", list.length);
  Object.keys(CATS).forEach(function (key) {
    var n = list.filter(function (w) { return w.cat === key; }).length;
    if (n) addBtn(key, CATS[key].name, n);
  });
  function match(w) { return current === "all" || w.cat === current || w.type === current; }
  function setFilter(key) {
    current = key;
    [].forEach.call(filters.children, function (b) { b.classList.toggle("active", b.dataset.filter === key); });
    grid.classList.add("fade");
    setTimeout(function () {
      [].forEach.call(grid.children, function (el) { el.classList.toggle("hidden", !match(list[+el.dataset.index])); });
      grid.classList.remove("fade");
    }, 280);
  }
  filters.firstChild.classList.add("active");

  // ---------- Gallery ----------
  list.forEach(function (w, i) {
    var el = document.createElement("figure");
    el.className = "item";
    el.dataset.index = i;
    var label = (CATS[w.cat] || {}).name || "";
    el.innerHTML = "<i></i>" +
      (w.type === "video"
        ? '<video src="' + w.src + '" muted loop playsinline preload="metadata"></video>'
        : '<img src="' + w.src + '" alt="' + (w.title || "") + '" loading="lazy" />') +
      '<figcaption class="cap"><small>' + label + "</small><b>" + (w.title || "") + "</b></figcaption>";
    var media = el.querySelector("img, video");
    function sized(wd, ht) {
      if (wd && ht) el.style.setProperty("--r", (wd / ht).toFixed(3));
      el.classList.add("ok");
    }
    if (w.type === "video") {
      media.addEventListener("loadedmetadata", function () { sized(media.videoWidth, media.videoHeight); });
      el.addEventListener("mouseenter", function () { media.play().catch(function () {}); });
      el.addEventListener("mouseleave", function () { media.pause(); });
    } else if (media.complete && media.naturalWidth) {
      sized(media.naturalWidth, media.naturalHeight);
    } else {
      media.addEventListener("load", function () { sized(media.naturalWidth, media.naturalHeight); });
    }
    el.addEventListener("click", function () { openLB(i); });
    grid.appendChild(el);
  });

  // ---------- About ----------
  var aboutPick = list.filter(function (w) { return w.about; })[0] || heroes[1] || list[0];
  if (aboutPick) $("aboutImg").style.backgroundImage = "url('" + aboutPick.src + "')";
  var countOf = function (k) { return list.filter(function (w) { return w.cat === k; }).length; };
  var stats = [[list.length, "عمل منشور"], [countOf("tv"), "برنامج ولقاء"], [countOf("wedding"), "لقطة أعراس"]];
  $("stats").innerHTML = stats.map(function (s) { return "<div><b>" + s[0] + "</b><span>" + s[1] + "</span></div>"; }).join("");

  // ---------- Reveal on scroll ----------
  document.querySelectorAll(".head, .about-text, .about-img, .contact > *").forEach(function (el) { el.classList.add("reveal"); });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  // ---------- Lightbox ----------
  var lb = $("lightbox"), stage = $("lbStage"), idx = 0;
  function visible() {
    return list.map(function (_, i) { return i; }).filter(function (i) { return match(list[i]); });
  }
  function openLB(i) {
    idx = i;
    var w = list[i], v = visible();
    stage.innerHTML = w.type === "video"
      ? '<video src="' + w.src + '" controls autoplay playsinline></video>'
      : '<img src="' + w.src + '" alt="" />';
    $("lbCount").textContent = (v.indexOf(i) + 1) + " / " + v.length;
    $("lbCaption").innerHTML = "<small>" + ((CATS[w.cat] || {}).name || "") + "</small>" + (w.title || "");
    lb.classList.add("open"); lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    var nx = list[v[(v.indexOf(i) + 1) % v.length]];
    if (nx && nx.type !== "video") new Image().src = nx.src;
  }
  function closeLB() {
    lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    setTimeout(function () { if (!lb.classList.contains("open")) stage.innerHTML = ""; }, 350);
  }
  function step(d) { var v = visible(), p = v.indexOf(idx); openLB(v[(p + d + v.length) % v.length]); }
  $("lbClose").onclick = closeLB;
  $("lbNext").onclick = function () { step(1); };
  $("lbPrev").onclick = function () { step(-1); };
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target === stage) closeLB(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLB();
    if (e.key === "ArrowLeft") step(1);
    if (e.key === "ArrowRight") step(-1);
  });
  var tx = null, ty = null;
  lb.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx > 0 ? 1 : -1);
    else if (dy > 90) closeLB();
    tx = null;
  });

  $("year").textContent = new Date().getFullYear();
})();

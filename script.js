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
  var bar = $("scrollBar");
  function onScroll() {
    nav.classList.toggle("solid", window.scrollY > 40);
    var max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? scrollY / max : 0) + ")";
  }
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
    crRefilter();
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
      if (wd && ht) { el.style.setProperty("--r", (wd / ht).toFixed(3)); el.classList.toggle("reel", wd / ht < 0.7); }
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

  // ضربات النيون ترسم نفسها لمن تبين
  var sio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("drawn"); sio.unobserve(e.target); } });
  }, { threshold: 0.3 });
  document.querySelectorAll(".stroke").forEach(function (el) { sio.observe(el); });

  // ---------- Carousel ----------
  var crSec = $("works"), carousel = $("carousel"), track = $("crTrack"), thumbs = $("crThumbs");
  var crSlides = [], crThumbEls = [], crList = [], crPos = 0, crTimer = null, crAuto = true;
  var AUTO_MS = 5000;

  list.forEach(function (w, i) {
    var s = document.createElement("div");
    s.className = "cr-slide";
    s.innerHTML = '<img alt="' + (w.title || "") + '" draggable="false" /><span class="reel-tag">REELS</span>';
    s.dataset.r = 1.5;
    s.addEventListener("click", function () {
      var p = crList.indexOf(i);
      if (p === crPos) openLB(i); else crGo(p, true);
    });
    track.appendChild(s); crSlides.push(s);

    var t = document.createElement("button");
    t.className = "cr-thumb";
    t.setAttribute("aria-label", w.title || "");
    t.addEventListener("click", function () { crGo(crList.indexOf(i), true); });
    thumbs.appendChild(t); crThumbEls.push(t);
  });

  function crLoad(i) {
    var s = crSlides[i], w = list[i];
    if (s.dataset.loaded) return;
    s.dataset.loaded = 1;
    var img = s.querySelector("img");
    img.onload = function () {
      s.dataset.r = img.naturalWidth / img.naturalHeight;
      s.classList.toggle("reel", s.dataset.r < 0.7);
      s.classList.add("ok");
      crLayout();
    };
    img.src = w.src;
  }
  // كل سلايد ياخذ قياس صورته بالضبط — بدون قص وبدون فراغات
  function crSize(s) {
    var W = carousel.clientWidth, H = carousel.clientHeight, r = +s.dataset.r;
    var maxW = W * (W < 700 ? 0.82 : 0.62), h = H, w = h * r;
    if (w > maxW) { w = maxW; h = w / r; }
    s.style.width = w + "px"; s.style.height = h + "px";
    return w;
  }
  function crLayout() {
    var n = crList.length, gap = carousel.clientWidth < 700 ? 14 : 28;
    var SC = [1, 0.82, 0.68, 0.56];
    var byD = {};
    crSlides.forEach(function (s, i) {
      var p = crList.indexOf(i);
      if (p < 0) { s.style.display = "none"; return; }
      s.style.display = "";
      var d = p - crPos;
      if (d > n / 2) d -= n; if (d < -n / 2) d += n;          // أقصر طريق (دائري)
      if (Math.abs(d) <= 3) crLoad(i);
      byD[d] = { s: s, w: crSize(s) };
      s._d = d;
    });
    // نرصف الصور جنب بعض حسب عرض كل وحدة
    var off = {}; off[0] = 0;
    [1, -1].forEach(function (dir) {
      var edge = byD[0] ? byD[0].w / 2 : 0;
      for (var k = 1; k <= 3; k++) {
        var it = byD[k * dir]; if (!it) break;
        var ww = it.w * SC[k];
        off[k * dir] = dir * (edge + gap + ww / 2);
        edge += gap + ww;
      }
    });
    crSlides.forEach(function (s) {
      if (s.style.display === "none") return;
      var d = s._d, ad = Math.abs(d);
      var x = ad <= 3 ? -off[d] : (d > 0 ? -1 : 1) * carousel.clientWidth;
      s.style.transform = "translate(-50%, -50%) translateX(" + x + "px) scale(" + (SC[ad] || 0.5) + ")";
      s.style.opacity = ad > 2 ? 0 : ad === 2 ? 0.3 : ad === 1 ? 0.6 : 1;
      s.style.zIndex = 10 - ad;
      s.style.pointerEvents = ad > 2 ? "none" : "";
      s.classList.toggle("active", ad === 0);
    });
    crThumbEls.forEach(function (t, i) {
      var p = crList.indexOf(i);
      t.style.display = p < 0 ? "none" : "";
      t.classList.toggle("active", p === crPos);
    });
    var cur = crList[crPos], w = list[cur];
    if (w) {
      $("crTitle").textContent = w.title || "";
      $("crCat").textContent = (CATS[w.cat] || {}).name || "";
      $("crCount").textContent = String(crPos + 1).padStart(2, "0") + " / " + String(crList.length).padStart(2, "0");
      var at = crThumbEls[cur];
      if (at && !at.style.backgroundImage) at.style.backgroundImage = "url('" + w.src + "')";
      if (at) {
        var ar = at.getBoundingClientRect(), tr = thumbs.getBoundingClientRect();
        thumbs.scrollBy({ left: (ar.left + ar.width / 2) - (tr.left + tr.width / 2), behavior: "smooth" });
      }
    }
  }
  function crGo(p, user) {
    if (!crList.length) return;
    crPos = (p + crList.length) % crList.length;
    if (user) crAuto = false;
    crLayout(); crKick();
  }
  function crKick() {
    clearTimeout(crTimer);
    var bar = $("crBar");
    bar.style.transition = "none"; bar.style.transform = "scaleX(0)";
    if (!crAuto) { bar.parentNode.style.visibility = "hidden"; return; }
    void bar.offsetWidth;
    bar.style.transition = "transform " + AUTO_MS + "ms linear"; bar.style.transform = "scaleX(1)";
    crTimer = setTimeout(function () { crGo(crPos + 1); }, AUTO_MS);
  }
  function crRefilter() {
    crList = list.map(function (_, i) { return i; }).filter(function (i) { return match(list[i]); });
    crPos = 0;
    carousel.classList.add("switch");
    setTimeout(function () { carousel.classList.remove("switch"); }, 400);
    crLayout(); crKick();
  }
  // الصور المصغرة تنحمل لما توصلها
  var thumbIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var i = crThumbEls.indexOf(e.target);
      e.target.style.backgroundImage = "url('" + list[i].src + "')";
      thumbIO.unobserve(e.target);
    });
  }, { root: thumbs, rootMargin: "0px 300px" });
  crThumbEls.forEach(function (t) { thumbIO.observe(t); });

  $("crNext").onclick = function () { crGo(crPos + 1, true); };
  $("crPrev").onclick = function () { crGo(crPos - 1, true); };
  carousel.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") crGo(crPos + 1, true);
    if (e.key === "ArrowRight") crGo(crPos - 1, true);
  });
  // سحب بالماوس أو الإصبع
  var dragX = null, dragY = null, moved = false;
  carousel.addEventListener("pointerdown", function (e) { dragX = e.clientX; dragY = e.clientY; moved = false; });
  window.addEventListener("pointerup", function (e) {
    if (dragX === null) return;
    var dx = e.clientX - dragX, dy = e.clientY - dragY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { moved = true; crGo(crPos + (dx > 0 ? 1 : -1), true); }
    dragX = null;
  });
  carousel.addEventListener("click", function (e) { if (moved) { e.stopPropagation(); moved = false; } }, true);
  carousel.addEventListener("mouseenter", function () { if (crAuto) clearTimeout(crTimer); });
  carousel.addEventListener("mouseleave", function () { if (crAuto) crKick(); });
  window.addEventListener("resize", crLayout);
  // يبدي التشغيل التلقائي بس لما توصل للقسم
  new IntersectionObserver(function (es) {
    if (es[0].isIntersecting && crAuto) crKick(); else clearTimeout(crTimer);
  }, { threshold: 0.4 }).observe(carousel);
  crList = list.map(function (_, i) { return i; });
  crLayout();

  // عرض كشبكة / كاروسيل
  $("viewToggle").onclick = function () {
    var g = crSec.classList.toggle("grid-view");
    this.textContent = g ? "رجوع لعرض الكاروسيل" : "عرض كل الأعمال كشبكة";
    if (g) { crAuto = false; clearTimeout(crTimer); grid.scrollIntoView({ behavior: "smooth", block: "start" }); }
    else carousel.scrollIntoView({ behavior: "smooth", block: "center" });
  };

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
      : '<img src="' + w.src + '" alt="" onload="this.classList.toggle(\'reel\', this.naturalWidth / this.naturalHeight < 0.7)" />';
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

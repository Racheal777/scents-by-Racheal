/* ================================================================
   Scents by Racheal — app logic (vanilla JS, no build step)
   ================================================================ */
(function () {
  "use strict";

  var PRODUCTS = window.PRODUCTS || [];
  var WA_NUMBER = "233542802959";
  var PAGE_SIZE = 8;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function genderNoun(g) { return g === "him" ? "Men" : g === "her" ? "Women" : "Unisex"; }

  /* ---- image fallback (keeps layout tidy if a photo is missing) ---- */
  window.__sbr_imgFail = function (img) {
    img.onerror = null;
    var ph = document.createElement("div");
    ph.className = "ph";
    ph.textContent = img.getAttribute("data-name") || "Scents by Racheal";
    if (img.parentNode) img.parentNode.replaceChild(ph, img);
  };
  function imgTag(src, alt, name) {
    return '<img src="' + src + '" alt="' + esc(alt) + '" data-name="' + esc(name) +
      '" loading="lazy" onerror="window.__sbr_imgFail(this)">';
  }
  function productImages(p) {
    if (p.images && p.images.length) return p.images;
    return ["images/" + p.id + "-bottle.jpg"];
  }

  /* ---- WhatsApp ---- */
  function waOrderLink(p) {
    var t = "Hey, I would like to order " + p.name + " (" + p.size + " " + p.type +
      ") for GHS " + p.price + ". Is it still available?";
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(t);
  }
  function waQuestionLink() {
    return "https://wa.me/" + WA_NUMBER + "?text=" +
      encodeURIComponent("Hey, I have a question about your perfumes.");
  }
  var chatIcon =
    '<svg class="wa-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-5 4V5a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  var heartIcon =
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">' +
    '<path d="M12 20s-7-4.4-9.2-8.6C1.3 8.4 2.6 5.5 5.4 5.1c1.8-.3 3.4.7 4.1 2 .7-1.3 2.3-2.3 4.1-2 2.8.4 4.1 3.3 2.6 6.3C19 15.6 12 20 12 20z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';

  /* ---- toast ---- */
  var toastEl = $("#toast");
  var toastTimer;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    requestAnimationFrame(function () { toastEl.classList.add("show"); });
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove("show");
      window.setTimeout(function () { toastEl.hidden = true; }, 300);
    }, 2600);
  }

  /* ================================================================ Shop */
  var grid = $("#productGrid");
  var emptyState = $("#emptyState");
  var searchInput = $("#searchInput");
  var chipsWrap = $("#filterChips");
  var resultCount = $("#resultCount");
  var pagination = $("#pagination");
  var activeFilter = "all";
  var currentPage = 1;

  function cardHTML(p) {
    var imgs = productImages(p);
    var dots = imgs.length > 1
      ? '<span class="card-dots">' + imgs.map(function (_, i) {
          return "<i" + (i === 0 ? ' class="on"' : "") + "></i>"; }).join("") + "</span>"
      : "";
    return '<article class="card reveal">' +
      '<a class="card-link" href="#/perfume/' + p.id + '" aria-label="' +
        esc(p.name + ", " + p.genderLabel + ", GHS " + p.price) + '">' +
        '<span class="card-media">' + imgTag(imgs[0], p.name + " perfume", p.name) + dots + "</span>" +
        '<span class="card-brand">' + esc(p.brand) + "</span>" +
        '<span class="card-name">' + esc(p.name) + "</span>" +
        '<span class="card-price">GHS ' + p.price + "</span>" +
      "</a>" +
      '<button class="card-heart" type="button" data-wish="' + esc(p.name) +
        '" aria-label="' + esc("Save " + p.name + " to wishlist") + '">' + heartIcon + "</button>" +
      "</article>";
  }

  function matchesFilter(p) {
    if (activeFilter === "all") return true;
    if (activeFilter === "him" || activeFilter === "her" || activeFilter === "unisex") return p.gender === activeFilter;
    return p.smell === activeFilter;
  }
  function matchesSearch(p, q) {
    if (!q) return true;
    var hay = [p.name, p.brand, p.mood, p.genderLabel, p.gender, p.smell, p.keyNotes,
      p.searchNotes, p.family, p.bestFor, p.tagline].join(" ").toLowerCase();
    return q.toLowerCase().split(/\s+/).every(function (t) { return hay.indexOf(t) !== -1; });
  }

  function renderGrid() {
    var q = searchInput.value.trim();
    var list = PRODUCTS.filter(function (p) { return matchesFilter(p) && matchesSearch(p, q); });

    if (list.length === 0) {
      grid.innerHTML = "";
      pagination.hidden = true;
      resultCount.textContent = "";
      emptyState.hidden = false;
      emptyState.innerHTML =
        "<h3>Hmm, nothing for &ldquo;" + esc(q) + "&rdquo;</h3>" +
        "<p>No stress. Answer 3 tiny questions and I'll pick the right one for you.</p>" +
        '<div class="empty-actions">' +
        '<button class="btn btn-dark" type="button" data-open-quiz>Find my scent</button>' +
        '<button class="btn btn-outline" type="button" id="seeAllBtn">See all scents</button></div>';
      return;
    }

    emptyState.hidden = true; emptyState.innerHTML = "";
    resultCount.textContent = list.length + (list.length === 1 ? " scent" : " scents");

    var totalPages = Math.ceil(list.length / PAGE_SIZE);
    if (currentPage > totalPages) currentPage = 1;
    var slice = list.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    grid.innerHTML = slice.map(cardHTML).join("");
    revealCards(grid);
    renderPagination(totalPages);
  }

  function renderPagination(totalPages) {
    if (totalPages <= 1) { pagination.hidden = true; pagination.innerHTML = ""; return; }
    pagination.hidden = false;
    var html = '<button class="page-btn" type="button" data-page="' + (currentPage - 1) +
      '"' + (currentPage === 1 ? " disabled" : "") + ' aria-label="Previous page">‹</button>';
    for (var i = 1; i <= totalPages; i++) {
      html += '<button class="page-btn' + (i === currentPage ? " is-active" : "") +
        '" type="button" data-page="' + i + '"' + (i === currentPage ? ' aria-current="page"' : "") + ">" + i + "</button>";
    }
    html += '<button class="page-btn" type="button" data-page="' + (currentPage + 1) +
      '"' + (currentPage === totalPages ? " disabled" : "") + ' aria-label="Next page">›</button>';
    pagination.innerHTML = html;
  }

  function revealCards(container) {
    var cards = [].slice.call(container.querySelectorAll(".reveal"));
    cards.forEach(function (c, i) {
      window.setTimeout(function () { c.classList.add("shown"); }, reduceMotion ? 0 : 50 * i);
    });
  }

  function setFilter(f) {
    activeFilter = f; currentPage = 1;
    [].slice.call(chipsWrap.querySelectorAll(".chip")).forEach(function (c) {
      c.classList.toggle("is-active", c.dataset.filter === f);
    });
    renderGrid();
  }

  searchInput.addEventListener("input", function () { currentPage = 1; renderGrid(); });

  function scrollToShop() {
    var shop = $("#shop");
    if (shop) shop.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  /* ================================================================ Router */
  var homeView = $("#homeView");
  var productView = $("#productView");

  function showHome() {
    productView.hidden = true; productView.innerHTML = "";
    homeView.hidden = false;
    document.title = "Scents by Racheal — Long-lasting perfumes, delivered in Accra";
  }
  function router() {
    var hash = location.hash || "#/";
    var m = hash.match(/^#\/perfume\/(.+)$/);
    if (m) {
      var p = PRODUCTS.filter(function (x) { return x.id === m[1]; })[0];
      if (p) { showProduct(p); return; }
    }
    showHome();
    if (hash === "#shop") scrollToShop(); else window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", router);

  /* ================================================================ Product page */
  var galleryProduct = null, galleryImgs = [], galleryIndex = 0;

  function detailRows(p) {
    var bestFor = (p.details && p.details["Best for"]) || p.bestFor;
    return [["Brand", p.brand], ["For", genderNoun(p.gender)], ["Type", p.type],
      ["Size", p.size], ["Scent family", p.family], ["Best for", bestFor], ["Condition", "Sealed, brand new"]];
  }

  function pdpHTML(p) {
    var imgs = productImages(p);
    var dots = imgs.length > 1
      ? '<span class="gallery-dots" id="galleryDots">' + imgs.map(function (_, i) {
          return "<i" + (i === 0 ? ' class="on"' : "") + "></i>"; }).join("") + "</span>" : "";
    var thumbs = imgs.length > 1
      ? '<div class="thumbs">' + imgs.map(function (src, i) {
          return '<button class="thumb' + (i === 0 ? " is-active" : "") + '" type="button" data-idx="' + i +
            '" aria-label="Photo ' + (i + 1) + '">' + imgTag(src, p.name, p.name) + "</button>"; }).join("") + "</div>" : "";

    var rows = detailRows(p).map(function (r) {
      return '<tr><th scope="row">' + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td></tr>"; }).join("");
    var points = p.points.map(function (pt) { return "<li>" + esc(pt) + "</li>"; }).join("");
    var others = PRODUCTS.filter(function (x) { return x.id !== p.id; });
    var also = others.length
      ? '<section class="also"><h3>You may also love</h3><div class="grid">' + others.map(cardHTML).join("") + "</div></section>" : "";

    return (
      '<a class="back-link" href="#/">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><polyline points="15 5 8 12 15 19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>All scents</a>' +
      '<div class="pdp">' +
        '<div class="gallery">' +
          '<div class="gallery-main" id="galleryMain">' + imgTag(imgs[0], p.name + " perfume", p.name) + dots + "</div>" +
          thumbs +
        "</div>" +
        '<div class="pdp-info">' +
          '<p class="pdp-brand">' + esc(p.brand) + "</p>" +
          '<h1 class="pdp-name">' + esc(p.name) + "</h1>" +
          '<p class="pdp-tagline">' + esc(p.tagline) + "</p>" +
          '<div class="pdp-tags">' +
            '<span class="pill pill-outline">' + esc(p.genderLabel) + "</span>" +
            '<span class="pill pill-grey">' + esc(p.mood) + "</span>" +
            '<span class="pill pill-grey">' + esc(p.bestFor) + "</span>" +
          "</div>" +
          '<div class="pdp-price-row"><span class="pdp-price">GHS ' + p.price + "</span>" +
            '<span class="pdp-stock">' + esc(p.size) + " &middot; Only 1 left</span></div>" +
          '<div class="pdp-actions">' +
            '<a class="btn btn-dark btn-lg" href="' + waOrderLink(p) + '" target="_blank" rel="noopener noreferrer">' + chatIcon + "Order on WhatsApp</a>" +
            '<button class="btn btn-outline" type="button" data-wish="' + esc(p.name) + '">' + heartIcon + "Add to wishlist</button>" +
          "</div>" +
          '<p class="pdp-desc">' + esc(p.description) + "</p>" +
          '<details class="acc" open><summary>About this scent</summary><div class="acc-body"><ul>' + points + "</ul></div></details>" +
          '<details class="acc"><summary>Details</summary><div class="acc-body"><table class="details-table"><tbody>' + rows + "</tbody></table></div></details>" +
        "</div>" +
      "</div>" + also
    );
  }

  function showProduct(p) {
    homeView.hidden = true;
    productView.hidden = false;
    productView.innerHTML = pdpHTML(p);
    galleryProduct = p; galleryImgs = productImages(p); galleryIndex = 0;
    setupSwipe();
    revealCards(productView);
    document.title = p.name + " — Scents by Racheal";
    window.scrollTo(0, 0);
  }

  function setGalleryIndex(i) {
    if (!galleryProduct || galleryImgs.length < 2) return;
    galleryIndex = (i + galleryImgs.length) % galleryImgs.length;
    var main = $("#galleryMain");
    if (main) {
      var dots = '<span class="gallery-dots" id="galleryDots">' + galleryImgs.map(function (_, k) {
        return "<i" + (k === galleryIndex ? ' class="on"' : "") + "></i>"; }).join("") + "</span>";
      main.innerHTML = imgTag(galleryImgs[galleryIndex], galleryProduct.name, galleryProduct.name) + dots;
    }
    [].slice.call(productView.querySelectorAll(".thumb")).forEach(function (t, idx) {
      t.classList.toggle("is-active", idx === galleryIndex);
    });
  }
  function setupSwipe() {
    var main = $("#galleryMain");
    if (!main || galleryImgs.length < 2) return;
    var startX = 0;
    main.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    main.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - startX;
      if (dx > 45) setGalleryIndex(galleryIndex - 1);
      else if (dx < -45) setGalleryIndex(galleryIndex + 1);
    }, { passive: true });
  }

  /* ================================================================ Quiz */
  var overlay = $("#quizOverlay");
  var sheet = $("#quizSheet");
  var quizBody = $("#quizBody");
  var quizBack = $("#quizBack");
  var quizDots = $("#quizDots");
  var lastFocused = null, step = 0, answers = {};

  var QUESTIONS = [
    { key: "who", q: "Who is this perfume for?", options: [
      { v: "man", icon: "M", label: "For a man" },
      { v: "woman", icon: "W", label: "For a woman" },
      { v: "anyone", icon: "A", label: "For anyone" } ] },
    { key: "age", q: "Which age group?", options: [
      { v: "young", icon: "18", label: "Under 25" },
      { v: "mid", icon: "30", label: "25 to 40" },
      { v: "mature", icon: "40", label: "40 and above" } ] },
    { key: "smell", q: "How do you want to smell?", options: [
      { v: "fresh", icon: "F", label: "Fresh & clean" },
      { v: "sweet", icon: "S", label: "Sweet & soft" },
      { v: "bold", icon: "B", label: "Bold & rich" } ] }
  ];
  var SMELL_TEXT = { fresh: "fresh and clean", sweet: "sweet and soft", bold: "bold and rich" };
  var WHO_TEXT = { man: "for him", woman: "for her", anyone: "for anyone" };

  function scoreProducts() {
    var scored = [];
    PRODUCTS.forEach(function (p) {
      var score = 0, excluded = false;
      if (answers.who === "man") {
        if (p.gender === "her") excluded = true;
        else if (p.gender === "him") score += 4; else if (p.gender === "unisex") score += 2;
      } else if (answers.who === "woman") {
        if (p.gender === "him") excluded = true;
        else if (p.gender === "her") score += 4; else if (p.gender === "unisex") score += 2;
      } else { score += (p.gender === "unisex") ? 3 : 1; }
      if (excluded) return;
      if (p.ages.indexOf(answers.age) !== -1) score += 2;
      if (p.smell === answers.smell) score += 4;
      scored.push({ p: p, score: score });
    });
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored;
  }

  function renderDots() {
    var html = "";
    for (var i = 0; i < 3; i++) {
      var cls = "quiz-dot";
      if (step === 3 || i < step) cls += " is-done";
      if (i === step) cls += " is-active";
      html += '<span class="' + cls + '"></span>';
    }
    quizDots.innerHTML = html;
  }

  function renderStep() {
    renderDots();
    quizBack.hidden = (step === 0 || step === 3);
    if (step < 3) {
      var qd = QUESTIONS[step];
      quizBody.innerHTML = '<p class="quiz-q">' + esc(qd.q) + "</p>" +
        qd.options.map(function (o) {
          return '<button class="opt" type="button" data-opt="' + qd.key + '" data-value="' + o.v + '">' +
            '<span class="opt-icon">' + esc(o.icon) + "</span>" +
            '<span class="opt-label">' + esc(o.label) + "</span></button>"; }).join("");
      focusFirst();
    } else { renderResult(); }
  }

  function renderResult() {
    var scored = scoreProducts();
    var top = scored[0], second = scored[1], p = top.p;
    var reason = "You wanted something " + SMELL_TEXT[answers.smell] + ", " + WHO_TEXT[answers.who] + ". " + p.why;
    var tryHtml = (second && second.score > 0)
      ? '<p class="result-try">Or try <button type="button" data-ortry="' + second.p.id + '">' + esc(second.p.name) + "</button></p>" : "";
    quizBody.innerHTML = '<div class="result">' +
      '<p class="result-label">Your perfect match</p>' +
      '<div class="result-media">' + imgTag(productImages(p)[0], p.name, p.name) + "</div>" +
      '<h3 class="result-name">' + esc(p.name) + "</h3>" +
      '<p class="result-meta">' + esc(p.genderLabel) + " &middot; GHS " + p.price + "</p>" +
      '<p class="result-reason">' + esc(reason) + "</p>" +
      '<div class="result-actions">' +
        '<a class="btn btn-dark" href="' + waOrderLink(p) + '" target="_blank" rel="noopener noreferrer">' + chatIcon + "Order on WhatsApp</a>" +
        '<button class="btn btn-outline" type="button" data-seefull="' + p.id + '">See full details</button></div>' +
      tryHtml +
      '<button class="result-restart" type="button" data-restart>Start again</button></div>';
    focusFirst();
  }

  function focusFirst() {
    window.setTimeout(function () {
      var f = sheet.querySelector(".opt, .result-actions a, .result-actions button");
      if (f) f.focus();
    }, 60);
  }

  function openQuiz() {
    step = 0; answers = {};
    lastFocused = document.activeElement;
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    renderStep();
    requestAnimationFrame(function () { overlay.classList.add("is-open"); });
    document.addEventListener("keydown", onQuizKey);
  }
  function closeQuiz() {
    overlay.classList.remove("is-open");
    document.removeEventListener("keydown", onQuizKey);
    document.body.style.overflow = "";
    if (reduceMotion) overlay.hidden = true; else window.setTimeout(function () { overlay.hidden = true; }, 360);
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }
  function onQuizKey(e) {
    if (e.key === "Escape") { closeQuiz(); return; }
    if (e.key === "Tab") {
      var f = [].slice.call(sheet.querySelectorAll('button, a[href], input, [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) { return el.offsetParent !== null && !el.hidden; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  /* ================================================================ Delegated clicks */
  document.addEventListener("click", function (e) {
    var t = e.target;

    var wish = t.closest("[data-wish]");
    if (wish) { showToast("Wishlist is coming soon \u2661  Order on WhatsApp for now."); return; }

    if (t.closest("[data-open-quiz]")) { openQuiz(); return; }
    if (t.closest("[data-close-quiz]")) { closeQuiz(); return; }

    var shop = t.closest("[data-shop-link]");
    if (shop) { e.preventDefault(); if (location.hash === "#shop") scrollToShop(); else location.hash = "#shop"; return; }

    var chip = t.closest(".chip");
    if (chip) { setFilter(chip.dataset.filter); return; }

    if (t.closest("#seeAllBtn")) { searchInput.value = ""; setFilter("all"); scrollToShop(); return; }

    var page = t.closest(".page-btn");
    if (page && !page.disabled) { currentPage = parseInt(page.dataset.page, 10); renderGrid(); scrollToShop(); return; }

    var thumb = t.closest(".thumb");
    if (thumb) { setGalleryIndex(parseInt(thumb.dataset.idx, 10)); return; }

    var opt = t.closest(".opt");
    if (opt) { answers[opt.dataset.opt] = opt.dataset.value; step = (step < 2) ? step + 1 : 3; renderStep(); return; }

    if (t.closest("#quizBack")) { if (step === 3) step = 2; else if (step > 0) step--; renderStep(); return; }
    if (t.closest("[data-restart]")) { step = 0; answers = {}; renderStep(); return; }

    var sf = t.closest("[data-seefull]");
    if (sf) { closeQuiz(); location.hash = "#/perfume/" + sf.dataset.seefull; return; }
    var ot = t.closest("[data-ortry]");
    if (ot) { closeQuiz(); location.hash = "#/perfume/" + ot.dataset.ortry; return; }
  });

  /* ================================================================ Hero rotator */
  (function () {
    var el = $("#rotatorWord");
    if (!el) return;
    var words = ["confidence.", "a warm hug.", "a first date.", "money."];
    var i = 0;
    window.setInterval(function () {
      i = (i + 1) % words.length;
      if (reduceMotion) { el.textContent = words[i]; return; }
      el.classList.add("anim", "is-out");
      window.setTimeout(function () {
        el.textContent = words[i];
        el.classList.remove("is-out"); el.classList.add("is-in");
        requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove("is-in"); }); });
      }, 400);
    }, 2400);
  })();

  /* ================================================================ Init */
  $("#footerWhatsapp").href = waQuestionLink();
  renderGrid();
  router();
})();

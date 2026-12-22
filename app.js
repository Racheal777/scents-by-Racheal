/* ================================================================
   Scents by Racheal — app logic
   Plain vanilla JS. No framework, no build step.
   ================================================================ */
(function () {
  "use strict";

  var PRODUCTS = window.PRODUCTS || [];
  var WA_NUMBER = "233542802959";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- tiny helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function genderNoun(g) { return g === "him" ? "Men" : g === "her" ? "Women" : "Unisex"; }

  /* ---------- image placeholder fallback ----------
     Called inline from onerror so it's attached before load. */
  window.__sbr_imgFail = function (img) {
    img.onerror = null;
    var name = img.getAttribute("data-name") || "Scents by Racheal";
    var ph = document.createElement("div");
    ph.className = "ph";
    ph.textContent = name;
    if (img.parentNode) img.parentNode.replaceChild(ph, img);
  };
  function imgTag(src, alt, name, cls) {
    return '<img src="' + src + '" alt="' + escapeHtml(alt) + '" data-name="' +
      escapeHtml(name) + '"' + (cls ? ' class="' + cls + '"' : "") +
      ' onerror="window.__sbr_imgFail(this)">';
  }

  /* ---------- WhatsApp links ---------- */
  function waOrderLink(p) {
    var text = "Hey, I would like to order " + p.name + " (" + p.size + " " + p.type +
      ") for GHS " + p.price + ". Is it still available?";
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
  }
  function waQuestionLink() {
    return "https://wa.me/" + WA_NUMBER + "?text=" +
      encodeURIComponent("Hey, I have a question about your perfumes.");
  }
  var chatIcon =
    '<svg class="wa-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-5 4V5a1 1 0 0 1 1-1z" ' +
    'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';

  /* ================================================================
     Shop: cards, filtering, search
     ================================================================ */
  var grid = $("#productGrid");
  var emptyState = $("#emptyState");
  var searchInput = $("#searchInput");
  var chipsWrap = $("#filterChips");
  var activeFilter = "all";

  function cardHTML(p) {
    return '<button class="card reveal" type="button" data-id="' + p.id +
      '" aria-label="' + escapeHtml(p.name + ", " + p.genderLabel + ", GHS " + p.price) + '">' +
      '<span class="card-media">' +
      imgTag("images/" + p.id + "-bottle.jpg", p.name + " perfume bottle", p.name) +
      '<span class="card-badge">' + escapeHtml(p.badge) + "</span>" +
      "</span>" +
      '<span class="card-gender">' + escapeHtml(p.genderLabel) + "</span>" +
      '<span class="card-name">' + escapeHtml(p.name) + "</span>" +
      '<span class="card-notes">' + escapeHtml(p.keyNotes) + "</span>" +
      '<span class="card-price">GHS ' + p.price + "</span>" +
      "</button>";
  }

  function matchesFilter(p) {
    if (activeFilter === "all") return true;
    if (activeFilter === "him" || activeFilter === "her" || activeFilter === "unisex")
      return p.gender === activeFilter;
    return p.smell === activeFilter; // fresh / sweet / bold
  }
  function matchesSearch(p, q) {
    if (!q) return true;
    var hay = [p.name, p.brand, p.mood, p.genderLabel, p.gender, p.smell,
      p.keyNotes, p.searchNotes, p.family, p.bestFor, p.tagline].join(" ").toLowerCase();
    return q.toLowerCase().split(/\s+/).every(function (t) { return hay.indexOf(t) !== -1; });
  }

  function renderGrid() {
    var q = searchInput.value.trim();
    var list = PRODUCTS.filter(function (p) { return matchesFilter(p) && matchesSearch(p, q); });
    if (list.length === 0) {
      grid.innerHTML = "";
      emptyState.hidden = false;
      emptyState.innerHTML =
        "<h3>Hmm, nothing for &ldquo;" + escapeHtml(q) + "&rdquo;</h3>" +
        "<p>No stress. Answer 3 tiny questions and I'll pick the right one for you.</p>" +
        '<div class="empty-actions">' +
        '<button class="btn btn-dark" type="button" data-open-quiz>Find my scent</button>' +
        '<button class="btn btn-outline" type="button" id="seeAllBtn">See all scents</button>' +
        "</div>";
      return;
    }
    emptyState.hidden = true;
    emptyState.innerHTML = "";
    grid.innerHTML = list.map(cardHTML).join("");
    revealCards(grid);
  }

  function revealCards(container) {
    var cards = [].slice.call(container.querySelectorAll(".reveal"));
    cards.forEach(function (c, i) {
      window.setTimeout(function () { c.classList.add("shown"); }, reduceMotion ? 0 : 55 * i);
    });
  }

  function setFilter(f) {
    activeFilter = f;
    [].slice.call(chipsWrap.querySelectorAll(".chip")).forEach(function (c) {
      c.classList.toggle("is-active", c.dataset.filter === f);
    });
    renderGrid();
  }

  searchInput.addEventListener("input", renderGrid);

  /* ================================================================
     Router / views
     ================================================================ */
  var homeView = $("#homeView");
  var productView = $("#productView");

  function showHome() {
    productView.hidden = true;
    productView.innerHTML = "";
    homeView.hidden = false;
    document.title = "Scents by Racheal — Long-lasting perfumes, delivered in Accra";
  }

  function scrollToShop() {
    var shop = $("#shop");
    if (shop) shop.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  function router() {
    var hash = location.hash || "#/";
    var m = hash.match(/^#\/perfume\/(.+)$/);
    if (m) {
      var p = PRODUCTS.filter(function (x) { return x.id === m[1]; })[0];
      if (p) { showProduct(p); return; }
    }
    showHome();
    if (hash === "#shop") { scrollToShop(); }
    else { window.scrollTo(0, 0); }
  }
  window.addEventListener("hashchange", router);

  /* ================================================================
     Product page
     ================================================================ */
  var galleryProduct = null;
  var galleryIndex = 0;

  function galleryPhotos(p) {
    return [
      { src: "images/" + p.id + "-bottle.jpg", label: "bottle", alt: p.name + " perfume bottle" },
      { src: "images/" + p.id + "-box.jpg", label: "box", alt: p.name + " perfume box" }
    ];
  }

  function detailRows(p) {
    var bestFor = (p.details && p.details["Best for"]) || p.bestFor;
    return [
      ["Brand", p.brand],
      ["For", genderNoun(p.gender)],
      ["Type", p.type],
      ["Size", p.size],
      ["Scent family", p.family],
      ["Best for", bestFor],
      ["Condition", "Sealed, brand new"]
    ];
  }

  function pdpHTML(p) {
    var photos = galleryPhotos(p);
    var thumbs = photos.map(function (ph, i) {
      return '<button class="thumb' + (i === 0 ? " is-active" : "") + '" type="button" data-idx="' +
        i + '" aria-label="Show ' + ph.label + ' photo">' +
        imgTag(ph.src, ph.alt, p.name) + "</button>";
    }).join("");

    var rows = detailRows(p).map(function (r) {
      return "<tr><th scope=\"row\">" + escapeHtml(r[0]) + "</th><td>" + escapeHtml(r[1]) + "</td></tr>";
    }).join("");

    var points = p.points.map(function (pt) { return "<li>" + escapeHtml(pt) + "</li>"; }).join("");

    var others = PRODUCTS.filter(function (x) { return x.id !== p.id; });
    var alsoGrid = others.length
      ? '<section class="also"><h3>You may also love</h3><div class="grid">' +
      others.map(cardHTML).join("") + "</div></section>"
      : "";

    return (
      '<a class="back-link" href="#/">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">' +
      '<polyline points="15 5 8 12 15 19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      "All scents</a>" +
      '<div class="pdp">' +
      '<div class="gallery">' +
      '<div class="gallery-main" id="galleryMain">' + imgTag(photos[0].src, photos[0].alt, p.name) + "</div>" +
      '<div class="thumbs">' + thumbs + "</div>" +
      "</div>" +
      "<div class=\"pdp-info\">" +
      '<p class="pdp-brand">' + escapeHtml(p.brand) + "</p>" +
      '<h1 class="pdp-name">' + escapeHtml(p.name) + "</h1>" +
      '<p class="pdp-tagline">' + escapeHtml(p.tagline) + "</p>" +
      '<div class="pdp-tags">' +
      '<span class="pill pill-dark">' + escapeHtml(p.genderLabel) + "</span>" +
      '<span class="pill pill-grey">' + escapeHtml(p.mood) + "</span>" +
      '<span class="pill pill-grey">' + escapeHtml(p.bestFor) + "</span>" +
      "</div>" +
      '<div class="pdp-price-row">' +
      '<span class="pdp-price">GHS ' + p.price + "</span>" +
      '<span class="pdp-stock">' + escapeHtml(p.size) + " &middot; Only 1 left</span>" +
      "</div>" +
      '<a class="btn btn-dark btn-lg" href="' + waOrderLink(p) + '" target="_blank" rel="noopener noreferrer">' +
      chatIcon + "Order on WhatsApp</a>" +
      '<p class="pdp-desc">' + escapeHtml(p.description) + "</p>" +
      '<div class="about-card"><h3>About this scent</h3><ul>' + points + "</ul></div>" +
      '<div class="details"><h3>Details</h3><table class="details-table"><tbody>' + rows + "</tbody></table></div>" +
      "</div>" +
      "</div>" +
      alsoGrid
    );
  }

  function showProduct(p) {
    homeView.hidden = true;
    productView.hidden = false;
    productView.innerHTML = pdpHTML(p);
    galleryProduct = p;
    galleryIndex = 0;
    setupSwipe();
    revealCards(productView);
    document.title = p.name + " — Scents by Racheal";
    window.scrollTo(0, 0);
  }

  function setGalleryIndex(i) {
    if (!galleryProduct) return;
    var photos = galleryPhotos(galleryProduct);
    galleryIndex = (i + photos.length) % photos.length;
    var main = $("#galleryMain");
    if (main) {
      main.innerHTML = imgTag(photos[galleryIndex].src, photos[galleryIndex].alt, galleryProduct.name);
    }
    [].slice.call(productView.querySelectorAll(".thumb")).forEach(function (t, idx) {
      t.classList.toggle("is-active", idx === galleryIndex);
    });
  }

  function setupSwipe() {
    var main = $("#galleryMain");
    if (!main) return;
    var startX = 0;
    main.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    main.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - startX;
      if (dx > 45) setGalleryIndex(galleryIndex - 1);
      else if (dx < -45) setGalleryIndex(galleryIndex + 1);
    }, { passive: true });
  }

  /* ================================================================
     Quiz
     ================================================================ */
  var overlay = $("#quizOverlay");
  var sheet = $("#quizSheet");
  var quizBody = $("#quizBody");
  var quizBack = $("#quizBack");
  var quizDots = $("#quizDots");
  var lastFocused = null;
  var step = 0;
  var answers = {};

  var QUESTIONS = [
    {
      key: "who", q: "Who is this perfume for?",
      options: [
        { v: "man", icon: "M", label: "For a man", sub: "Myself, my man, dad, brother" },
        { v: "woman", icon: "W", label: "For a woman", sub: "Myself, my babe, mum, sister" },
        { v: "anyone", icon: "A", label: "For anyone", sub: "A gift, or I want to share it" }
      ]
    },
    {
      key: "age", q: "Which age group?",
      options: [
        { v: "young", icon: "18", label: "Under 25", sub: "Fun, playful, trendy" },
        { v: "mid", icon: "30", label: "25 to 40", sub: "Polished, confident" },
        { v: "mature", icon: "40", label: "40 and above", sub: "Classic, rich, grown" }
      ]
    },
    {
      key: "smell", q: "How do you want to smell?",
      options: [
        { v: "fresh", icon: "F", label: "Fresh and clean", sub: "Citrus, airy, just showered" },
        { v: "sweet", icon: "S", label: "Sweet and soft", sub: "Vanilla, caramel, juicy fruit" },
        { v: "bold", icon: "B", label: "Bold and rich", sub: "Oud, amber, gets noticed" }
      ]
    }
  ];

  var SMELL_TEXT = { fresh: "fresh and clean", sweet: "sweet and soft", bold: "bold and rich" };
  var WHO_TEXT = { man: "for him", woman: "for her", anyone: "for anyone" };

  function scoreProducts() {
    var scored = [];
    PRODUCTS.forEach(function (p) {
      var score = 0, excluded = false;
      if (answers.who === "man") {
        if (p.gender === "her") excluded = true;
        else if (p.gender === "him") score += 4;
        else if (p.gender === "unisex") score += 2;
      } else if (answers.who === "woman") {
        if (p.gender === "him") excluded = true;
        else if (p.gender === "her") score += 4;
        else if (p.gender === "unisex") score += 2;
      } else {
        score += (p.gender === "unisex") ? 3 : 1;
      }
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
      if (step > 3 ? false : i < step) cls += " is-done";
      if (i === step) cls += " is-active";
      if (step === 3) cls += " is-done";
      html += '<span class="' + cls + '"></span>';
    }
    quizDots.innerHTML = html;
  }

  function renderStep() {
    renderDots();
    quizBack.hidden = (step === 0 || step === 3);

    if (step < 3) {
      var qd = QUESTIONS[step];
      quizBody.innerHTML =
        '<p class="quiz-q">' + escapeHtml(qd.q) + "</p>" +
        qd.options.map(function (o) {
          return '<button class="opt" type="button" data-opt="' + qd.key + '" data-value="' + o.v + '">' +
            '<span class="opt-icon">' + escapeHtml(o.icon) + "</span>" +
            "<span><span class=\"opt-label\">" + escapeHtml(o.label) + "</span>" +
            '<span class="opt-sub">' + escapeHtml(o.sub) + "</span></span>" +
            "</button>";
        }).join("");
      focusFirst();
    } else {
      renderResult();
    }
  }

  function renderResult() {
    var scored = scoreProducts();
    var top = scored[0];
    var second = scored[1];
    var p = top.p;

    var reason = "You wanted something " + SMELL_TEXT[answers.smell] + ", " +
      WHO_TEXT[answers.who] + ". " + p.why;

    var tryHtml = (second && second.score > 0)
      ? '<p class="result-try">Or try <button type="button" data-ortry="' + second.p.id + '">' +
      escapeHtml(second.p.name) + "</button></p>"
      : "";

    quizBody.innerHTML =
      '<div class="result">' +
      '<p class="result-label">Your perfect match</p>' +
      '<div class="result-media">' + imgTag("images/" + p.id + "-bottle.jpg", p.name, p.name) + "</div>" +
      '<h3 class="result-name">' + escapeHtml(p.name) + "</h3>" +
      '<p class="result-meta">' + escapeHtml(p.genderLabel) + " &middot; GHS " + p.price + "</p>" +
      '<p class="result-reason">' + escapeHtml(reason) + "</p>" +
      '<div class="result-actions">' +
      '<a class="btn btn-dark" href="' + waOrderLink(p) + '" target="_blank" rel="noopener noreferrer">' +
      chatIcon + "Order on WhatsApp</a>" +
      '<button class="btn btn-outline" type="button" data-seefull="' + p.id + '">See full details</button>' +
      "</div>" +
      tryHtml +
      '<button class="result-restart" type="button" data-restart>Start again</button>' +
      "</div>";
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
    var hide = function () { overlay.hidden = true; };
    if (reduceMotion) hide();
    else window.setTimeout(hide, 360);
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  function onQuizKey(e) {
    if (e.key === "Escape") { closeQuiz(); return; }
    if (e.key === "Tab") {
      var focusables = [].slice.call(sheet.querySelectorAll(
        'button, a[href], input, [tabindex]:not([tabindex="-1"])'
      )).filter(function (el) { return el.offsetParent !== null && !el.hidden; });
      if (focusables.length === 0) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  /* ================================================================
     Global click delegation
     ================================================================ */
  document.addEventListener("click", function (e) {
    var t = e.target;

    if (t.closest("[data-open-quiz]")) { openQuiz(); return; }
    if (t.closest("[data-close-quiz]")) { closeQuiz(); return; }

    var card = t.closest(".card[data-id]");
    if (card) { location.hash = "#/perfume/" + card.dataset.id; return; }

    var shop = t.closest("[data-shop-link]");
    if (shop) {
      e.preventDefault();
      if (location.hash === "#shop") scrollToShop();
      else location.hash = "#shop";
      return;
    }

    var chip = t.closest(".chip");
    if (chip) { setFilter(chip.dataset.filter); return; }

    if (t.closest("#seeAllBtn")) { searchInput.value = ""; setFilter("all"); scrollToShop(); return; }

    var thumb = t.closest(".thumb");
    if (thumb) { setGalleryIndex(parseInt(thumb.dataset.idx, 10)); return; }

    var opt = t.closest(".opt");
    if (opt) {
      answers[opt.dataset.opt] = opt.dataset.value;
      if (step < 2) { step++; renderStep(); }
      else { step = 3; renderStep(); }
      return;
    }

    if (t.closest("#quizBack")) {
      if (step === 3) step = 2;        // from result back to last question
      else if (step > 0) step--;       // otherwise one question back
      renderStep();
      return;
    }

    if (t.closest("[data-restart]")) { step = 0; answers = {}; renderStep(); return; }

    var seefull = t.closest("[data-seefull]");
    if (seefull) { closeQuiz(); location.hash = "#/perfume/" + seefull.dataset.seefull; return; }

    var ortry = t.closest("[data-ortry]");
    if (ortry) { closeQuiz(); location.hash = "#/perfume/" + ortry.dataset.ortry; return; }
  });

  /* ================================================================
     Hero rotator
     ================================================================ */
  (function heroRotator() {
    var el = $("#rotatorWord");
    if (!el) return;
    var words = ["confidence.", "a warm hug.", "a first date.", "money."];
    var i = 0;
    function next() {
      i = (i + 1) % words.length;
      if (reduceMotion) { el.textContent = words[i]; return; }
      el.classList.add("anim", "is-out");
      window.setTimeout(function () {
        el.textContent = words[i];
        el.classList.remove("is-out");
        el.classList.add("is-in");
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { el.classList.remove("is-in"); });
        });
      }, 400);
    }
    window.setInterval(next, 2400);
  })();

  /* ================================================================
     Init
     ================================================================ */
  $("#footerWhatsapp").href = waQuestionLink();
  renderGrid();
  router();
})();

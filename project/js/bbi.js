/* BBI Partner Landing Page — interactions & form logic */
(function () {
  "use strict";

  /* =====================================================
     GOOGLE SHEETS INTEGRATION
     Deploy a Google Apps Script Web App that accepts a
     JSON POST and appends a row to your sheet, then paste
     its URL below. While empty, submissions are simulated
     so the page can be fully previewed and tested.
     ===================================================== */
  var SHEETS_WEBAPP_URL = ""; // e.g. "https://script.google.com/macros/s/XXXX/exec"

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- nav scrolled state ---------- */
  var nav = $("#nav");
  window.addEventListener("scroll", function () {
    nav.classList.toggle("scrolled", window.scrollY > 12);
  }, { passive: true });

  /* ---------- scroll reveals ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach(function (el) { io.observe(el); });

  /* ---------- animated counters ---------- */
  var counted = false;
  var statsIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting || counted) return;
      counted = true;
      $$("[data-count]").forEach(function (el) {
        var target = parseInt(el.getAttribute("data-count"), 10);
        var suffix = el.getAttribute("data-suffix") || "";
        var t0 = performance.now(), dur = 1600;
        function tick(t) {
          var p = Math.min((t - t0) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased).toLocaleString("en-IN") + (p === 1 ? suffix : "");
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    });
  }, { threshold: 0.4 });
  var statsRow = $(".stats-row");
  if (statsRow) statsIO.observe(statsRow);

  /* ---------- FAQ accordion ---------- */
  $$(".faq-item").forEach(function (item) {
    var btn = $(".faq-q", item);
    btn.addEventListener("click", function () {
      var open = item.classList.contains("open");
      $$(".faq-item.open").forEach(function (o) {
        o.classList.remove("open");
        $(".faq-q", o).setAttribute("aria-expanded", "false");
      });
      if (!open) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 3200);
  }

  /* ---------- catalogue buttons (no file attached yet) ---------- */
  ["#catalogue-btn", "#footer-catalogue"].forEach(function (sel) {
    var el = $(sel);
    if (el) el.addEventListener("click", function (ev) {
      ev.preventDefault();
      toast("Product catalogue will be available shortly — apply and we'll send it to you.");
    });
  });

  /* ---------- validation helpers ---------- */
  var MOBILE_RE = /^[6-9]\d{9}$/;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function validateField(field) {
    var input = $("input, textarea, select", field);
    if (!input) return true;
    var v = input.value.trim();
    var ok = v.length > 0;
    if (ok && input.type === "tel") ok = MOBILE_RE.test(v.replace(/[\s-]/g, ""));
    if (ok && input.type === "email") ok = EMAIL_RE.test(v);
    field.classList.toggle("invalid", !ok);
    return ok;
  }

  function clearOnInput(field) {
    var input = $("input, textarea, select", field);
    if (input) input.addEventListener("input", function () { field.classList.remove("invalid"); });
  }
  $$(".field").forEach(clearOnInput);

  function validateChips(group) {
    var any = $$("input:checked", group).length > 0;
    group.classList.toggle("invalid", !any);
    return any;
  }
  $$(".chips").forEach(function (group) {
    group.addEventListener("change", function () { group.classList.remove("invalid"); });
  });

  /* ---------- conditional fields ---------- */
  function bindConditional(radioName, matchValue, condId) {
    var cond = $("#" + condId);
    $$('input[name="' + radioName + '"]').forEach(function (r) {
      r.addEventListener("change", function () {
        var show = r.checked && r.value === matchValue;
        if (r.checked) cond.classList.toggle("open", show);
        if (!show) {
          var inp = $("input", cond);
          if (inp) { inp.value = ""; inp.closest(".field").classList.remove("invalid"); }
        }
      });
    });
  }
  bindConditional("businessType", "Other", "cond-other-type");
  bindConditional("distributesSupplements", "Yes", "cond-brands");

  /* ---------- lead form (hero) → prefill main form ---------- */
  var leadForm = $("#lead-form");
  leadForm.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var fields = $$(".field", leadForm);
    var allOk = true;
    fields.forEach(function (f) { if (!validateField(f)) allOk = false; });
    if (!allOk) return;
    $("#f-business").value = $("#lf-business").value;
    $("#f-person").value = $("#lf-person").value;
    $("#f-mobile").value = $("#lf-mobile").value;
    $("#f-city").value = $("#lf-city").value;
    var y = $("#enquiry").getBoundingClientRect().top + window.scrollY - 40;
    window.scrollTo({ top: y, behavior: "smooth" });
    toast("Details carried over — complete your application below.");
    setTimeout(function () { $("#f-email").focus({ preventScroll: true }); }, 700);
  });

  /* ---------- main enquiry form ---------- */
  var form = $("#enquiry-form");
  var submitBtn = $("#submit-btn");
  var submitLabel = $("#submit-label");

  function collectPayload() {
    var data = {};
    $$("input[type=text], input[type=tel], input[type=email], textarea", form).forEach(function (i) {
      data[i.name] = i.value.trim();
    });
    ["businessType", "yearsInBusiness", "retailOutlets", "distributesSupplements"].forEach(function (n) {
      var c = $('input[name="' + n + '"]:checked', form);
      data[n] = c ? c.value : "";
    });
    ["supplyTo", "partnershipInterest", "brandsOfInterest"].forEach(function (n) {
      data[n] = $$('input[name="' + n + '"]:checked', form).map(function (c) { return c.value; }).join(", ");
    });
    data.submittedAt = new Date().toISOString();
    data.source = "BBI Partner Landing Page";
    return data;
  }

  function validateForm() {
    var firstBad = null;
    $$(".field", form).forEach(function (f) {
      var input = $("input, textarea", f);
      if (!input) return;
      // optional: notes, and conditionals when hidden
      if (input.id === "f-notes") return;
      var cond = f.closest(".conditional");
      if (cond && !cond.classList.contains("open")) return;
      if (!validateField(f) && !firstBad) firstBad = f;
    });
    $$(".chips[data-required]", form).forEach(function (g) {
      if (!validateChips(g) && !firstBad) firstBad = g;
    });
    if (firstBad) {
      var y = firstBad.getBoundingClientRect().top + window.scrollY - 140;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
    return !firstBad;
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (!validateForm()) return;

    submitBtn.disabled = true;
    submitLabel.textContent = "Submitting…";
    var spin = document.createElement("span");
    spin.className = "spinner";
    submitBtn.insertBefore(spin, submitLabel);

    var payload = collectPayload();

    var send;
    if (SHEETS_WEBAPP_URL) {
      send = fetch(SHEETS_WEBAPP_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
    } else {
      send = new Promise(function (res) { setTimeout(res, 1400); }); // simulated
    }

    send.then(function () {
      var ref = "BBI-2026-" + String(Math.floor(1000 + Math.random() * 9000));
      $("#success-ref").textContent = "REF " + ref;
      form.style.display = "none";
      $("#success-card").classList.add("visible");
      var y = $(".form-shell").getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: y, behavior: "smooth" });
    }).catch(function () {
      toast("Something went wrong — please try again.");
    }).finally(function () {
      submitBtn.disabled = false;
      submitLabel.textContent = "Submit Partnership Enquiry";
      if (spin.parentNode) spin.parentNode.removeChild(spin);
    });
  });
})();

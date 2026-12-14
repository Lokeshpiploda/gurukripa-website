/* =========================================================
   Gurukripa Infrastructure — main.js (vanilla, no dependencies)
   ========================================================= */
(function () {
  "use strict";

  /* ---- Configuration ---------------------------------------------------
     WHATSAPP_NUMBER: international format, digits only.
     Formspree: replace YOUR_FORM_ID in index.html (form action) with your
     real Formspree form ID. Until then, "Send Email Inquiry" falls back to
     opening the visitor's email app via mailto:.                          */
  var WHATSAPP_NUMBER = "919468575803";
  var FALLBACK_EMAIL = "info@gurukripainfrastructure.com";

  document.documentElement.classList.remove("no-js");

  /* ---- Sticky header shadow ---- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Mobile nav ---- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("primary-nav");
  function setNav(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("open", open);
  }
  if (toggle) {
    toggle.addEventListener("click", function () {
      setNav(toggle.getAttribute("aria-expanded") !== "true");
    });
  }
  if (nav) {
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setNav(false);
  });

  /* ---- Active nav link on scroll ---- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
  var sections = links
    .map(function (l) { return document.querySelector(l.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = "#" + entry.target.id;
        links.forEach(function (l) {
          l.classList.toggle("active", l.getAttribute("href") === id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---- Reveal on scroll ---- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var ro = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---- Inquiry form ---- */
  var form = document.getElementById("inquiry-form");
  if (!form) return;

  var status = document.getElementById("form-status");
  var btnWa = document.getElementById("btn-whatsapp");
  var btnEmail = document.getElementById("btn-email");

  function field(name) {
    var el = form.elements[name];
    return el ? String(el.value || "").trim() : "";
  }

  function setStatus(msg, type) {
    status.textContent = msg;
    status.className = "form-status" + (type ? " " + type : "");
  }

  function validate() {
    var ok = true;
    var firstBad = null;
    ["company", "phone", "requirement", "site_location"].forEach(function (name) {
      var el = form.elements[name];
      var bad = !el.value.trim() || (el.validity && !el.validity.valid);
      el.classList.toggle("invalid", bad);
      el.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad) { ok = false; if (!firstBad) firstBad = el; }
    });
    if (!ok) {
      setStatus("Please fill in all required fields (marked *) with valid details.", "err");
      firstBad.focus();
    }
    return ok;
  }

  form.addEventListener("input", function (e) {
    if (e.target.classList.contains("invalid") && e.target.value.trim()) {
      e.target.classList.remove("invalid");
      e.target.setAttribute("aria-invalid", "false");
    }
  });

  function buildMessage() {
    var lines = [
      "*New Project / Machinery Inquiry*",
      "Gurukripa Infrastructure",
      "",
      "*Company / Contractor:* " + field("company"),
      "*Contact Phone:* " + field("phone"),
      "*Requirement:* " + field("requirement"),
      "*Site Location:* " + field("site_location")
    ];
    var notes = field("scope_notes");
    if (notes) lines.push("*Scope Notes:* " + notes);
    lines.push("", "Sent from gurukripainfrastructure.com");
    return lines.join("\n");
  }

  /* 1) WhatsApp instant quote */
  btnWa.addEventListener("click", function () {
    if (!validate()) return;
    var url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(buildMessage());
    var win = window.open(url, "_blank", "noopener");
    if (!win) window.location.href = url; // popup blocked
    setStatus("Opening WhatsApp with your inquiry… just press Send.", "ok");
  });

  /* 2) Email inquiry via Formspree, with mailto fallback */
  function mailtoFallback() {
    var subject = "Website Inquiry: " + (field("requirement") || "Project / Machinery") + " – " + field("company");
    var body = buildMessage().replace(/\*/g, "");
    window.location.href = "mailto:" + FALLBACK_EMAIL +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);
    setStatus("Opening your email app with the inquiry pre-filled…", "ok");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) return;

    var action = form.getAttribute("action") || "";
    var configured = /formspree\.io\/f\//.test(action) && action.indexOf("YOUR_FORM_ID") === -1;

    if (!configured || !window.fetch) {
      mailtoFallback();
      return;
    }

    btnEmail.disabled = true;
    setStatus("Sending your inquiry…");

    fetch(action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" }
    })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        form.reset();
        setStatus("Thank you! Your inquiry has been sent. Our team will contact you shortly.", "ok");
      })
      .catch(function () {
        setStatus("Could not send online, so opening your email app instead.", "err");
        mailtoFallback();
      })
      .then(function () {
        btnEmail.disabled = false;
      });
  });
})();

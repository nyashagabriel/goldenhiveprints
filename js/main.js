(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);

  const toastEl = $("#toast");
  let toastTimer = null;

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  function normalizeWhatsAppDigits(raw) {
    const s = String(raw || "").trim();
    return s.replace(/[^0-9]/g, "");
  }

  function isNonEmpty(s) {
    return typeof s === "string" && s.trim().length > 0;
  }

  function getContact() {
    const cfg = window.GH_CONTACT || {};
    return {
      whatsappNumber: normalizeWhatsAppDigits(cfg.whatsappNumber || ""),
      phone: String(cfg.phone || "").trim(),
      email: String(cfg.email || "").trim()
    };
  }

  function setButtonState(btn, enabled, hintEl, hintText) {
    if (!btn) return;
    btn.disabled = !enabled;
    btn.setAttribute("aria-disabled", String(!enabled));
    if (!enabled) {
      btn.classList.add("is-disabled");
    } else {
      btn.classList.remove("is-disabled");
    }
    if (hintEl && hintText) hintEl.textContent = hintText;
  }

  function wireContactButtons(prefix, hintId) {
    const wBtn = $(prefix.whatsapp);
    const cBtn = $(prefix.call);
    const eBtn = $(prefix.email);
    const hint = $(hintId);

    const cfg = getContact();
    const hasW = isNonEmpty(cfg.whatsappNumber);
    const hasC = isNonEmpty(cfg.phone);
    const hasE = isNonEmpty(cfg.email);

    const hintText = (hasW || hasC || hasE)
      ? ""
      : "Contact buttons are disabled until you set details in js/config.js.";

    if (hint) hint.textContent = hintText;

    setButtonState(wBtn, hasW, null, "");
    setButtonState(cBtn, hasC, null, "");
    setButtonState(eBtn, hasE, null, "");

    if (wBtn) {
      wBtn.addEventListener("click", () => {
        const c = getContact();
        if (!isNonEmpty(c.whatsappNumber)) {
          toast("WhatsApp not configured.");
          return;
        }
        const url = new URL("https://wa.me/" + c.whatsappNumber);
        window.open(url.toString(), "_blank", "noopener,noreferrer");
      });
    }

    if (cBtn) {
      cBtn.addEventListener("click", () => {
        const c = getContact();
        if (!isNonEmpty(c.phone)) {
          toast("Phone not configured.");
          return;
        }
        window.location.href = "tel:" + c.phone;
      });
    }

    if (eBtn) {
      eBtn.addEventListener("click", () => {
        const c = getContact();
        if (!isNonEmpty(c.email)) {
          toast("Email not configured.");
          return;
        }
        window.location.href = "mailto:" + encodeURIComponent(c.email);
      });
    }
  }

  function wireQuoteCTA() {
    const btn = $("#ctaQuote");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const target = $("#contact");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      toast("Scroll down — send your quote message.");
    });
  }

  function buildQuoteMessage(data) {
    const safe = (v) => String(v || "").trim();
    const name = safe(data.name);
    const service = safe(data.service);
    const details = safe(data.details);

    const lines = [
      "Hello Golden Hive Prints,",
      "",
      "My name: " + name,
      "Service: " + service,
      "Details: " + details,
      "",
      "Please share price + turnaround time."
    ];

    return lines.join("\n");
  }

  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      // Fallback
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "absolute";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  function openWhatsAppWithText(text) {
    const c = getContact();
    if (!isNonEmpty(c.whatsappNumber)) {
      toast("WhatsApp not configured yet.");
      return;
    }
    const url = new URL("https://wa.me/" + c.whatsappNumber);
    url.searchParams.set("text", text);
    window.open(url.toString(), "_blank", "noopener,noreferrer");
  }

  function wireQuoteForm() {
    const form = $("#quoteForm");
    const hint = $("#formHint");
    const openBtn = $("#openWhatsAppFromForm");
    if (!form) return;

    function setHint(msg) {
      if (hint) hint.textContent = msg;
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const msg = buildQuoteMessage({
        name: fd.get("name"),
        service: fd.get("service"),
        details: fd.get("details")
      });

      const ok = await copyToClipboard(msg);
      if (ok) {
        toast("Copied. Paste into WhatsApp or SMS.");
        setHint("Message copied to clipboard.");
      } else {
        toast("Copy failed. Select the text and copy manually.");
        setHint("Copy failed. You can still open WhatsApp and paste.");
      }
    });

    if (openBtn) {
      openBtn.addEventListener("click", async () => {
        const fd = new FormData(form);
        const msg = buildQuoteMessage({
          name: fd.get("name"),
          service: fd.get("service"),
          details: fd.get("details")
        });
        // try copy first so user can paste anywhere
        await copyToClipboard(msg);
        openWhatsAppWithText(msg);
      });
    }
  }

  function wireNav() {
    const toggle = $(".nav-toggle");
    const links = $("#nav-links");
    if (!toggle || !links) return;

    function close() {
      links.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    document.addEventListener("click", (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (t.closest(".nav")) return;
      close();
    });

    links.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => close());
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
  }

  function wireReveal() {
    const els = Array.from(document.querySelectorAll(".reveal"));
    if (!("IntersectionObserver" in window) || els.length === 0) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      }
    }, { threshold: 0.12 });

    els.forEach((el) => io.observe(el));
  }

  // Boot
  wireNav();
  wireReveal();
  wireQuoteCTA();
  wireQuoteForm();

  wireContactButtons(
    { whatsapp: "#ctaWhatsApp", call: "#ctaCall", email: "#ctaEmail" },
    "#contactHint"
  );
  wireContactButtons(
    { whatsapp: "#ctaWhatsApp2", call: "#ctaCall2", email: "#ctaEmail2" },
    "#contactHint2"
  );
})();

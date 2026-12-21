(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const body = document.body;
  const header = document.querySelector(".site-header");

  // Navigation and contact measurement must also work with reduced motion.
  const mobileNav = document.querySelector(".mobile-nav");
  if (mobileNav) {
    const trigger = mobileNav.querySelector("summary");
    const panel = mobileNav.querySelector(".mobile-panel");
    if (trigger && panel) {
      if (!panel.id) panel.id = "mobile-navigation-panel";
      trigger.setAttribute("aria-controls", panel.id);
    }
    const syncNavigation = () => {
      trigger.setAttribute("aria-expanded", String(mobileNav.open));
      trigger.setAttribute("aria-label", mobileNav.open ? "Close navigation" : "Open navigation");
    };
    const closeNavigation = (returnFocus = false) => {
      mobileNav.open = false;
      syncNavigation();
      if (returnFocus) trigger.focus();
    };
    syncNavigation();
    mobileNav.addEventListener("toggle", syncNavigation);
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && mobileNav.open) {
        event.preventDefault();
        closeNavigation(true);
        return;
      }
      if (event.key === "Tab" && mobileNav.open) {
        const focusable = [trigger, ...panel.querySelectorAll("a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])")]
          .filter(element => !element.hidden && element.getClientRects().length);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
    document.addEventListener("click", event => {
      if (!mobileNav.open) return;
      if (panel.contains(event.target)) {
        if (event.target.closest?.("a[href]")) closeNavigation();
      } else if (!trigger.contains(event.target)) {
        closeNavigation();
      }
    });
  }

  // Only these five in-article routes count. Keep navigation and contact events separate.
  const readingLinks = new Map([
    ["/markets/oman", ["/use-cases/retail-clearance-stock-profitability", "link_om_to_clearance"]],
    ["/use-cases/retail-clearance-stock-profitability", ["/markets/oman#worked-example", "link_clearance_to_om"]],
    ["/insights/gcc-omnichannel-retail-operating-model", ["/markets/qatar#worked-example", "link_omnichannel_to_qa"]],
    ["/insights/marketplace-economics-gmv-revenue-contribution-gcc", ["/markets/qatar#worked-example", "link_economics_to_qa"]],
    ["/insights/qatar-ecommerce-licence-2026-merchant-economics", ["/markets/qatar#worked-example", "link_licence_to_qa"]]
  ]);
  const readingRoute = readingLinks.get(window.location.pathname);
  if (readingRoute) {
    const [destination, eventName] = readingRoute;
    const recordReading = event => {
      if (event.defaultPrevented || typeof window.gtag !== "function") return;
      if (event.button !== (event.type === "auxclick" ? 1 : 0)) return;
      const link = event.target.closest?.("main a[href]");
      if (!link || link.origin !== window.location.origin) return;
      if (link.pathname + link.hash === destination) window.gtag("event", eventName);
    };
    document.addEventListener("click", recordReading);
    document.addEventListener("auxclick", recordReading);
  }

  // These are interest signals, never proof of a sent or qualified enquiry.
  document.addEventListener("click", event => {
    const link = event.target.closest?.("a[href]");
    if (!link || typeof window.gtag !== "function") return;
    const href = link.getAttribute("href");
    let contactMethod;
    if (/^mailto:/i.test(href)) contactMethod = "email";
    else if (/^tel:/i.test(href)) contactMethod = "phone";
    else {
      try {
        const url = new URL(href, window.location.origin);
        if (url.hostname === "www.linkedin.com" && url.pathname.replace(/\/$/, "") === "/in/harisaslam") {
          contactMethod = "linkedin";
        } else if (url.hostname === "wa.me") {
          contactMethod = "whatsapp";
        }
      } catch { return; }
    }
    if (!contactMethod) return;
    window.gtag("event", `contact_${contactMethod}_click`, {
      contact_method: contactMethod,
      page_path: window.location.pathname,
      link_context: link.closest("footer") ? "footer" : link.closest("main") ? "main" : "other"
    });
  });

  if (header) {
    const onScroll = () => body.classList.toggle("has-scrolled", window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  if (reduced) return;

  const hero = document.querySelector(".v3-hero-media");
  if (hero && window.matchMedia("(pointer:fine)").matches) {
    hero.addEventListener("pointermove", event => {
      const rect = hero.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
      hero.style.setProperty("--hero-x", x.toFixed(2) + "px");
      hero.style.setProperty("--hero-y", y.toFixed(2) + "px");
    });
    hero.addEventListener("pointerleave", () => {
      hero.style.setProperty("--hero-x", "0px");
      hero.style.setProperty("--hero-y", "0px");
    });
  }
})();

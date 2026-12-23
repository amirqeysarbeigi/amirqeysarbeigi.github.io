/* Progressive enhancements: copy email button & deterministic scroll-spy */

(() => {
  const copyBtn = document.querySelector("[data-copy-email]");
  const statusEl = document.querySelector("[data-copy-status]");

  if (copyBtn) {
    const email = copyBtn.getAttribute("data-copy-email");
    const defaultLabel = copyBtn.textContent.trim();
    let resetTimer;

    const showFeedback = (message) => {
      copyBtn.textContent = message;
      copyBtn.setAttribute("data-copied", "true");
      if (statusEl) statusEl.textContent = message;
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        copyBtn.textContent = defaultLabel;
        copyBtn.removeAttribute("data-copied");
        if (statusEl) statusEl.textContent = "";
      }, 2200);
    };

    const fallbackCopy = (text) => {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        return document.execCommand("copy");
      } catch {
        return false;
      } finally {
        textarea.remove();
      }
    };

    copyBtn.addEventListener("click", async () => {
      if (!email) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
          showFeedback("Copied");
          return;
        }
      } catch {
        // Fall through to legacy copy fallback.
      }
      showFeedback(fallbackCopy(email) ? "Copied" : "Copy failed");
    });
  }

  // Deterministic active-section scroll-spy for sticky navigation
  const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href").slice(1);
      const section = document.getElementById(id);
      return section ? { id, link, section } : null;
    })
    .filter(Boolean);

  if (sections.length > 0) {
    let currentId = null;
    let ticking = false;

    const setActive = (activeId) => {
      if (activeId === currentId) return;
      currentId = activeId;
      for (const { id, link } of sections) {
        if (id === activeId) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      }
    };

    const updateActive = () => {
      ticking = false;
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const viewportHeight = window.innerHeight;

      if (viewportHeight + scrollY >= docHeight - 4) {
        setActive(sections[sections.length - 1].id);
        return;
      }

      if (scrollY < 100) {
        setActive(null);
        return;
      }

      const probeY = scrollY + Math.min(200, viewportHeight * 0.28);
      let activeId = sections[0].id;
      for (const { id, section } of sections) {
        if (section.offsetTop <= probeY) {
          activeId = id;
        }
      }
      setActive(activeId);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateActive);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateActive();
  }

  // Respect reduced motion preference for JS-driven animations
  const motionOk =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

  // Interactive cursor spotlight on research callout, publications, and projects
  if (
    motionOk &&
    window.matchMedia &&
    window.matchMedia("(hover: hover)").matches
  ) {
    const spotlightTargets = document.querySelectorAll(
      ".callout, .publication, .project"
    );
    for (const card of spotlightTargets) {
      card.addEventListener(
        "pointermove",
        (event) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
          card.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
        },
        { passive: true }
      );
    }
  }

  // Smooth number count-up for hero highlights strip
  const counters = Array.from(document.querySelectorAll("[data-count-to]"));
  if (motionOk && counters.length > 0 && "IntersectionObserver" in window) {
    const animateCounter = (el) => {
      const target = Number(el.getAttribute("data-count-to"));
      const suffix = el.getAttribute("data-count-suffix") || "";
      if (!Number.isFinite(target)) return;
      const duration = 680;
      const start = performance.now();

      const step = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(eased * target);
        el.textContent = `${value}${suffix}`;
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = `${target}${suffix}`;
        }
      };

      window.requestAnimationFrame(step);
    };

    const strip = document.querySelector(".highlights");
    if (strip) {
      const counterObserver = new IntersectionObserver(
        (entries, obs) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              for (const el of counters) animateCounter(el);
              obs.disconnect();
              break;
            }
          }
        },
        { threshold: 0.3 }
      );
      counterObserver.observe(strip);
    }
  }

  // Fallback section scroll-reveal when native view() timelines are unsupported
  const supportsViewTimeline =
    window.CSS &&
    CSS.supports &&
    CSS.supports("(animation-timeline: view()) and (animation-range: entry)");

  if (motionOk && !supportsViewTimeline && "IntersectionObserver" in window) {
    const rows = Array.from(document.querySelectorAll(".section-row"));
    for (const row of rows) {
      row.classList.add("reveal-ready");
    }
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );
    for (const row of rows) {
      revealObserver.observe(row);
    }
  }
})();

/* Progressive enhancements: copy email, BibTeX copy, live Tehran time,
   command palette (⌘K / Ctrl+K), spotlight hover, scroll-spy & reveal fallback */

(() => {
  const EMAIL = "amir.gheysarbeygi@gmail.com";

  const BIBTEX = {
    abductionbench: `@misc{salimi2026abductionbench,
  title={AbductionBench: Benchmarking Abductive Reasoning in Large Language Models},
  author={Moein Salimi and Amir Qeysarbeigi and Babak Hosseini Mohtasham and Faraz Doagoye Tehrani and Mahdi Naieni and Hanieh Sartipi and Ali Nouri and Amin Aghakasiri and Reyhane Khayatzade Mahani and Mahdi Jafari Siavoshani and Mohammad Hossein Rohban},
  year={2026},
  eprint={2611.10705},
  archivePrefix={arXiv},
  primaryClass={cs.LG},
  url={https://arxiv.org/abs/2611.10705}
}`,
    debate: `@misc{salimi2026debateasreward,
  title={Debate as Reward: A Multi-Agent Reward System for Scientific Ideation via RL Post-Training},
  author={Moein Salimi and Babak Hosseini Mohtasham and Amin Aghakasiri and Mahdi Naieni and Amir Hossein Qeysarbeigi and Mohammad Masih Shalchian Nazer and Zahra Azar and Mahdi Jafari Siavoshani and Mohammad Hossein Rohban},
  year={2026},
  eprint={2604.16723},
  note={Accepted at TMLR, 2026},
  archivePrefix={arXiv},
  primaryClass={cs.AI},
  url={https://arxiv.org/abs/2604.16723}
}`,
  };

  // Clipboard helper with legacy fallback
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

  const copyText = async (text) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fall through to legacy fallback.
    }
    return fallbackCopy(text);
  };

  // Toast feedback
  const toastEl = document.querySelector("[data-toast]");
  let toastTimer;
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2200);
  };

  // Copy email button
  const copyBtn = document.querySelector("[data-copy-email]");
  const statusEl = document.querySelector("[data-copy-status]");
  if (copyBtn) {
    const email = copyBtn.getAttribute("data-copy-email") || EMAIL;
    const defaultLabel = copyBtn.textContent.trim();
    let resetTimer;
    copyBtn.addEventListener("click", async () => {
      const ok = await copyText(email);
      const msg = ok ? "Copied" : "Copy failed";
      copyBtn.textContent = msg;
      copyBtn.setAttribute("data-copied", "true");
      if (statusEl) statusEl.textContent = msg;
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        copyBtn.textContent = defaultLabel;
        copyBtn.removeAttribute("data-copied");
        if (statusEl) statusEl.textContent = "";
      }, 2200);
    });
  }

  // Copy BibTeX buttons
  for (const btn of document.querySelectorAll("[data-copy-bibtex]")) {
    const key = btn.getAttribute("data-copy-bibtex");
    const defaultLabel = btn.textContent.trim();
    let resetTimer;
    btn.addEventListener("click", async () => {
      const entry = BIBTEX[key];
      if (!entry) return;
      const ok = await copyText(entry);
      btn.textContent = ok ? "Copied BibTeX" : "Copy failed";
      btn.setAttribute("data-copied", "true");
      showToast(ok ? "BibTeX copied to clipboard" : "Could not copy BibTeX");
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        btn.textContent = defaultLabel;
        btn.removeAttribute("data-copied");
      }, 2200);
    });
  }

  // Live Tehran local clock in hero status pill
  const clockEl = document.querySelector("[data-tehran-time]");
  if (clockEl && typeof Intl !== "undefined" && Intl.DateTimeFormat) {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Tehran",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const updateClock = () => {
      clockEl.textContent = `Tehran \u00B7 ${formatter.format(new Date())}`;
    };
    updateClock();
    window.setInterval(updateClock, 30000);
  }

  // Platform-aware shortcut badge (⌘K vs Ctrl K)
  const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "");
  if (!isMac) {
    for (const el of document.querySelectorAll("[data-cmdk-label]")) {
      el.textContent = "Ctrl K";
    }
  }

  // Command palette (<dialog closedby="any">)
  const dialog = document.getElementById("cmdk-dialog");
  const input = document.getElementById("cmdk-input");
  const list = document.getElementById("cmdk-list");
  const openBtn = document.querySelector("[data-open-cmdk]");
  const closeBtn = document.querySelector("[data-close-cmdk]");

  const commands = [
    { group: "Sections", label: "Research & publications", hint: "#research", action: () => { location.hash = "#research"; } },
    { group: "Sections", label: "Experience", hint: "#experience", action: () => { location.hash = "#experience"; } },
    { group: "Sections", label: "Selected engineering", hint: "#projects", action: () => { location.hash = "#projects"; } },
    { group: "Sections", label: "Education, honors & skills", hint: "#background", action: () => { location.hash = "#background"; } },
    { group: "Sections", label: "Teaching & leadership", hint: "#teaching", action: () => { location.hash = "#teaching"; } },
    { group: "Sections", label: "Contact", hint: "#contact", action: () => { location.hash = "#contact"; } },

    { group: "Papers", label: "AbductionBench (arXiv)", hint: "2611.10705", url: "https://arxiv.org/abs/2611.10705" },
    { group: "Papers", label: "Copy AbductionBench BibTeX", hint: "Copy", action: async () => { await copyText(BIBTEX.abductionbench); showToast("AbductionBench BibTeX copied"); } },
    { group: "Papers", label: "Debate as Reward (arXiv)", hint: "2604.16723", url: "https://arxiv.org/abs/2604.16723" },
    { group: "Papers", label: "Copy Debate as Reward BibTeX", hint: "Copy", action: async () => { await copyText(BIBTEX.debate); showToast("Debate as Reward BibTeX copied"); } },

    { group: "Repositories", label: "Paper AI", hint: "GitHub", url: "https://github.com/amirqeysarbeigi/paper-ai" },
    { group: "Repositories", label: "Text-to-SQL LoRA", hint: "GitHub", url: "https://github.com/amirqeysarbeigi/text-to-sql-lora" },
    { group: "Repositories", label: "Vehicle Price Regression", hint: "GitHub", url: "https://github.com/amirqeysarbeigi/vehicle-price-regression" },
    { group: "Repositories", label: "ML Foundations", hint: "GitHub", url: "https://github.com/amirqeysarbeigi/ml-foundations" },
    { group: "Repositories", label: "Life Dashboard", hint: "GitHub", url: "https://github.com/amirqeysarbeigi/life-dashboard" },
    { group: "Repositories", label: "Neural Network from Scratch", hint: "GitHub", url: "https://github.com/amirqeysarbeigi/neural-net-from-scratch" },
    { group: "Repositories", label: "Hierarchical VQ-VAE", hint: "GitHub", url: "https://github.com/amirqeysarbeigi/generative-models" },

    { group: "Actions", label: "Open CV (PDF)", hint: "1 page", url: "resume/cv.pdf" },
    { group: "Actions", label: "Copy email address", hint: EMAIL, action: async () => { await copyText(EMAIL); showToast("Email copied to clipboard"); } },
    { group: "Actions", label: "GitHub profile", hint: "@amirqeysarbeigi", url: "https://github.com/amirqeysarbeigi" },
    { group: "Actions", label: "LinkedIn profile", hint: "in/amir-qeysarbeigi", url: "https://linkedin.com/in/amir-qeysarbeigi" },
  ];

  if (dialog && input && list) {
    let filtered = commands;
    let activeIndex = 0;

    const runCommand = (cmd) => {
      if (!cmd) return;
      dialog.close();
      if (cmd.url) {
        window.open(cmd.url, "_blank", "noopener,noreferrer");
      } else if (cmd.action) {
        cmd.action();
      }
    };

    const updateSelection = () => {
      const buttons = list.querySelectorAll(".cmdk-item");
      buttons.forEach((btn, idx) => {
        btn.setAttribute("aria-selected", idx === activeIndex ? "true" : "false");
        if (idx === activeIndex) {
          btn.scrollIntoView({ block: "nearest" });
        }
      });
    };

    const renderList = (query = "") => {
      const q = query.trim().toLowerCase();
      filtered = q
        ? commands.filter((c) =>
            `${c.group} ${c.label} ${c.hint}`.toLowerCase().includes(q)
          )
        : commands;
      activeIndex = 0;
      list.innerHTML = "";

      if (filtered.length === 0) {
        const empty = document.createElement("li");
        empty.className = "cmdk-empty";
        empty.textContent = "No matching commands";
        list.appendChild(empty);
        return;
      }

      let lastGroup = "";
      filtered.forEach((cmd, idx) => {
        if (cmd.group !== lastGroup) {
          lastGroup = cmd.group;
          const header = document.createElement("li");
          header.className = "cmdk-group";
          header.setAttribute("role", "presentation");
          header.textContent = lastGroup;
          list.appendChild(header);
        }

        const li = document.createElement("li");
        li.setAttribute("role", "none");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cmdk-item";
        btn.setAttribute("role", "option");
        btn.setAttribute("aria-selected", idx === activeIndex ? "true" : "false");

        const label = document.createElement("span");
        label.textContent = cmd.label;
        const hint = document.createElement("span");
        hint.className = "cmdk-item-hint";
        hint.textContent = cmd.hint;

        btn.append(label, hint);
        btn.addEventListener("pointerenter", () => {
          activeIndex = idx;
          updateSelection();
        });
        btn.addEventListener("click", () => runCommand(cmd));
        li.appendChild(btn);
        list.appendChild(li);
      });
    };

    const openPalette = () => {
      renderList("");
      input.value = "";
      if (!dialog.open) dialog.showModal();
      input.focus();
    };

    openBtn?.addEventListener("click", openPalette);
    closeBtn?.addEventListener("click", () => dialog.close());

    input.addEventListener("input", () => renderList(input.value));
    input.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (filtered.length > 0) {
          activeIndex = (activeIndex + 1) % filtered.length;
          updateSelection();
        }
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (filtered.length > 0) {
          activeIndex = (activeIndex - 1 + filtered.length) % filtered.length;
          updateSelection();
        }
      } else if (event.key === "Enter" && filtered.length > 0) {
        event.preventDefault();
        runCommand(filtered[activeIndex]);
      } else if (event.key === "Escape") {
        event.preventDefault();
        dialog.close();
      }
    });

    // Global ⌘K / Ctrl+K shortcut & Escape safety close
    document.addEventListener("keydown", (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialog.open) dialog.close();
        else openPalette();
      } else if (event.key === "Escape" && dialog.open) {
        event.preventDefault();
        dialog.close();
      }
    });

    // Fallback light-dismiss for browsers without <dialog closedby="any"> (e.g., Safari)
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      dialog.addEventListener("click", (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!inside) dialog.close();
      });
    }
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

  // Reusable interactive neural / graph field (hero + subtle Contact bookend)
  const initGraphField = (canvas, host, options = {}) => {
    if (!canvas || !host || !canvas.getContext) return;
    const { desktopCount = 48, mobileCount = 22, alphaScale = 1 } = options;
    const ctx = canvas.getContext("2d");
    const darkMQ = window.matchMedia("(prefers-color-scheme: dark)");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes = [];
    let rafId = 0;
    let isVisible = true;
    const pointer = { x: -9999, y: -9999, active: false };

    const getPalette = () =>
      darkMQ.matches
        ? {
            node: "244, 244, 245",
            edge: "244, 244, 245",
            nodeAlpha: 0.34 * alphaScale,
            edgeAlpha: 0.14 * alphaScale,
            cursorAlpha: 0.34 * alphaScale,
          }
        : {
            node: "20, 20, 22",
            edge: "20, 20, 22",
            nodeAlpha: 0.28 * alphaScale,
            edgeAlpha: 0.12 * alphaScale,
            cursorAlpha: 0.28 * alphaScale,
          };

    const createNodes = () => {
      const count = width < 640 ? mobileCount : desktopCount;
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.15 + 0.9,
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (nodes.length === 0) createNodes();
      else {
        for (const n of nodes) {
          n.x = Math.min(width, Math.max(0, n.x));
          n.y = Math.min(height, Math.max(0, n.y));
        }
      }
      if (!motionOk) draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const { node, edge, nodeAlpha, edgeAlpha, cursorAlpha } = getPalette();
      const maxEdgeDist = width < 640 ? 105 : 138;
      const cursorDist = 175;

      // Subtle graph edges between neighboring nodes
      ctx.lineWidth = 0.8;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxEdgeDist) {
            const alpha = (1 - dist / maxEdgeDist) * edgeAlpha;
            ctx.strokeStyle = `rgba(${edge}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Faint edges connecting nearby nodes toward the pointer
      if (pointer.active) {
        ctx.lineWidth = 0.9;
        for (const n of nodes) {
          const dx = n.x - pointer.x;
          const dy = n.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < cursorDist) {
            const alpha = (1 - dist / cursorDist) * cursorAlpha;
            ctx.strokeStyle = `rgba(${edge}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes (gently brightened near the pointer)
      for (const n of nodes) {
        let boost = 0;
        if (pointer.active) {
          const d = Math.hypot(n.x - pointer.x, n.y - pointer.y);
          if (d < cursorDist) boost = (1 - d / cursorDist) * 0.42 * alphaScale;
        }
        ctx.fillStyle = `rgba(${node}, ${(nodeAlpha + boost).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + boost * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      if (!isVisible || document.hidden || !motionOk) {
        rafId = 0;
        return;
      }
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
        // Whisper-soft attraction toward the pointer for tactile depth
        if (pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 28 && dist < 175) {
            n.x += (dx / dist) * 0.16;
            n.y += (dy / dist) * 0.16;
          }
        }
      }
      draw();
      rafId = window.requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (motionOk && isVisible && !document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const updatePointer = (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };

    host.addEventListener("pointermove", updatePointer, { passive: true });
    host.addEventListener("pointerleave", () => {
      pointer.active = false;
    });
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", ensureLoop);
    if (darkMQ.addEventListener) {
      darkMQ.addEventListener("change", () => { if (!motionOk) draw(); });
    }

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          isVisible = entries.some((e) => e.isIntersecting);
          ensureLoop();
        },
        { threshold: 0 }
      );
      observer.observe(host);
    }

    resize();
    ensureLoop();
  };

  initGraphField(
    document.querySelector("[data-hero-graph]"),
    document.getElementById("about"),
    { desktopCount: 48, mobileCount: 22, alphaScale: 1 }
  );

  initGraphField(
    document.querySelector("[data-contact-graph]"),
    document.getElementById("contact"),
    { desktopCount: 28, mobileCount: 14, alphaScale: 0.55 }
  );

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

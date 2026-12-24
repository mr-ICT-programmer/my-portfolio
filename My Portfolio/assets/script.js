(function () {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  /* ==========================================================
     1. PRELOADER
     ========================================================== */
  window.addEventListener("load", () => {
    setTimeout(() => $("#preloader").classList.add("done"), 350);
  });
  setTimeout(() => $("#preloader").classList.add("done"), 3000);

  /* ==========================================================
     2. THEME TOGGLE
     ========================================================== */
  const root = document.documentElement;
  const themeToggle = $("#themeToggle");

  themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch (e) {}
    themeToggle.style.transform = "rotate(360deg) scale(1.1)";
    setTimeout(() => (themeToggle.style.transform = ""), 400);
  });

  /* ==========================================================
     3. MOBILE MENU
     ========================================================== */
  const burger = $("#burger");
  const mobileMenu = $("#mobileMenu");

  const toggleMenu = (force) => {
    const open =
      force !== undefined
        ? force
        : !document.body.classList.contains("nav-open");
    document.body.classList.toggle("nav-open", open);
    mobileMenu.classList.toggle("open", open);
  };

  burger.addEventListener("click", () => toggleMenu());
  $$("#mobileMenu a").forEach((a) =>
    a.addEventListener("click", () => toggleMenu(false)),
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") toggleMenu(false);
  });

  /* ==========================================================
     4. HEADER + SCROLL PROGRESS + BACK TO TOP
     ========================================================== */
  const header = $("#header");
  const progress = $("#progress");
  const toTop = $("#toTop");

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 30);
    toTop.classList.toggle("show", y > 500);

    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* ==========================================================
     5. ACTIVE NAV LINK
     ========================================================== */
  const navLinks = $$(".nav-links a");
  const sections = $$("section[id]");

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle(
              "active",
              link.getAttribute("href") === "#" + id,
            );
          });
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
  );

  sections.forEach((s) => sectionObserver.observe(s));

  /* ==========================================================
     6. TYPING EFFECT
     ========================================================== */
  const typedEl = $("#typed");
  const roles = [
    "Creative Developer",
    "UI/UX Designer",
    "Frontend Engineer",
    "Problem Solver",
  ];

  if (typedEl && !reduceMotion) {
    let roleIndex = 0,
      charIndex = 0,
      deleting = false;

    const type = () => {
      const current = roles[roleIndex];

      if (!deleting) {
        typedEl.textContent = current.slice(0, ++charIndex);
        if (charIndex === current.length) {
          deleting = true;
          return setTimeout(type, 1800);
        }
        setTimeout(type, 75);
      } else {
        typedEl.textContent = current.slice(0, --charIndex);
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          return setTimeout(type, 350);
        }
        setTimeout(type, 35);
      }
    };
    setTimeout(type, 700);
  } else if (typedEl) {
    typedEl.textContent = roles[0];
  }

  /* ==========================================================
     7. SCROLL REVEAL
     ========================================================== */
  const revealEls = $$("[data-reveal]");

  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -60px 0px" },
  );

  revealEls.forEach((el) => revealObserver.observe(el));

  /* ==========================================================
     8. SKILL BARS
     ========================================================== */
  const bars = $$(".bar-fill");

  const barObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          setTimeout(() => {
            el.style.width = el.dataset.width + "%";
          }, 200);
          obs.unobserve(el);
        }
      });
    },
    { threshold: 0.4 },
  );

  bars.forEach((b) => barObserver.observe(b));

  /* ==========================================================
     9. COUNTERS
     ========================================================== */
  const counters = $$("[data-count]");

  const counterObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || "";
        const duration = 1600;
        const start = performance.now();

        const step = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        obs.unobserve(el);
      });
    },
    { threshold: 0.5 },
  );

  counters.forEach((c) => counterObserver.observe(c));

  /* ==========================================================
     10. CUSTOM CURSOR
     ========================================================== */
  const finePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)",
  ).matches;

  if (finePointer && !reduceMotion) {
    const dot = $(".cursor-dot");
    const ring = $(".cursor-ring");

    let mx = window.innerWidth / 2,
      my = window.innerHeight / 2;
    let rx = mx,
      ry = my;

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.classList.add("on");
      ring.classList.add("on");
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });

    const renderRing = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(renderRing);
    };
    renderRing();

    document.addEventListener("mouseleave", () => {
      dot.classList.remove("on");
      ring.classList.remove("on");
    });

    const hoverTargets =
      "a, button, .project, .skill-card, input, textarea, .stat";
    document.addEventListener("mouseover", (e) => {
      if (e.target.closest(hoverTargets)) ring.classList.add("grow");
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest(hoverTargets)) ring.classList.remove("grow");
    });
  }

  /* ==========================================================
     11. PROJECT CARD TILT
     ========================================================== */
  if (finePointer && !reduceMotion) {
    $$("[data-tilt]").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-8px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ==========================================================
     12. HERO IMAGE FRAME — subtle 3D tilt
     ========================================================== */
  const imgFrame = $(".img-frame");
  if (imgFrame && finePointer && !reduceMotion) {
    imgFrame.addEventListener("mousemove", (e) => {
      const r = imgFrame.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      imgFrame.style.transform = `perspective(1000px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-8px)`;
    });
    imgFrame.addEventListener("mouseleave", () => {
      imgFrame.style.transform = "";
    });
  }

  /* ==========================================================
     13. CONTACT FORM
     ========================================================== */
  const form = $("#contactForm");
  const formMsg = $("#formMsg");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    if (!name || !email || !message) {
      formMsg.textContent = "⚠ Please fill in all required fields.";
      formMsg.style.color = "#f59e0b";
      formMsg.classList.add("show");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      formMsg.textContent = "⚠ Please enter a valid email address.";
      formMsg.style.color = "#f59e0b";
      formMsg.classList.add("show");
      return;
    }

    formMsg.textContent = "✓ Thanks! Your message has been sent.";
    formMsg.style.color = "#22c55e";
    formMsg.classList.add("show");

    form.reset();
    setTimeout(() => formMsg.classList.remove("show"), 5000);
  });

  /* ==========================================================
     14. SMOOTH ANCHOR SCROLL
     ========================================================== */
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (id === "#" || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  /* ==========================================================
     15. YEAR
     ========================================================== */
  $("#year").textContent = new Date().getFullYear();
})();

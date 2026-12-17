document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // Mobile navigation toggle
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("active");
      menuToggle.classList.toggle("active", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("active");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 992 && navLinks.classList.contains("active")) {
        navLinks.classList.remove("active");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Smooth wheel scrolling (lerp) for desktop mouse/trackpad
  let currentScroll = window.scrollY;
  let targetScroll = window.scrollY;
  let isAnimatingScroll = false;

  const isTouchDevice =
    "ontouchstart" in window || navigator.maxTouchPoints > 0;

  const animateScroll = () => {
    currentScroll += (targetScroll - currentScroll) * 0.1;

    if (Math.abs(targetScroll - currentScroll) < 0.5) {
      window.scrollTo({ top: targetScroll, behavior: "instant" });
      currentScroll = targetScroll;
      isAnimatingScroll = false;
      return;
    }

    window.scrollTo({ top: currentScroll, behavior: "instant" });
    requestAnimationFrame(animateScroll);
  };

  const scrollToPosition = (y) => {
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    targetScroll = Math.max(0, Math.min(y, maxScroll));

    if (prefersReducedMotion || isTouchDevice) {
      window.scrollTo({ top: targetScroll, behavior: "smooth" });
      return;
    }

    if (!isAnimatingScroll) {
      currentScroll = window.scrollY;
      isAnimatingScroll = true;
      requestAnimationFrame(animateScroll);
    }
  };

  if (!prefersReducedMotion && !isTouchDevice) {
    window.addEventListener(
      "wheel",
      (event) => {
        if (event.ctrlKey) return;
        const tag = event.target && event.target.tagName;
        if (tag === "TEXTAREA" || tag === "SELECT") return;

        event.preventDefault();
        scrollToPosition(targetScroll + event.deltaY);
      },
      { passive: false }
    );

    // Keep targetScroll synced if user drags scrollbar or uses keyboard
    window.addEventListener("scroll", () => {
      if (!isAnimatingScroll) {
        currentScroll = window.scrollY;
        targetScroll = window.scrollY;
      }
    });
  }

  // Smart sticky header: hide on scroll down, show on scroll up
  const header = document.querySelector(".navbar-section");
  if (header) {
    let lastScrollY = window.scrollY;

    window.addEventListener(
      "scroll",
      () => {
        const currentY = window.scrollY;
        const isMenuOpen = navLinks && navLinks.classList.contains("active");

        header.classList.toggle("header-scrolled", currentY > 10);

        if (isMenuOpen || currentY <= header.offsetHeight) {
          header.classList.remove("header-hidden");
        } else if (currentY > lastScrollY + 4) {
          header.classList.add("header-hidden");
        } else if (currentY < lastScrollY - 4) {
          header.classList.remove("header-hidden");
        }

        lastScrollY = currentY;
      },
      { passive: true }
    );
  }

  // Smooth scrolling for same-page anchor links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        event.preventDefault();
        const top =
          targetEl.getBoundingClientRect().top + window.scrollY;
        scrollToPosition(top);
      }
    });
  });

  // Scroll reveal animations for text, cards, and media
  const applyReveal = (selector, animationClass, staggerStep = 0) => {
    document.querySelectorAll(selector).forEach((el, index) => {
      el.classList.add("reveal", animationClass);
      if (staggerStep > 0) {
        const delay = (index % 4) * staggerStep;
        el.style.transitionDelay = `${delay}ms`;
      }
    });
  };

  applyReveal(
    "h1, h2, .hero-content .btn, .welcome-desc p, .lorem-desc p, .content-desc p, .about-para p, .about-desc p, .service-content p, .contact-desc p",
    "reveal-text",
    80
  );
  applyReveal(
    ".hero-img, .welcome-image, .desc-img, .lorem-video, .content-img, .about-collage-images, .about-content-img, .row-image, .map",
    "reveal-scale",
    0
  );
  applyReveal(
    ".choose-points li, .details, .feature-row .row-content, .contact-form, .footer-join-content",
    "reveal-up",
    100
  );
  applyReveal(".choose-img", "reveal-left", 0);

  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }

  // Contact form submission feedback
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const firstName = contactForm.firstName.value.trim();
      const email = contactForm.email.value.trim();
      const message = contactForm.message.value.trim();

      if (!firstName || !email || !message) {
        formStatus.textContent = "Please fill in all required fields.";
        formStatus.className = "form-status error";
        return;
      }

      formStatus.textContent = `Thanks, ${firstName}! Your message has been received. Our team will get back to you soon.`;
      formStatus.className = "form-status success";
      contactForm.reset();
    });
  }
});

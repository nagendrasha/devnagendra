// Initialize page enhancements after the DOM is ready.
document.addEventListener("DOMContentLoaded", () => {
  const html = document.documentElement;
  const nav = document.querySelector(".glass-nav");
  const scrollLinks = document.querySelectorAll('a[href^="#"]');
  const themeToggle = document.getElementById("themeToggle");
  const scrollTopButton = document.getElementById("scrollTop");
  const contactForm = document.getElementById("contactForm");
  const whatsappSubmit = document.getElementById("whatsappSubmit");
  const formStatus = document.getElementById("formStatus");
  const inquiryTypeField = document.getElementById("inquiryType");
  const subjectField = document.getElementById("subject");
  const year = document.getElementById("year");
  const collapseEl = document.getElementById("mainNav");
  const bootstrapCollapse = collapseEl
    ? bootstrap.Collapse.getOrCreateInstance(collapseEl, { toggle: false })
    : null;

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // AOS provides polished but lightweight scroll-based reveals.
  AOS.init({
    duration: 750,
    easing: "ease-out-cubic",
    once: true,
    offset: 80
  });

  const savedTheme = localStorage.getItem("portfolio-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  setTheme(savedTheme || (prefersDark ? "dark" : "light"));

  themeToggle?.addEventListener("click", () => {
    const nextTheme = html.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("portfolio-theme", nextTheme);
  });

  // Smoothly scroll to in-page anchors, pre-fill inquiry details when present, and close mobile nav.
  scrollLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#" || !targetId.startsWith("#")) {
        return;
      }

      const target = document.querySelector(targetId);
      if (!target) {
        return;
      }

      event.preventDefault();

      const presetType = link.getAttribute("data-inquiry-type");
      const presetSubject = link.getAttribute("data-inquiry-subject");
      if (presetType && inquiryTypeField) {
        inquiryTypeField.value = presetType;
      }
      if (presetSubject && subjectField) {
        subjectField.value = presetSubject;
      }

      target.scrollIntoView({ behavior: "smooth", block: "start" });
      bootstrapCollapse?.hide();
    });
  });

  // Project category filtering.
  const filterButtons = document.querySelectorAll(".filter-btn[data-filter]");
  const projectCards = document.querySelectorAll("#projectGrid > [data-category]");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.getAttribute("data-filter") || "all";

      filterButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");

      projectCards.forEach((card) => {
        const categories = (card.getAttribute("data-category") || "").split(/\s+/);
        const isVisible = filter === "all" || categories.includes(filter);
        card.classList.toggle("d-none", !isVisible);
      });

      AOS.refresh();
    });
  });

  // Copy-to-clipboard actions for email and phone.
  document.querySelectorAll(".btn-copy[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.getAttribute("data-copy");
      const icon = button.querySelector("i");
      if (!value || !navigator.clipboard) {
        return;
      }

      try {
        await navigator.clipboard.writeText(value);
        button.classList.add("copied");
        if (icon) {
          icon.className = "bi bi-check-lg";
        }
        setTimeout(() => {
          button.classList.remove("copied");
          if (icon) {
            icon.className = "bi bi-copy";
          }
        }, 1800);
      } catch {
        // Ignore clipboard permission errors silently.
      }
    });
  });

  window.addEventListener(
    "scroll",
    () => {
      const isScrolled = window.scrollY > 24;
      nav?.classList.toggle("nav-scrolled", isScrolled);
      scrollTopButton?.classList.toggle("show", window.scrollY > 520);
      updateActiveNavLink();
    },
    { passive: true }
  );

  scrollTopButton?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Email inquiry handoff via mailto.
  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    event.stopPropagation();

    const payload = validateAndCollectForm();
    if (!payload) {
      return;
    }

    const emailSubject = `[${payload.inquiryType}] ${payload.subject}`;
    const emailBody = formatInquiryMessage(payload);
    const mailtoUrl =
      `mailto:nagendrasha191@gmail.com?subject=${encodeURIComponent(emailSubject)}` +
      `&body=${encodeURIComponent(emailBody)}`;

    window.location.href = mailtoUrl;
    formStatus.textContent =
      "Your email app has been opened with your inquiry details. You can also reach me directly at nagendrasha191@gmail.com.";
  });

  // WhatsApp inquiry handoff.
  whatsappSubmit?.addEventListener("click", () => {
    const payload = validateAndCollectForm();
    if (!payload) {
      return;
    }

    const whatsappText = formatInquiryMessage(payload);
    const whatsappUrl = `https://wa.me/917303662771?text=${encodeURIComponent(whatsappText)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    formStatus.textContent =
      "WhatsApp has been opened with your inquiry details.";
  });

  updateActiveNavLink();

  function validateAndCollectForm() {
    if (!contactForm) {
      return null;
    }

    if (!contactForm.checkValidity()) {
      contactForm.classList.add("was-validated");
      if (formStatus) {
        formStatus.textContent = "";
      }
      return null;
    }

    contactForm.classList.add("was-validated");
    const data = new FormData(contactForm);
    return {
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      inquiryType: String(data.get("inquiryType") || "Freelance Project").trim(),
      budget: String(data.get("budget") || "").trim(),
      subject: String(data.get("subject") || "").trim(),
      message: String(data.get("message") || "").trim()
    };
  }

  function formatInquiryMessage(payload) {
    const lines = [
      `Hi Nagendra,`,
      ``,
      `Name: ${payload.name}`,
      `Email: ${payload.email}`,
      `Inquiry Type: ${payload.inquiryType}`
    ];

    if (payload.budget) {
      lines.push(`Timeline / Budget: ${payload.budget}`);
    }

    lines.push(`Subject: ${payload.subject}`, ``, `Details:`, payload.message);
    return lines.join("\n");
  }

  function setTheme(theme) {
    html.setAttribute("data-bs-theme", theme);
    const icon = themeToggle?.querySelector("i");
    if (!icon) {
      return;
    }
    icon.className = theme === "dark" ? "bi bi-sun" : "bi bi-moon-stars";
  }

  function updateActiveNavLink() {
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    const current = sections
      .filter((section) => section.offsetTop - 130 <= window.scrollY)
      .pop();

    document.querySelectorAll(".navbar-nav .nav-link").forEach((link) => {
      link.classList.toggle(
        "active",
        Boolean(current?.id && link.getAttribute("href") === `#${current.id}`)
      );
    });
  }
});

(() => {
  const links = Array.from(document.querySelectorAll(".main-nav a[href^='#']"));
  const progressBar = document.querySelector("#scroll-progress-bar");
  const backToTopBtn = document.querySelector("#back-to-top");
  const nav = document.querySelector(".main-nav");
  const currentSectionLabel = document.querySelector("#current-section-label");
  const sections = links
    .map((link) => {
      const target = link.getAttribute("href");
      return target ? document.querySelector(target) : null;
    })
    .filter(Boolean);

  const linkMap = new Map(links.map((link) => [link.getAttribute("href"), link]));

  const activate = (id) => {
    links.forEach((link) => link.classList.remove("active"));
    const current = linkMap.get(`#${id}`);
    if (current) {
      current.classList.add("active");
      if (currentSectionLabel) {
        currentSectionLabel.textContent = current.textContent.trim();
      }
    }
  };

  const updateActiveByScroll = () => {
    if (!sections.length) return;
    const navHeight = nav ? nav.getBoundingClientRect().height : 0;
    const marker = window.scrollY + navHeight + 24;
    let currentId = sections[0].id;

    for (const section of sections) {
      if (section.offsetTop <= marker) currentId = section.id;
    }

    activate(currentId);
  };

  links.forEach((link) => {
    link.addEventListener("click", () => {
      const id = (link.getAttribute("href") || "").replace("#", "");
      if (id) activate(id);
    });
  });

  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && revealItems.length) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const updateScrollUI = () => {
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    if (progressBar) progressBar.style.width = `${Math.min(Math.max(ratio, 0), 100)}%`;
    if (backToTopBtn) backToTopBtn.classList.toggle("show", window.scrollY > 500);
    updateActiveByScroll();
  };

  updateScrollUI();
  window.addEventListener("scroll", updateScrollUI, { passive: true });
  window.addEventListener("resize", updateScrollUI);

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  const zoomImages = Array.from(document.querySelectorAll(".poster-img, .floor-img"));
  const lightbox = document.querySelector("#poster-lightbox");
  const lightboxImage = document.querySelector("#lightbox-image");
  const closeBtn = document.querySelector(".lightbox-close");

  if (!zoomImages.length || !lightbox || !lightboxImage || !closeBtn) return;

  const openLightbox = (img) => {
    lightboxImage.src = img.src;
    lightboxImage.alt = img.alt;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  zoomImages.forEach((img) => {
    img.addEventListener("click", () => openLightbox(img));
  });
  closeBtn.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.classList.contains("open")) closeLightbox();
  });
})();
// ==========================================================
// INIT ICONS
// ==========================================================
if (window.lucide) lucide.createIcons();

// ==========================================================
// LOADER
// ==========================================================
window.addEventListener("load", () => {
  const loader = document.getElementById("loader");
  setTimeout(() => loader.classList.add("hidden"), 400);
});

// ==========================================================
// THEME (dark mode) — persisted in localStorage
// ==========================================================
const root = document.documentElement;
const themeToggle = document.getElementById("theme-toggle");
const savedTheme = localStorage.getItem("theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
  root.classList.add("dark");
  root.classList.remove("light");
}

themeToggle.addEventListener("click", () => {
  root.classList.toggle("dark");
  root.classList.toggle("light");
  localStorage.setItem(
    "theme",
    root.classList.contains("dark") ? "dark" : "light",
  );
});

// ==========================================================
// SCROLL PROGRESS BAR
// ==========================================================
const progressBar = document.getElementById("scroll-progress");
function updateProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = pct + "%";
}

// ==========================================================
// NAVBAR: scrolled state + active link highlighting
// ==========================================================
const navbar = document.getElementById("navbar");
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("main section[id]");

function updateNavbar() {
  navbar.classList.toggle("scrolled", window.scrollY > 20);
}

function updateActiveLink() {
  let current = "";
  sections.forEach((section) => {
    const top = section.offsetTop - 120;
    if (window.scrollY >= top) current = section.id;
  });
  navLinks.forEach((link) => {
    link.classList.toggle(
      "active",
      link.getAttribute("href") === `#${current}`,
    );
  });
}

// ==========================================================
// BACK TO TOP
// ==========================================================
const backToTop = document.getElementById("back-to-top");
function updateBackToTop() {
  backToTop.classList.toggle("visible", window.scrollY > 500);
}
backToTop.addEventListener("click", () =>
  window.scrollTo({ top: 0, behavior: "smooth" }),
);

// combine scroll listeners (throttled via rAF)
let ticking = false;
window.addEventListener("scroll", () => {
  if (!ticking) {
    requestAnimationFrame(() => {
      updateProgress();
      updateNavbar();
      updateActiveLink();
      updateBackToTop();
      ticking = false;
    });
    ticking = true;
  }
});
updateProgress();
updateNavbar();
updateActiveLink();
updateBackToTop();

// ==========================================================
// MOBILE MENU
// ==========================================================
const menuToggle = document.getElementById("menu-toggle");
const navLinksEl = document.getElementById("nav-links");
menuToggle.addEventListener("click", () => {
  navLinksEl.classList.toggle("open");
  const icon = menuToggle.querySelector("i");
  icon.setAttribute(
    "data-lucide",
    navLinksEl.classList.contains("open") ? "x" : "menu",
  );
  if (window.lucide) lucide.createIcons();
});
navLinks.forEach((link) =>
  link.addEventListener("click", () => {
    navLinksEl.classList.remove("open");
    const icon = menuToggle.querySelector("i");
    icon.setAttribute("data-lucide", "menu");
    if (window.lucide) lucide.createIcons();
  }),
);

// ==========================================================
// SCROLL REVEAL
// ==========================================================
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -60px 0px" },
);
document
  .querySelectorAll(".reveal")
  .forEach((el) => revealObserver.observe(el));

// ==========================================================
// COUNTER ANIMATION (About stats)
// ==========================================================
const counters = document.querySelectorAll(".stat-number[data-count]");
const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        let current = 0;
        const duration = 1200;
        const start = performance.now();
        function tick(now) {
          const progress = Math.min((now - start) / duration, 1);
          current = Math.floor(progress * target);
          el.textContent = current;
          if (progress < 1) requestAnimationFrame(tick);
          else el.textContent = target;
        }
        requestAnimationFrame(tick);
        counterObserver.unobserve(el);
      }
    });
  },
  { threshold: 0.5 },
);
counters.forEach((c) => counterObserver.observe(c));

// ==========================================================
// PROJECTS: search + filter
// ==========================================================
const searchInput = document.getElementById("project-search");
const filterChips = document.querySelectorAll(".filter-chip");
const projectCards = document.querySelectorAll(".project-card");
const noResults = document.getElementById("no-results");
let activeFilter = "all";

function applyProjectFilters() {
  const query = (searchInput?.value || "").toLowerCase().trim();
  let visibleCount = 0;

  projectCards.forEach((card) => {
    const tech = card.dataset.tech || "";
    const text = card.textContent.toLowerCase();
    const matchesFilter = activeFilter === "all" || tech === activeFilter;
    const matchesSearch = query === "" || text.includes(query);
    const show = matchesFilter && matchesSearch;
    card.classList.toggle("hidden-card", !show);
    if (show) visibleCount++;
  });

  noResults.hidden = visibleCount !== 0;
}

searchInput?.addEventListener("input", applyProjectFilters);
filterChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    filterChips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeFilter = chip.dataset.filter;
    applyProjectFilters();
  });
});

// ==========================================================
// CONTACT FORM (front-end only — opens mail client)
// ==========================================================
const contactForm = document.getElementById("contact-form");
const formNote = document.getElementById("form-note");

contactForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();

  const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
  const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
  window.location.href = `mailto:agie.nugroho@email.com?subject=${subject}&body=${body}`;

  formNote.hidden = false;
  contactForm.reset();
});

// ==========================================================
// FOOTER YEAR
// ==========================================================
document.getElementById("year").textContent = new Date().getFullYear();

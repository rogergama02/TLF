// script.js

// ===== Config (edite aqui para seu ambiente) =====
const CONFIG = {
  // Troque para seu WhatsApp real (formato: 55DDDNÚMERO)
  whatsappNumber: "5511999999999",
  // Troque para seu link real de agendamento (Calendly / Google Agenda)
  calendarUrl: "https://calendly.com/",
  // Texto padrão de contato
  whatsappText: "Olá! Quero um diagnóstico de automação com IA para minha operação. Podemos agendar 15 minutos?"
};

// ===== Helpers =====
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

function buildWhatsLink(textOverride){
  const text = encodeURIComponent(textOverride || CONFIG.whatsappText);
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${text}`;
}

// ===== Mobile menu =====
(() => {
  const burger = $(".burger");
  const mobile = $("#mobileMenu");
  if(!burger || !mobile) return;

  const setOpen = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    mobile.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
  };

  burger.addEventListener("click", () => {
    const isOpen = burger.getAttribute("aria-expanded") === "true";
    setOpen(!isOpen);
  });

  $$(".mobile__link, .mobile__cta", mobile).forEach(a => {
    a.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (e) => {
    if(e.key === "Escape") setOpen(false);
  });
})();

// ===== Smooth scroll (fallback + offset header) =====
(() => {
  const header = $(".header");
  const headerH = () => header ? header.getBoundingClientRect().height : 0;

  $$('a[href^="#"]').forEach(link => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if(!href || href === "#") return;
      const target = document.querySelector(href);
      if(!target) return;

      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.scrollY - (headerH() + 10);

      window.scrollTo({ top: y, behavior: "smooth" });
    });
  });
})();

// ===== Scroll reveal (Intersection Observer) =====
(() => {
  const els = $$(".reveal");
  if(!els.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  els.forEach(el => io.observe(el));
})();

// ===== Counters (hero card) =====
(() => {
  const counters = $$(".counter");
  if(!counters.length) return;

  const animateCounter = (el) => {
    const to = Number(el.dataset.to || "0");
    const start = 0;
    const dur = 900;
    const t0 = performance.now();

    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(start + (to - start) * eased);
      el.textContent = String(val);
      if(p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        animateCounter(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  counters.forEach(c => io.observe(c));
})();

// ===== CTA buttons =====
(() => {
  const btnWhats = $("#btnWhats");
  const btnCalendar = $("#btnCalendar");
  const footerWhats = $("#footerWhats");

  if(btnWhats) btnWhats.href = buildWhatsLink();
  if(footerWhats) footerWhats.href = buildWhatsLink("Olá! Vim pelo site da TaskLoom e quero agendar um diagnóstico.");
  if(btnCalendar) btnCalendar.href = CONFIG.calendarUrl;

  // Open in new tab
  [btnWhats, btnCalendar, footerWhats].forEach(b => {
    if(!b) return;
    b.setAttribute("target", "_blank");
    b.setAttribute("rel", "noopener noreferrer");
  });
})();

// ===== Form submit (gera WhatsApp com dados) =====
(() => {
  const form = $("#leadForm");
  if(!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const data = new FormData(form);
    const nome = (data.get("nome") || "").toString().trim();
    const empresa = (data.get("empresa") || "").toString().trim();
    const whats = (data.get("whats") || "").toString().trim();
    const objetivo = (data.get("objetivo") || "").toString().trim();

    const msg =
`Olá! Quero um diagnóstico de automação com IA (TaskLoom).
Nome: ${nome}
Empresa: ${empresa}
WhatsApp: ${whats}
Objetivo: ${objetivo}

Podemos agendar 15–20 minutos?`;

    window.open(buildWhatsLink(msg), "_blank", "noopener,noreferrer");
    form.reset();
  });
})();

// ===== Year =====
(() => {
  const y = $("#year");
  if(y) y.textContent = String(new Date().getFullYear());
})();

// ===== Subtle parallax on hero floats =====
(() => {
  const frame = document.querySelector(".frame");
  if(!frame) return;

  const floats = $$(".float", frame);
  if(!floats.length) return;

  const onMove = (e) => {
    const r = frame.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;

    const dx = (e.clientX - cx) / r.width;  // -0.5..0.5
    const dy = (e.clientY - cy) / r.height;

    floats.forEach((el, i) => {
      const m = (i + 1) * 6;
      el.style.transform = `translate3d(${dx * m}px, ${dy * m}px, 0)`;
    });
  };

  let raf = null;
  const throttled = (e) => {
    if(raf) return;
    raf = requestAnimationFrame(() => {
      raf = null;
      onMove(e);
    });
  };

  frame.addEventListener("mousemove", throttled);
  frame.addEventListener("mouseleave", () => {
    floats.forEach(el => el.style.transform = "");
  });
})();

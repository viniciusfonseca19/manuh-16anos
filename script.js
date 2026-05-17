/* =============================================
   LIVIA EMANUELLY - 16 ANOS
   script.js — Interatividade completa
   ============================================= */

'use strict';

/* =============================================
   1. UTILITÁRIOS
   ============================================= */

/** Seleciona elemento pelo seletor */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
/** Seleciona todos elementos pelo seletor */
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* =============================================
   2. NAVBAR — scroll + hamburguer
   ============================================= */
(function initNavbar() {
  const navbar    = $('#navbar');
  const hamburger = $('#hamburger');
  const navLinks  = $('#navLinks');
  const links     = $$('.nav-link');

  /* Efeito de scroll */
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Hamburguer toggle */
  const toggleMenu = (open) => {
    hamburger.classList.toggle('open', open);
    navLinks.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
  };

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.contains('open');
    toggleMenu(!isOpen);
  });

  /* Fecha menu ao clicar em link */
  links.forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  /* Fecha menu ao clicar fora */
  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target)) toggleMenu(false);
  });

  /* Active link no scroll */
  const sections  = $$('section[id]');
  const observer  = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const active = $(`a[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { threshold: 0.4, rootMargin: `-${60}px 0px 0px 0px` });

  sections.forEach(s => observer.observe(s));
})();

/* =============================================
   3. ANIMAÇÕES AO APARECER (Intersection Observer)
   ============================================= */
(function initScrollAnimations() {
  const elements = $$('.fade-up');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // Anima apenas uma vez
      }
    });
  }, { threshold: 0.12 });

  elements.forEach(el => observer.observe(el));
})();

/* =============================================
   4. CARROSSEL — galeria mobile com drag/touch
   ============================================= */
(function initCarousels() {
  /* Cada par track + dots funciona de forma independente */
  const pairs = [
    { trackId: 'galleryTrack1', dotsId: 'dots1' },
    { trackId: 'galleryTrack2', dotsId: 'dots2' },
  ];

  pairs.forEach(({ trackId, dotsId }) => {
    const track = $(`#${trackId}`);
    const dotsContainer = $(`#${dotsId}`);
    if (!track || !dotsContainer) return;

    const items    = $$('.gallery-item', track);
    const total    = items.length;
    let   current  = 0;

    /* Só ativa carrossel em mobile/tablet */
    const isCarouselMode = () => window.innerWidth < 769;

    /* Cria dots */
    dotsContainer.innerHTML = '';
    const dots = items.map((_, i) => {
      const btn = document.createElement('button');
      btn.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-label', `Foto ${i + 1}`);
      btn.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(btn);
      return btn;
    });

    const updateDots = () => {
      dots.forEach((d, i) => d.classList.toggle('active', i === current));
    };

    const goTo = (index) => {
      if (!isCarouselMode()) return;
      current = (index + total) % total;
      const item = items[current];
      item.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      updateDots();
    };

    /* Botões prev/next */
    $$('.carousel-btn', track.closest('.gallery-wrapper')).forEach(btn => {
      btn.addEventListener('click', () => {
        const dir = btn.classList.contains('prev') ? -1 : 1;
        goTo(current + dir);
      });
    });

    /* Detecta item visível via scroll */
    let scrollTimer;
    track.addEventListener('scroll', () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        if (!isCarouselMode()) return;
        const center = track.scrollLeft + track.clientWidth / 2;
        let closest = 0, minDist = Infinity;
        items.forEach((item, i) => {
          const dist = Math.abs(item.offsetLeft + item.offsetWidth / 2 - center);
          if (dist < minDist) { minDist = dist; closest = i; }
        });
        current = closest;
        updateDots();
      }, 80);
    }, { passive: true });

    /* Drag com mouse (desktop em modo tablet) */
    let startX, isDragging = false;

    track.addEventListener('mousedown', (e) => {
      if (!isCarouselMode()) return;
      startX    = e.pageX;
      isDragging = true;
      track.style.cursor = 'grabbing';
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      e.preventDefault();
      const delta = startX - e.pageX;
      if (Math.abs(delta) > 8) track.scrollLeft += delta * 0.4;
      startX = e.pageX;
    });

    document.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;
      track.style.cursor = '';
    });
  });
})();

/* =============================================
   5. LIGHTBOX
   ============================================= */
(function initLightbox() {
  const lightbox    = $('#lightbox');
  const lightboxImg = $('#lightboxImg');
  const btnClose    = $('#lightboxClose');
  const btnPrev     = $('#lightboxPrev');
  const btnNext     = $('#lightboxNext');

  /* Coleta todas as imagens das galerias */
  let allImages  = [];
  let activeIdx  = 0;

  const collectImages = () => {
    allImages = $$('.photo-card img');
  };

  const open = (img) => {
    collectImages();
    activeIdx = allImages.indexOf(img);
    show(activeIdx);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    btnClose.focus();
  };

  const close = () => {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  };

  const show = (idx) => {
    const img = allImages[idx];
    if (!img) return;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    activeIdx = idx;
  };

  const prev = () => show((activeIdx - 1 + allImages.length) % allImages.length);
  const next = () => show((activeIdx + 1) % allImages.length);

  /* Clique nas fotos */
  document.addEventListener('click', (e) => {
    const card = e.target.closest('.photo-card');
    if (card) {
      const img = card.querySelector('img');
      if (img) open(img);
    }
  });

  /* Teclado */
  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape')     close();
    if (e.key === 'ArrowLeft')  prev();
    if (e.key === 'ArrowRight') next();
  });

  /* Swipe touch no lightbox */
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    const delta = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(delta) > 40) {
      delta > 0 ? next() : prev();
    }
  }, { passive: true });

  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', prev);
  btnNext.addEventListener('click', next);

  /* Fechar ao clicar fora da imagem */
  lightbox.addEventListener('click', (e) => {
    if (!e.target.closest('.lightbox-content') &&
        !e.target.closest('.lightbox-prev') &&
        !e.target.closest('.lightbox-next') &&
        !e.target.closest('.lightbox-close')) {
      close();
    }
  });
})();

/* =============================================
   7. CORAÇÕES FLUTUANTES — leve e otimizado
   ============================================= */
(function initHearts() {
  const container = $('#heartsContainer');
  if (!container) return;

  /* Reduz quantidade em mobile por performance */
  const isMobile  = () => window.innerWidth < 481;
  const HEARTS    = ['💖', '💕', '💗', '🌸', '✨', '💝'];
  const MAX       = isMobile() ? 6 : 12;
  let   active    = 0;

  const spawnHeart = () => {
    if (active >= MAX) return;

    active++;
    const el       = document.createElement('span');
    el.className   = 'floating-heart';
    el.textContent = HEARTS[Math.floor(Math.random() * HEARTS.length)];

    /* Posição, duração e tamanho aleatórios */
    const left     = Math.random() * 95;
    const duration = 5 + Math.random() * 7; // 5-12s
    const delay    = Math.random() * 2;

    el.style.cssText = `
      left: ${left}%;
      animation-duration: ${duration}s;
      animation-delay: ${delay}s;
      font-size: ${isMobile() ? 0.7 + Math.random() * 0.6 : 0.9 + Math.random() * 0.9}rem;
    `;

    container.appendChild(el);

    /* Remove após animação */
    const totalTime = (duration + delay) * 1000;
    setTimeout(() => {
      el.remove();
      active--;
    }, totalTime);
  };

  /* Spawn periódico */
  const interval = isMobile() ? 2800 : 1800;
  setInterval(spawnHeart, interval);

  /* Inicia com alguns corações já visíveis */
  const initCount = isMobile() ? 2 : 4;
  for (let i = 0; i < initCount; i++) {
    setTimeout(spawnHeart, i * 400);
  }
})();

/* =============================================
   8. SCROLL SUAVE para links com #
   ============================================= */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--nav-h') || '64', 10);
      const top = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* =============================================
   9. HERO — animações de entrada na carga
   ============================================= */
(function initHeroAnimation() {
  const heroFades = $$('.hero .fade-up');
  heroFades.forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), 300 + i * 180);
  });
})();

/* =============================================
   10. IMAGENS — placeholder elegante se não carregar
   ============================================= */
(function initImagePlaceholders() {
  $$('.photo-card img').forEach((img) => {
    img.addEventListener('error', () => {
      img.style.opacity = '0';
      const card = img.closest('.photo-card');
      if (!card) return;

      /* Cria placeholder bonito */
      const ph = document.createElement('div');
      ph.style.cssText = `
        position: absolute; inset: 0;
        display: flex; flex-direction: column;
        align-items: center; justify-content: center;
        background: linear-gradient(135deg, #ffe0ea, #ffc2d4);
        color: #f0305e;
        font-family: 'Cormorant Garamond', Georgia, serif;
        font-style: italic;
        font-size: clamp(0.8rem, 2.5vw, 1rem);
        text-align: center;
        padding: 1rem;
        gap: 0.5rem;
      `;
      ph.innerHTML = `
        <span style="font-size: 2.5rem">📷</span>
        <span>Adicione sua foto aqui</span>
        <span style="font-size: 0.75rem; opacity: 0.7;">${img.alt}</span>
      `;
      card.appendChild(ph);
    });
  });
})();

/* =============================================
   11. PERFORMANCE — pausar animações fora da viewport
   ============================================= */
(function initPerformanceOptimization() {
  const heartsContainer = $('#heartsContainer');
  if (!heartsContainer) return;

  /* Pausa corações quando aba não está visível */
  document.addEventListener('visibilitychange', () => {
    heartsContainer.style.visibility =
      document.hidden ? 'hidden' : 'visible';
  });
})();
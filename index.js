const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
const navbar = document.getElementById('navbar');
const dropdownTriggers = document.querySelectorAll('.nav-dropdown-trigger');

if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    hamburger.classList.toggle('active');
  });

  navLinks.querySelectorAll('a:not(.nav-dropdown-trigger)').forEach(a =>
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
    })
  );
}

dropdownTriggers.forEach(trigger => {
  trigger.addEventListener('click', e => {
    if (window.innerWidth <= 600) {
      e.preventDefault();
      trigger.parentElement.classList.toggle('open');
    }
  });
});

document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1);
    const el = document.getElementById(id);
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

let scrollRaf;
if (navbar) {
  window.addEventListener('scroll', () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      navbar.style.boxShadow =
        window.scrollY > 10
          ? '0 4px 30px rgba(0,0,0,.15)'
          : '0 2px 20px rgba(0,0,0,.08)';
      scrollRaf = null;
    });
  }, { passive: true });
}

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: .1 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
document.querySelectorAll('.reveal-img').forEach(el => observer.observe(el));

/* ── STAT COUNTER ── */
const counterObserver = new IntersectionObserver((entries, obs) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseInt(el.dataset.target, 10);
    if (isNaN(target)) return;
    obs.unobserve(el);
    const suffix = el.dataset.suffix || (el.closest('.stat-item')?.querySelector('.stat-label')?.textContent === 'Client Satisfaction' ? '%' : '+');
    const duration = 1500;
    const start = performance.now();
    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = current + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}, { threshold: .5 });

document.querySelectorAll('.stat-number[data-target]').forEach(el => counterObserver.observe(el));

/* ── BEFORE/AFTER COMPARISON SLIDER ── */
document.querySelectorAll('.ba-compare').forEach(container => {
  const after = container.querySelector('.ba-after');
  const handle = container.querySelector('.ba-handle');
  const beforeLabel = container.querySelector('.ba-before-label');
  if (!after || !handle) return;

  let pos = parseFloat(container.dataset.position) || 50;
  let dragging = false;
  let startX = 0;
  let startPos = 0;

  function setPosition(p, instant) {
    pos = Math.max(5, Math.min(95, p));
    after.style.clipPath = `inset(0 ${100 - pos}% 0 0)`;
    handle.style.left = pos + '%';
    if (beforeLabel) {
      requestAnimationFrame(() => {
        const bW = beforeLabel.offsetWidth || 50;
        beforeLabel.style.left = Math.max(8, Math.min(pos - (bW + 16) / 2, pos - 10)) + 'px';
      });
    }
  }

  function getPos(e) {
    const rect = container.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    return (cx - rect.left) / rect.width * 100;
  }

  function onDown(e) {
    dragging = true;
    container.classList.add('ba-dragging');
    startX = e.touches ? e.touches[0].clientX : e.clientX;
    startPos = pos;
    e.preventDefault();
  }

  function onMove(e) {
    if (!dragging) return;
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const rect = container.getBoundingClientRect();
    const dx = ((cx - startX) / rect.width) * 100;
    setPosition(startPos + dx);
    e.preventDefault();
  }

  function onUp() {
    dragging = false;
    container.classList.remove('ba-dragging');
  }

  container.addEventListener('mousedown', onDown);
  container.addEventListener('touchstart', onDown, { passive: false });
  document.addEventListener('mousemove', onMove);
  document.addEventListener('touchmove', onMove, { passive: false });
  document.addEventListener('mouseup', onUp);
  document.addEventListener('touchend', onUp);

  setPosition(pos);

  container.addEventListener('click', e => {
    if (dragging) return;
    setPosition(getPos(e));
  });
});

/* ── PARALLAX GLOWS ── */
const glows = [document.querySelector('.hero-glow-1'), document.querySelector('.hero-glow-2')];
if (glows[0] || glows[1]) {
  const origins = glows.map(g => g ? { x: parseFloat(g.style.left) || 0, y: parseFloat(g.style.top) || 0 } : null);
  let pRaf;
  window.addEventListener('scroll', () => {
    if (pRaf) return;
    pRaf = requestAnimationFrame(() => {
      const sy = window.scrollY * .04;
      glows.forEach((g, i) => {
        if (!g) return;
        const dir = i === 0 ? 1 : -1;
        g.style.marginTop = (sy * dir) + 'px';
        g.style.marginLeft = (sy * dir * .5) + 'px';
      });
      pRaf = null;
    });
  }, { passive: true });
}

/* ── BACK TO TOP ── */
const backTop = document.getElementById('backTop');
if (backTop) {
  let btRaf;
  window.addEventListener('scroll', () => {
    if (btRaf) return;
    btRaf = requestAnimationFrame(() => {
      backTop.classList.toggle('visible', window.scrollY > 600);
      btRaf = null;
    });
  }, { passive: true });

  backTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ── LIGHTBOX ── */
(function() {
  const galleryItems = document.querySelectorAll('.img-gallery-item img');
  if (!galleryItems.length) return;

  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.innerHTML = '<button class="lightbox-close">&times;</button><img class="lightbox-img" src="" alt=""><div class="lightbox-caption"></div>';
  document.body.appendChild(lb);
  const lbImg = lb.querySelector('.lightbox-img');
  const lbCap = lb.querySelector('.lightbox-caption');
  const lbClose = lb.querySelector('.lightbox-close');

  galleryItems.forEach(img => {
    img.style.cursor = 'pointer';
    img.addEventListener('click', () => {
      lbImg.src = img.src.replace('w=600', 'w=1200');
      lbCap.textContent = img.alt || '';
      lb.classList.add('open');
    });
  });

  lb.addEventListener('click', e => {
    if (e.target === lb || e.target === lbClose) lb.classList.remove('open');
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') lb.classList.remove('open');
  });
})();

/* ── MARQUEE CURSOR GLOW ── */
document.querySelectorAll('.marquee-item').forEach(item => {
  item.addEventListener('mousemove', e => {
    const r = item.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    item.style.setProperty('--mx', x + '%');
    item.style.setProperty('--my', y + '%');
  });
});

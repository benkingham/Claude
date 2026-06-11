/* ─────────────────────────────────────────────────────────────────────────────
   Aria Chen Portfolio — app.js
   Powered by GSAP + Three.js
───────────────────────────────────────────────────────────────────────────── */

gsap.registerPlugin(ScrollTrigger);

/* ─── Utilities ─────────────────────────────────────────────────────────────── */
const qs  = (s, ctx = document) => ctx.querySelector(s);
const qsa = (s, ctx = document) => [...ctx.querySelectorAll(s)];
const isMobile = () => window.innerWidth <= 768;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ─── Three.js Hero Canvas ──────────────────────────────────────────────────── */
(function initHeroCanvas() {
  const canvas = qs('#heroCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene    = new THREE.Scene();
  const camera   = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  camera.position.z = 50;

  /* Particle field */
  const COUNT   = isMobile() ? 600 : 1400;
  const spread  = 120;
  const positions = new Float32Array(COUNT * 3);
  const sizes     = new Float32Array(COUNT);
  const colors    = new Float32Array(COUNT * 3);

  const palette = [
    new THREE.Color('#6366f1'),
    new THREE.Color('#a855f7'),
    new THREE.Color('#f472b6'),
    new THREE.Color('#818cf8'),
    new THREE.Color('#c084fc'),
  ];

  for (let i = 0; i < COUNT; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * spread;
    positions[i * 3 + 1] = (Math.random() - 0.5) * spread;
    positions[i * 3 + 2] = (Math.random() - 0.5) * spread * 0.5;
    sizes[i] = Math.random() * 1.5 + 0.3;
    const c = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3]     = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.ShaderMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      attribute float size;
      varying vec3 vColor;
      uniform float uTime;
      void main() {
        vColor = color;
        vec3 pos = position;
        pos.y += sin(uTime * 0.4 + position.x * 0.05) * 0.8;
        pos.x += cos(uTime * 0.3 + position.y * 0.04) * 0.6;
        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = size * (280.0 / -mvPos.z);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float alpha = smoothstep(0.5, 0.1, d) * 0.75;
        gl_FragColor = vec4(vColor, alpha);
      }
    `,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  /* Floating geometric lines */
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x6366f1,
    transparent: true,
    opacity: 0.08
  });

  for (let i = 0; i < 6; i++) {
    const pts = [];
    const segments = 40;
    const r = 18 + i * 5;
    for (let j = 0; j <= segments; j++) {
      const angle = (j / segments) * Math.PI * 2;
      pts.push(new THREE.Vector3(
        Math.cos(angle) * r + (Math.random() - 0.5) * 4,
        Math.sin(angle) * r + (Math.random() - 0.5) * 4,
        (Math.random() - 0.5) * 20
      ));
    }
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const line = new THREE.Line(lineGeo, lineMat.clone());
    line.material.opacity = 0.04 + Math.random() * 0.06;
    scene.add(line);
  }

  /* Mouse parallax */
  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', e => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  /* Resize */
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* Animate */
  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.008;
    mat.uniforms.uTime.value = t;
    points.rotation.y = t * 0.04 + mouseX * 0.05;
    points.rotation.x = mouseY * 0.03;
    renderer.render(scene, camera);
  }
  animate();
})();

/* ─── Contact Canvas (subtle grid glow) ────────────────────────────────────── */
(function initContactCanvas() {
  const canvas = qs('#contactCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene    = new THREE.Scene();
  const camera   = new THREE.PerspectiveCamera(50, canvas.offsetWidth / canvas.offsetHeight, 0.1, 500);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });

  const resize = () => {
    const w = canvas.parentElement.offsetWidth;
    const h = canvas.parentElement.offsetHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  camera.position.z = 30;

  const COUNT = 300;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3]     = (Math.random() - 0.5) * 80;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 50;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 20;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

  const mat = new THREE.PointsMaterial({
    color: 0x6366f1,
    size: 0.5,
    transparent: true,
    opacity: 0.5,
    sizeAttenuation: true,
  });

  scene.add(new THREE.Points(geo, mat));
  window.addEventListener('resize', resize);

  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.004;
    scene.rotation.y = t * 0.12;
    renderer.render(scene, camera);
  }
  animate();
})();

/* ─── Navigation ────────────────────────────────────────────────────────────── */
const nav       = qs('#nav');
const hamburger = qs('#hamburger');
const mobileMenu = qs('#mobileMenu');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);
});

hamburger.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('open');
  hamburger.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', String(open));
  mobileMenu.setAttribute('aria-hidden', String(!open));
  document.body.style.overflow = open ? 'hidden' : '';
});

qsa('.mobile-link').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  });
});

/* ─── Custom Cursor ─────────────────────────────────────────────────────────── */
if (!isMobile() && window.matchMedia('(hover: hover)').matches) {
  const cursor   = qs('#cursor');
  const follower = qs('#cursorFollower');

  if (cursor && follower) {
    let fx = 0, fy = 0;
    let cx = 0, cy = 0;

    document.addEventListener('mousemove', e => {
      cx = e.clientX;
      cy = e.clientY;
      gsap.set(cursor, { x: cx, y: cy });
    });

    gsap.ticker.add(() => {
      fx += (cx - fx) * 0.1;
      fy += (cy - fy) * 0.1;
      gsap.set(follower, { x: fx, y: fy });
    });

    const hoverEls = qsa('a, button, .project-card, .social-link, .nav-cta');
    hoverEls.forEach(el => {
      el.addEventListener('mouseenter', () => follower.classList.add('is-hovering'));
      el.addEventListener('mouseleave', () => follower.classList.remove('is-hovering'));
    });
  }
}

/* ─── Hero Animations ───────────────────────────────────────────────────────── */
(function heroIntro() {
  if (prefersReducedMotion) {
    qsa('.title-line').forEach(el => el.style.clipPath = 'none');
    return;
  }

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.to('.hero-eyebrow', { opacity: 1, y: 0, duration: 0.7, from: { opacity: 0, y: 20 } }, 0.3)
    .to('.title-line', {
      clipPath: 'inset(0 0 0% 0)',
      duration: 0.9,
      stagger: 0.15,
      ease: 'power4.out',
    }, 0.5)
    .to('.hero-desc', { opacity: 1, y: 0, duration: 0.7, from: { opacity: 0, y: 20 } }, 1.1)
    .to('.hero-actions', { opacity: 1, y: 0, duration: 0.6, from: { opacity: 0, y: 16 } }, 1.3)
    .to('.hero-scroll-hint', { opacity: 1, duration: 0.5, from: { opacity: 0 } }, 1.7)
    .to('.hero-stats', { opacity: 1, y: 0, duration: 0.7, from: { opacity: 0, y: 24 } }, 1.4);

  gsap.set('.hero-eyebrow, .hero-desc, .hero-actions, .hero-scroll-hint, .hero-stats', { opacity: 0, y: 20 });
})();

/* ─── Stat Counter Animation ────────────────────────────────────────────────── */
(function initCounters() {
  const counters = qsa('.stat-num[data-target]');
  if (!counters.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      gsap.to({ val: 0 }, {
        val: target,
        duration: 1.8,
        ease: 'power2.out',
        onUpdate() { el.textContent = Math.round(this.targets()[0].val); },
        onComplete() { el.textContent = target + '+'; }
      });
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();

/* ─── Scroll-reveal: Section Titles ────────────────────────────────────────── */
(function revealTexts() {
  qsa('.reveal-text').forEach(el => {
    gsap.set(el, { clipPath: 'inset(0 0 100% 0)' });

    ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      onEnter: () => {
        gsap.to(el, {
          clipPath: 'inset(0 0 0% 0)',
          duration: 0.85,
          ease: 'power4.out',
        });
      },
    });
  });
})();

/* ─── Scroll-reveal: Project Cards ─────────────────────────────────────────── */
(function revealCards() {
  qsa('.project-card').forEach((card, i) => {
    gsap.set(card, { opacity: 0, y: 40 });

    ScrollTrigger.create({
      trigger: card,
      start: 'top 85%',
      onEnter: () => {
        gsap.to(card, {
          opacity: 1,
          y: 0,
          duration: 0.75,
          delay: (i % 2) * 0.12,
          ease: 'power3.out',
        });
      },
    });
  });
})();

/* ─── Process Steps ─────────────────────────────────────────────────────────── */
(function revealProcessSteps() {
  qsa('.process-step').forEach((step, i) => {
    ScrollTrigger.create({
      trigger: step,
      start: 'top 82%',
      onEnter: () => {
        gsap.to(step, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          delay: i * 0.12,
          ease: 'power3.out',
          onStart: () => step.classList.add('visible'),
        });
      },
    });
  });
})();

/* ─── About Skill Bars ──────────────────────────────────────────────────────── */
(function initSkillBars() {
  const fills = qsa('.skill-fill');
  if (!fills.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const w = el.dataset.width || '80';
      gsap.to(el, {
        width: `${w}%`,
        duration: 1.2,
        ease: 'power3.out',
        delay: 0.1,
      });
      observer.unobserve(el);
    });
  }, { threshold: 0.3 });

  fills.forEach(el => observer.observe(el));
})();

/* ─── Testimonial Carousel ──────────────────────────────────────────────────── */
(function initTestimonials() {
  const items = qsa('.testimonial');
  const dots  = qsa('.t-dot');
  const prev  = qs('#tPrev');
  const next  = qs('#tNext');
  if (!items.length) return;

  let current = 0;
  let autoPlay;

  function goTo(idx) {
    const old = current;
    if (idx === old) return;

    items[old].classList.remove('active');
    items[old].classList.add('exit');
    dots[old].classList.remove('active');
    dots[old].setAttribute('aria-selected', 'false');

    setTimeout(() => items[old].classList.remove('exit'), 500);

    current = (idx + items.length) % items.length;
    items[current].classList.add('active');
    dots[current].classList.add('active');
    dots[current].setAttribute('aria-selected', 'true');
  }

  function startAuto() {
    clearInterval(autoPlay);
    autoPlay = setInterval(() => goTo(current + 1), 5000);
  }

  prev.addEventListener('click', () => { goTo(current - 1); startAuto(); });
  next.addEventListener('click', () => { goTo(current + 1); startAuto(); });
  dots.forEach((dot, i) => dot.addEventListener('click', () => { goTo(i); startAuto(); }));

  startAuto();
})();

/* ─── Parallax hero on scroll ───────────────────────────────────────────────── */
(function heroParallax() {
  if (prefersReducedMotion) return;

  ScrollTrigger.create({
    trigger: '.hero',
    start: 'top top',
    end: 'bottom top',
    scrub: true,
    onUpdate: self => {
      const p = self.progress;
      gsap.set('.hero-content', { y: p * 60, opacity: 1 - p * 0.6 });
    }
  });
})();

/* ─── Smooth anchor scrolling ───────────────────────────────────────────────── */
qsa('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = qs(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = nav.offsetHeight + 16;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

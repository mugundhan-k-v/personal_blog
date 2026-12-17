(function() {
  "use strict";

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

  const mouse = {
    nx: 0,
    ny: 0,
    smoothX: 0,
    smoothY: 0,
    clientX: window.innerWidth * 0.5,
    clientY: window.innerHeight * 0.5
  };

  let scrollProgress = 0;

  /**
   * 1. Three.js WebGL 3D Scene (GLSL Fluid Shader Waves + 3D Core + Particle Field)
   */
  function initThreeScene() {
    const canvas = document.getElementById('webgl-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch (err) {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.6, 7.2);

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    // GLSL Fluid Shader Wave Plane
    const waveVertexShader = `
      uniform float uTime;
      uniform vec2 uMouse;
      uniform float uScroll;
      varying float vElevation;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec4 modelPos = modelMatrix * vec4(position, 1.0);

        float wave1 = sin(modelPos.x * 0.65 + uTime * 0.9) * cos(modelPos.z * 0.55 + uTime * 0.7) * 0.48;
        float wave2 = sin((modelPos.x + modelPos.z) * 0.45 - uTime * 0.6 + uScroll * 4.0) * 0.25;
        float dist = distance(modelPos.xz, vec2(uMouse.x * 6.5, -uMouse.y * 4.5));
        float ripple = sin(dist * 1.8 - uTime * 2.6) * exp(-dist * 0.22) * 0.45;

        float elevation = wave1 + wave2 + ripple;
        modelPos.y += elevation;
        vElevation = elevation;

        gl_Position = projectionMatrix * viewMatrix * modelPos;
      }
    `;

    const waveFragmentShader = `
      uniform vec3 uColorDeep;
      uniform vec3 uColorEmerald;
      uniform vec3 uColorCyan;
      varying float vElevation;
      varying vec2 vUv;

      void main() {
        float t = clamp((vElevation + 0.6) * 0.75, 0.0, 1.0);
        vec3 col = mix(uColorDeep, uColorEmerald, smoothstep(0.15, 0.75, t));
        col = mix(col, uColorCyan, smoothstep(0.65, 1.0, t) * 0.55);

        float edgeFade = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x) *
                         smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.78, vUv.y);

        gl_FragColor = vec4(col, edgeFade * 0.42);
      }
    `;

    const waveSegs = window.innerWidth < 768 ? 48 : 88;
    const waveGeo = new THREE.PlaneGeometry(24, 18, waveSegs, waveSegs);
    const waveMat = new THREE.ShaderMaterial({
      vertexShader: waveVertexShader,
      fragmentShader: waveFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uScroll: { value: 0 },
        uColorDeep: { value: new THREE.Color('#050c12') },
        uColorEmerald: { value: new THREE.Color('#18d26e') },
        uColorCyan: { value: new THREE.Color('#38bdf8') }
      },
      wireframe: true,
      transparent: true,
      depthWrite: false
    });

    const waveMesh = new THREE.Mesh(waveGeo, waveMat);
    waveMesh.rotation.x = -Math.PI * 0.38;
    waveMesh.position.set(0, -2.15, -1.5);
    scene.add(waveMesh);

    // Sculpted 3D Data Core (Icosahedron + TorusKnot + Inner Core + Dual Gyro Rings & Satellites)
    const coreGroup = new THREE.Group();
    const getCoreX = () => (window.innerWidth < 1024 ? 0 : 2.15);
    const getCoreY = () => (window.innerWidth < 1024 ? -0.65 : 0.22);
    coreGroup.position.set(getCoreX(), getCoreY(), -0.5);
    scene.add(coreGroup);

    const icoGeo = new THREE.IcosahedronGeometry(1.52, 1);
    const icoMat = new THREE.MeshBasicMaterial({
      color: 0x18d26e,
      wireframe: true,
      transparent: true,
      opacity: 0.34
    });
    const icoMesh = new THREE.Mesh(icoGeo, icoMat);
    coreGroup.add(icoMesh);

    const knotGeo = new THREE.TorusKnotGeometry(0.84, 0.21, 130, 22);
    const knotMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.28
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    coreGroup.add(knotMesh);

    const innerGeo = new THREE.OctahedronGeometry(0.52, 0);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x6ee7b7,
      wireframe: true,
      transparent: true,
      opacity: 0.45
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    coreGroup.add(innerMesh);

    const ringGeo1 = new THREE.TorusGeometry(2.02, 0.014, 12, 96);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x18d26e,
      transparent: true,
      opacity: 0.45
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.14;
    coreGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.28, 0.012, 12, 96);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.35
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.y = Math.PI * 0.32;
    coreGroup.add(ring2);

    // Orbiting Data Satellites on Rings
    const satGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const satMatEmerald = new THREE.MeshBasicMaterial({ color: 0x18d26e });
    const satMatCyan = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const satellites = [];
    for (let i = 0; i < 6; i++) {
      const sat = new THREE.Mesh(satGeo, i % 2 === 0 ? satMatEmerald : satMatCyan);
      const targetRing = i % 2 === 0 ? ring1 : ring2;
      const r = i % 2 === 0 ? 2.02 : 2.28;
      const angle = (i / 6) * Math.PI * 2;
      sat.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
      targetRing.add(sat);
      satellites.push(sat);
    }

    // Drag-to-orbit interaction on #hero3dStage
    let dragRotX = 0;
    let dragRotY = 0;
    let dragVelX = 0;
    let dragVelY = 0;
    let isDraggingStage = false;
    let prevStageX = 0;
    let prevStageY = 0;

    const stage = document.getElementById('hero3dStage');
    if (stage && !prefersReducedMotion) {
      stage.addEventListener('pointerdown', (e) => {
        isDraggingStage = true;
        prevStageX = e.clientX;
        prevStageY = e.clientY;
        if (e.pointerType !== 'touch') {
          stage.setPointerCapture(e.pointerId);
        }
      });

      stage.addEventListener('pointermove', (e) => {
        if (!isDraggingStage) return;
        const dx = e.clientX - prevStageX;
        const dy = e.clientY - prevStageY;
        dragVelY = dx * 0.008;
        dragVelX = dy * 0.008;
        dragRotY += dragVelY;
        dragRotX += dragVelX;
        prevStageX = e.clientX;
        prevStageY = e.clientY;
      });

      const endStageDrag = () => {
        isDraggingStage = false;
      };
      stage.addEventListener('pointerup', endStageDrag);
      stage.addEventListener('pointercancel', endStageDrag);
    }

    // 3D Particle Field
    const particleCount = window.innerWidth < 768 ? 550 : 1200;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 22;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x6ee7b7,
      size: 0.045,
      transparent: true,
      opacity: 0.65
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    });

    const clock = new THREE.Clock();
    const renderLoop = () => {
      const elapsed = clock.getElapsedTime();

      mouse.smoothX += (mouse.nx - mouse.smoothX) * 0.06;
      mouse.smoothY += (mouse.ny - mouse.smoothY) * 0.06;

      waveMat.uniforms.uTime.value = prefersReducedMotion ? 0 : elapsed;
      waveMat.uniforms.uMouse.value.set(mouse.smoothX, mouse.smoothY);
      waveMat.uniforms.uScroll.value = scrollProgress;

      // Scroll-driven spatial camera & artifact choreography
      const targetCamX = mouse.smoothX * 0.45 - scrollProgress * 0.7;
      const targetCamY = 0.6 + mouse.smoothY * 0.3 - scrollProgress * 0.85;
      const targetCamZ = 7.2 - Math.sin(scrollProgress * Math.PI) * 1.1;

      camera.position.x += (targetCamX - camera.position.x) * 0.05;
      camera.position.y += (targetCamY - camera.position.y) * 0.05;
      camera.position.z += (targetCamZ - camera.position.z) * 0.05;
      camera.lookAt(0, -0.25 - scrollProgress * 0.4, -1);

      if (!prefersReducedMotion) {
        if (!isDraggingStage) {
          dragRotX += dragVelX;
          dragRotY += dragVelY;
          dragVelX *= 0.94;
          dragVelY *= 0.94;
        }
        coreGroup.rotation.y = dragRotY + mouse.smoothX * 0.35;
        coreGroup.rotation.x = dragRotX - mouse.smoothY * 0.25;

        icoMesh.rotation.y = elapsed * 0.24 + scrollProgress * 2.4;
        icoMesh.rotation.x = elapsed * 0.14;
        knotMesh.rotation.x = -elapsed * 0.3 + scrollProgress * 1.8;
        knotMesh.rotation.y = elapsed * 0.34;
        innerMesh.rotation.y = -elapsed * 0.45;
        innerMesh.rotation.z = elapsed * 0.25;
        ring1.rotation.z = elapsed * 0.32;
        ring2.rotation.z = -elapsed * 0.24;
        particles.rotation.y = elapsed * 0.03 + mouse.smoothX * 0.12;
        particles.rotation.x = mouse.smoothY * 0.08;
      }

      const baseX = getCoreX();
      const baseY = getCoreY();
      coreGroup.position.x += (baseX - scrollProgress * 2.6 - coreGroup.position.x) * 0.04;
      coreGroup.position.y += (baseY + Math.sin(elapsed * 0.85) * 0.14 - scrollProgress * 0.5 - coreGroup.position.y) * 0.05;

      renderer.render(scene, camera);

      if (!prefersReducedMotion) {
        requestAnimationFrame(renderLoop);
      }
    };

    renderLoop();
  }

  /**
   * 2. Fluid Momentum Scrolling (Lenis) + GSAP ScrollTrigger Choreography
   */
  function initFluidMotion() {
    let lenis = null;

    if (!prefersReducedMotion && typeof Lenis !== 'undefined') {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });
    }

    const updateProgressAndNav = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;

      const bar = document.getElementById('scrollProgress');
      if (bar) {
        bar.style.width = `${(scrollProgress * 100).toFixed(2)}%`;
      }

      const sections = document.querySelectorAll('main > section[id]');
      if (!sections.length) return;
      const navLinks = document.querySelectorAll('#navbar .nav-link');
      let currentId = 'hero';

      sections.forEach((sec) => {
        const top = sec.offsetTop - 220;
        if (window.scrollY >= top) {
          currentId = sec.id;
        }
      });

      navLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
      });
    };

    window.addEventListener('scroll', updateProgressAndNav, { passive: true });
    updateProgressAndNav();

    // Smooth anchor links (Lenis or native)
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;
        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;

        e.preventDefault();
        closeMobileDrawer();

        if (lenis) {
          lenis.scrollTo(targetEl, { offset: -70 });
        } else {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    if (typeof gsap !== 'undefined' && !prefersReducedMotion) {
      if (typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
      }

      if (lenis) {
        lenis.on('scroll', () => {
          updateProgressAndNav();
          if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.update();
        });
        gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
      }

      gsap.from('.reveal-hero', {
        y: 34,
        opacity: 0,
        duration: 1.05,
        stagger: 0.11,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });

      if (typeof ScrollTrigger !== 'undefined') {
        document.querySelectorAll('.reveal-up').forEach((el) => {
          gsap.from(el, {
            y: 40,
            opacity: 0,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true
            }
          });
        });
      }
    } else if (lenis) {
      const raf = (time) => {
        lenis.raf(time);
        updateProgressAndNav();
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  /**
   * 3. Fluid Cursor Aura, Magnetic Buttons & 3D Card Tilt
   */
  function initCursorAnd3DTilt() {
    window.addEventListener('pointermove', (e) => {
      mouse.clientX = e.clientX;
      mouse.clientY = e.clientY;
      mouse.nx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ny = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    if (prefersReducedMotion || isCoarsePointer) return;

    const aura = document.getElementById('cursorAura');
    if (aura) {
      let ax = mouse.clientX;
      let ay = mouse.clientY;
      let visible = false;

      window.addEventListener('pointermove', () => {
        if (!visible) {
          aura.style.opacity = '1';
          visible = true;
        }
      }, { passive: true });

      const moveAura = () => {
        ax += (mouse.clientX - ax) * 0.12;
        ay += (mouse.clientY - ay) * 0.12;
        aura.style.transform = `translate3d(${ax}px, ${ay}px, 0) translate(-50%, -50%)`;
        requestAnimationFrame(moveAura);
      };
      requestAnimationFrame(moveAura);
    }

    // Magnetic Pull
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.24;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.24;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });

    // 3D Tilt Cards
    document.querySelectorAll('.tilt-3d').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - y) * 9;
        const ry = (x - 0.5) * 9;

        card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
        card.style.setProperty('--tilt-glow', '1');
        card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(6px)`;
      });

      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--tilt-glow', '0');
        card.style.transform = '';
      });
    });
  }

  /**
   * 4. Portfolio Category Filter with Fluid Reveal
   */
  function initPortfolioFilter() {
    const buttons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.project-card');
    if (!buttons.length || !cards.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const visibleCards = [];
        cards.forEach((card) => {
          const match = filter === 'all' || card.getAttribute('data-category') === filter;
          card.classList.toggle('is-hidden', !match);
          if (match) visibleCards.push(card);
        });

        if (typeof gsap !== 'undefined' && !prefersReducedMotion) {
          gsap.fromTo(
            visibleCards,
            { opacity: 0, y: 20, scale: 0.97 },
            { opacity: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.05, ease: 'power3.out', clearProps: 'transform,opacity' }
          );
        }

        if (typeof ScrollTrigger !== 'undefined') {
          ScrollTrigger.refresh();
        }
      });
    });
  }

  /**
   * 5. Mobile Drawer Menu
   */
  function closeMobileDrawer() {
    const drawer = document.getElementById('mobileDrawer');
    const btn = document.getElementById('mobileMenuBtn');
    if (!drawer || !btn) return;
    drawer.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    const icon = btn.querySelector('i');
    if (icon) {
      icon.classList.add('bi-list');
      icon.classList.remove('bi-x-lg');
    }
  }

  function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const drawer = document.getElementById('mobileDrawer');
    const topNav = document.getElementById('topNav');
    if (!btn || !drawer) return;

    btn.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
      const icon = btn.querySelector('i');
      if (icon) {
        icon.classList.toggle('bi-list', !isOpen);
        icon.classList.toggle('bi-x-lg', isOpen);
      }
    });

    drawer.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', closeMobileDrawer);
    });

    document.addEventListener('click', (e) => {
      if (drawer.classList.contains('open') && topNav && !topNav.contains(e.target)) {
        closeMobileDrawer();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) {
        closeMobileDrawer();
      }
    });
  }

  /**
   * 6. EmailJS Contact Form
   */
  function initContactForm() {
    if (typeof emailjs !== 'undefined') {
      emailjs.init('FmhAHjdHqo9nWP6gh');
    }

    const form = document.getElementById('contactForm');
    const statusEl = document.getElementById('formStatus');
    if (!form) return;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (typeof emailjs === 'undefined') {
        if (statusEl) statusEl.textContent = 'Email service unavailable right now.';
        return;
      }

      if (statusEl) statusEl.textContent = 'Sending...';

      emailjs.sendForm('service_p8542rg', 'template_tcp9rke', '#contactForm')
        .then(() => {
          if (statusEl) statusEl.textContent = 'Message sent successfully!';
          form.reset();
        }, () => {
          if (statusEl) statusEl.textContent = 'Failed to send message. Please try again later.';
        });
    });
  }


  document.addEventListener('DOMContentLoaded', () => {
    initThreeScene();
    initFluidMotion();
    initCursorAnd3DTilt();
    initPortfolioFilter();
    initMobileMenu();
    initContactForm();
  });
})();

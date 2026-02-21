/* ═══════════════════════════════════════════════
   FlowAI — Main JavaScript
   GSAP Animations, Three.js Hero, Carousel, Navigation
   ═══════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  lucide.createIcons();

  // Register GSAP plugins
  gsap.registerPlugin(ScrollTrigger);

  // ─── Initialize all modules ───
  initNavigation();
  initHeroAnimations();
  initThreeJSBackground();
  initScrollAnimations();
  initTestimonialCarousel();
  initMobileMenu();
});


/* ═══════════════════════════════════════════════
   NAVIGATION
   ═══════════════════════════════════════════════ */
function initNavigation() {
  const navbar = document.getElementById('navbar');
  let lastScrollY = 0;

  // Scroll-based navbar styling
  const updateNavbar = () => {
    const scrollY = window.scrollY;

    if (scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    lastScrollY = scrollY;
  };

  window.addEventListener('scroll', updateNavbar, { passive: true });
  updateNavbar();

  // Smooth scroll for nav links
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const offset = 80; // Navbar height
        const targetPosition = target.getBoundingClientRect().top + window.scrollY - offset;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });

        // Close mobile menu if open
        const mobileMenu = document.getElementById('mobile-menu');
        if (!mobileMenu.classList.contains('hidden')) {
          mobileMenu.classList.add('hidden');
        }
      }
    });
  });
}


/* ═══════════════════════════════════════════════
   MOBILE MENU
   ═══════════════════════════════════════════════ */
function initMobileMenu() {
  const btn = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu');

  btn.addEventListener('click', () => {
    const isOpen = !menu.classList.contains('hidden');
    menu.classList.toggle('hidden');
    btn.setAttribute('aria-expanded', !isOpen);

    // Animate menu items
    if (!isOpen) {
      const links = menu.querySelectorAll('.mobile-nav-link, .btn-primary');
      gsap.fromTo(links,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.4, stagger: 0.08, ease: 'power2.out' }
      );
    }
  });

  // Close on link click
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.add('hidden');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
}


/* ═══════════════════════════════════════════════
   HERO — GSAP Stagger Entrance
   ═══════════════════════════════════════════════ */
function initHeroAnimations() {
  const heroElements = document.querySelectorAll('.hero-anim');

  // Page load stagger animation
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.fromTo(heroElements,
    {
      opacity: 0,
      y: 60,
      filter: 'blur(10px)'
    },
    {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      duration: 1,
      stagger: 0.15,
      delay: 0.3
    }
  );

  // Parallax effect on hero content
  gsap.to('#hero .relative.z-10', {
    y: 100,
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 1
    }
  });
}


/* ═══════════════════════════════════════════════
   THREE.JS — 3D Hero Background
   ═══════════════════════════════════════════════ */
function initThreeJSBackground() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || !window.THREE) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // ─── Particle Field ───
  const particleCount = 800;
  const particleGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 20;
    positions[i3 + 1] = (Math.random() - 0.5) * 20;
    positions[i3 + 2] = (Math.random() - 0.5) * 15;

    // Purple to blue gradient colors
    const t = Math.random();
    colors[i3] = 0.4 + t * 0.2;     // R
    colors[i3 + 1] = 0.1 + t * 0.3; // G
    colors[i3 + 2] = 0.8 + t * 0.2; // B

    sizes[i] = Math.random() * 2 + 0.5;
  }

  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const particleMaterial = new THREE.PointsMaterial({
    size: 0.04,
    vertexColors: true,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });

  const particles = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particles);

  // ─── Floating Geometric Object (Icosahedron) ───
  const icoGeometry = new THREE.IcosahedronGeometry(1.5, 1);
  const icoMaterial = new THREE.MeshBasicMaterial({
    color: 0x7f40ff,
    wireframe: true,
    transparent: true,
    opacity: 0.15
  });
  const icosahedron = new THREE.Mesh(icoGeometry, icoMaterial);
  icosahedron.position.set(3, 0, -3);
  scene.add(icosahedron);

  // Second smaller object
  const torusGeometry = new THREE.TorusKnotGeometry(0.6, 0.2, 64, 16);
  const torusMaterial = new THREE.MeshBasicMaterial({
    color: 0x3b82f6,
    wireframe: true,
    transparent: true,
    opacity: 0.1
  });
  const torusKnot = new THREE.Mesh(torusGeometry, torusMaterial);
  torusKnot.position.set(-3, -1, -4);
  scene.add(torusKnot);

  camera.position.z = 6;

  // ─── Mouse interaction ───
  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  // ─── Animation Loop ───
  let animationId;
  const clock = new THREE.Clock();

  function animate() {
    animationId = requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    // Rotate particles slowly
    particles.rotation.y = elapsed * 0.05;
    particles.rotation.x = elapsed * 0.02;

    // Float the particles up and down
    const posArray = particleGeometry.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      posArray[i3 + 1] += Math.sin(elapsed + i * 0.1) * 0.001;
    }
    particleGeometry.attributes.position.needsUpdate = true;

    // Rotate geometric objects
    icosahedron.rotation.x = elapsed * 0.15;
    icosahedron.rotation.y = elapsed * 0.1;
    icosahedron.position.y = Math.sin(elapsed * 0.5) * 0.5;

    torusKnot.rotation.x = elapsed * 0.2;
    torusKnot.rotation.z = elapsed * 0.12;
    torusKnot.position.y = Math.cos(elapsed * 0.3) * 0.4 - 1;

    // Mouse parallax
    camera.position.x += (mouseX * 0.5 - camera.position.x) * 0.02;
    camera.position.y += (-mouseY * 0.3 - camera.position.y) * 0.02;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }

  animate();

  // ─── Resize Handler ───
  const handleResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  };

  window.addEventListener('resize', handleResize, { passive: true });

  // ─── Performance: Pause when not visible ───
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (!animationId) animate();
      } else {
        cancelAnimationFrame(animationId);
        animationId = null;
      }
    });
  }, { threshold: 0.1 });

  observer.observe(canvas);
}


/* ═══════════════════════════════════════════════
   SCROLL ANIMATIONS (GSAP ScrollTrigger)
   ═══════════════════════════════════════════════ */
function initScrollAnimations() {

  // ─── Section Headers ───
  document.querySelectorAll('.section-label, .section-title, .section-subtitle').forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none'
        }
      }
    );
  });

  // ─── Feature Cards — Staggered Reveal ───
  const featureCards = document.querySelectorAll('.feature-card');
  if (featureCards.length) {
    gsap.fromTo(featureCards,
      { opacity: 0, y: 60, scale: 0.95 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '#features .grid',
          start: 'top 80%',
          toggleActions: 'play none none none'
        }
      }
    );
  }

  // ─── Timeline Steps — Progressive Reveal ───
  const stepItems = document.querySelectorAll('.step-item');
  stepItems.forEach((item, index) => {
    const direction = index % 2 === 0 ? -60 : 60;

    gsap.fromTo(item,
      { opacity: 0, x: window.innerWidth < 1024 ? 0 : direction, y: window.innerWidth < 1024 ? 40 : 0 },
      {
        opacity: 1,
        x: 0,
        y: 0,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: item,
          start: 'top 80%',
          toggleActions: 'play none none none'
        }
      }
    );

    // Animate the step dot
    const dot = item.querySelector('.step-dot');
    if (dot) {
      gsap.fromTo(dot,
        { scale: 0, rotation: -180 },
        {
          scale: 1,
          rotation: 0,
          duration: 0.6,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: item,
            start: 'top 80%',
            toggleActions: 'play none none none'
          }
        }
      );
    }
  });

  // ─── Timeline Line — Draw In ───
  const timelineLine = document.querySelector('.timeline-line');
  if (timelineLine) {
    gsap.fromTo(timelineLine,
      { scaleY: 0, transformOrigin: 'top center' },
      {
        scaleY: 1,
        duration: 1.5,
        ease: 'power1.inOut',
        scrollTrigger: {
          trigger: '#how-it-works',
          start: 'top 70%',
          end: 'bottom 50%',
          scrub: 1
        }
      }
    );
  }

  // ─── Pricing Cards — Staggered Reveal ───
  const pricingCards = document.querySelectorAll('.pricing-card');
  if (pricingCards.length) {
    gsap.fromTo(pricingCards,
      { opacity: 0, y: 60, scale: 0.9 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.7,
        stagger: 0.15,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '#pricing .grid',
          start: 'top 80%',
          toggleActions: 'play none none none'
        }
      }
    );
  }

  // ─── CTA Section ───
  const ctaTitle = document.querySelector('.cta-title');
  const ctaSubtitle = document.querySelector('.cta-subtitle');
  const ctaButtons = document.querySelector('.cta-buttons');

  if (ctaTitle) {
    gsap.fromTo([ctaTitle, ctaSubtitle, ctaButtons],
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '#cta',
          start: 'top 75%',
          toggleActions: 'play none none none'
        }
      }
    );
  }

  // ─── Testimonial Section ───
  const testimonialCarousel = document.querySelector('.testimonial-carousel');
  if (testimonialCarousel) {
    gsap.fromTo(testimonialCarousel,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: testimonialCarousel,
          start: 'top 80%',
          toggleActions: 'play none none none'
        }
      }
    );
  }
}


/* ═══════════════════════════════════════════════
   TESTIMONIAL CAROUSEL
   ═══════════════════════════════════════════════ */
function initTestimonialCarousel() {
  const track = document.getElementById('testimonial-track');
  const slides = document.querySelectorAll('.testimonial-slide');
  const dots = document.querySelectorAll('.carousel-dot');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');

  if (!track || slides.length === 0) return;

  let currentSlide = 0;
  const totalSlides = slides.length;
  let autoPlayInterval;

  // Go to specific slide
  function goToSlide(index) {
    if (index < 0) index = totalSlides - 1;
    if (index >= totalSlides) index = 0;

    currentSlide = index;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;

    // Update dots
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentSlide);
      dot.classList.toggle('bg-brand-500', i === currentSlide);
      dot.classList.toggle('bg-white/20', i !== currentSlide);
      dot.setAttribute('aria-selected', i === currentSlide);
    });
  }

  // Controls
  prevBtn.addEventListener('click', () => {
    goToSlide(currentSlide - 1);
    resetAutoPlay();
  });

  nextBtn.addEventListener('click', () => {
    goToSlide(currentSlide + 1);
    resetAutoPlay();
  });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      goToSlide(i);
      resetAutoPlay();
    });
  });

  // Auto-play
  function startAutoPlay() {
    autoPlayInterval = setInterval(() => {
      goToSlide(currentSlide + 1);
    }, 5000);
  }

  function resetAutoPlay() {
    clearInterval(autoPlayInterval);
    startAutoPlay();
  }

  // Pause on hover
  const carouselContainer = document.querySelector('.testimonial-carousel');
  carouselContainer.addEventListener('mouseenter', () => clearInterval(autoPlayInterval));
  carouselContainer.addEventListener('mouseleave', () => startAutoPlay());

  // Touch/swipe support
  let touchStartX = 0;
  let touchEndX = 0;

  track.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goToSlide(currentSlide + 1);
      } else {
        goToSlide(currentSlide - 1);
      }
      resetAutoPlay();
    }
  }, { passive: true });

  // Keyboard navigation
  carouselContainer.setAttribute('tabindex', '0');
  carouselContainer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      goToSlide(currentSlide - 1);
      resetAutoPlay();
    } else if (e.key === 'ArrowRight') {
      goToSlide(currentSlide + 1);
      resetAutoPlay();
    }
  });

  // Initialize
  goToSlide(0);
  startAutoPlay();
}

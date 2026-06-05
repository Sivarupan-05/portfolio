/**
 * SIVA RUPAN K. PORTFOLIO - JS CONTROLLER
 * Fully responsive, interactive logic, and animations.
 */

document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================
  // 1. PRELOADER
  // ==========================================
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    if (preloader) {
      preloader.style.opacity = '0';
      preloader.style.visibility = 'hidden';
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 600);
    }
    // Initialize AOS after window loads to prevent height calculation issues
    if (typeof AOS !== 'undefined') {
      AOS.init({
        duration: 800,
        easing: 'ease-in-out',
        once: true,
        mirror: false
      });
    }
  });

  // Fallback in case load event takes too long
  setTimeout(() => {
    if (preloader && preloader.style.display !== 'none') {
      preloader.style.opacity = '0';
      preloader.style.visibility = 'hidden';
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 600);
    }
    if (typeof AOS !== 'undefined') {
      AOS.init({
        duration: 800,
        easing: 'ease-in-out',
        once: true
      });
    }
  }, 3000);

  // ==========================================
  // 2. THEME SWITCHER (DARK/LIGHT)
  // ==========================================
  const themeToggleBtn = document.getElementById('theme-toggle');
  const currentTheme = localStorage.getItem('theme') || 'dark';

  // Apply saved theme on load
  document.documentElement.setAttribute('data-theme', currentTheme);
  document.body.setAttribute('data-theme', currentTheme);
  updateThemeIcon(currentTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      let theme = document.body.getAttribute('data-theme');
      let newTheme = 'dark';
      
      if (theme === 'dark') {
        newTheme = 'light';
      }
      
      document.documentElement.setAttribute('data-theme', newTheme);
      document.body.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      updateThemeIcon(newTheme);
      
      // Update particles colors dynamically if canvas exists
      if (typeof initParticles === 'function') {
        initParticles();
      }
    });
  }

  function updateThemeIcon(theme) {
    const icon = themeToggleBtn ? themeToggleBtn.querySelector('i') : null;
    if (icon) {
      if (theme === 'light') {
        icon.className = 'fa-solid fa-moon';
      } else {
        icon.className = 'fa-solid fa-sun';
      }
    }
  }

  // ==========================================
  // 3. CUSTOM CURSOR
  // ==========================================
  const cursorDot = document.querySelector('.custom-cursor-dot');
  const cursorOutline = document.querySelector('.custom-cursor-outline');
  
  let mouseX = 0;
  let mouseY = 0;
  let outlineX = 0;
  let outlineY = 0;

  // Only run custom cursor logic if device supports hover (desktop)
  if (window.matchMedia('(hover: hover)').matches) {
    if (cursorDot && cursorOutline) {
      cursorDot.style.opacity = '1';
      cursorOutline.style.opacity = '1';

      window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
      });

      // Smooth custom cursor follow (Lerp)
      const animateOutline = () => {
        const ease = 0.15; // Speed of outline following
        outlineX += (mouseX - outlineX) * ease;
        outlineY += (mouseY - outlineY) * ease;
        
        cursorOutline.style.left = `${outlineX}px`;
        cursorOutline.style.top = `${outlineY}px`;
        
        requestAnimationFrame(animateOutline);
      };
      requestAnimationFrame(animateOutline);

      // Add hover states for interactive items
      const interactives = document.querySelectorAll('a, button, input, textarea, .filter-btn, .social-icon-btn, [role="button"]');
      interactives.forEach(item => {
        item.addEventListener('mouseenter', () => {
          document.body.classList.add('custom-cursor-hover');
        });
        item.addEventListener('mouseleave', () => {
          document.body.classList.remove('custom-cursor-hover');
        });
      });
    }
  }

  // ==========================================
  // 4. INTERACTIVE CANVAS PARTICLES
  // ==========================================
  const canvas = document.getElementById('particle-canvas');
  let ctx = null;
  let particlesArray = [];
  let mouse = { x: null, y: null, radius: 120 };

  if (canvas) {
    ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
      mouse.x = null;
      mouse.y = null;
    });

    window.addEventListener('resize', () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    });

    class Particle {
      constructor(x, y, directionX, directionY, size, color) {
        this.x = x;
        this.y = y;
        this.directionX = directionX;
        this.directionY = directionY;
        this.size = size;
        this.color = color;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.fill();
      }

      update() {
        // Bounce off canvas boundaries
        if (this.x > canvas.width || this.x < 0) {
          this.directionX = -this.directionX;
        }
        if (this.y > canvas.height || this.y < 0) {
          this.directionY = -this.directionY;
        }

        // Particle attraction to mouse
        if (mouse.x !== null && mouse.y !== null) {
          let dx = mouse.x - this.x;
          let dy = mouse.y - this.y;
          let distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < mouse.radius) {
            // Apply subtle gravity towards mouse
            this.x += dx * 0.02;
            this.y += dy * 0.02;
          }
        }

        // Standard movement
        this.x += this.directionX;
        this.y += this.directionY;
        this.draw();
      }
    }

    function initParticles() {
      particlesArray = [];
      const theme = document.body.getAttribute('data-theme') || 'dark';
      
      // Determine density and colors based on theme
      const numberOfParticles = Math.floor((canvas.width * canvas.height) / 11000);
      const color = theme === 'light' ? 'rgba(99, 102, 241, 0.25)' : 'rgba(99, 102, 241, 0.18)';
      
      for (let i = 0; i < numberOfParticles; i++) {
        let size = (Math.random() * 2) + 1;
        let x = (Math.random() * ((canvas.width - size * 2) - (size * 2)) + size * 2);
        let y = (Math.random() * ((canvas.height - size * 2) - (size * 2)) + size * 2);
        let directionX = (Math.random() * 0.4) - 0.2;
        let directionY = (Math.random() * 0.4) - 0.2;
        
        particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
      }
    }

    function connectParticles() {
      const theme = document.body.getAttribute('data-theme') || 'dark';
      let maxDistance = 110;
      
      for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
          let dx = particlesArray[a].x - particlesArray[b].x;
          let dy = particlesArray[a].y - particlesArray[b].y;
          let distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < maxDistance) {
            let alpha = (1 - (distance / maxDistance)) * 0.15;
            let strokeColor = theme === 'light' 
              ? `rgba(79, 70, 229, ${alpha})` 
              : `rgba(99, 102, 241, ${alpha})`;
            
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
            ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
            ctx.stroke();
          }
        }
      }
    }

    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
      }
      connectParticles();
      requestAnimationFrame(animateParticles);
    }

    initParticles();
    animateParticles();
  }

  // ==========================================
  // 5. ANIMATED TYPING EFFECT
  // ==========================================
  const typedTextSpan = document.querySelector(".typed-text");
  const textArray = ["Full-Stack Developer", "AI Automation Enthusiast", "IoT Innovator"];
  const typingSpeed = 80;
  const erasingSpeed = 40;
  const newTextDelay = 2000; // Delay between titles
  let textArrayIndex = 0;
  let charIndex = 0;

  function type() {
    if (typedTextSpan) {
      if (charIndex < textArray[textArrayIndex].length) {
        typedTextSpan.textContent += textArray[textArrayIndex].charAt(charIndex);
        charIndex++;
        setTimeout(type, typingSpeed);
      } else {
        setTimeout(erase, newTextDelay);
      }
    }
  }

  function erase() {
    if (typedTextSpan) {
      if (charIndex > 0) {
        typedTextSpan.textContent = textArray[textArrayIndex].substring(0, charIndex - 1);
        charIndex--;
        setTimeout(erase, erasingSpeed);
      } else {
        textArrayIndex++;
        if (textArrayIndex >= textArray.length) textArrayIndex = 0;
        setTimeout(type, typingSpeed + 500);
      }
    }
  }

  // Initiate typing loop
  if (typedTextSpan && textArray.length) {
    setTimeout(type, 1000);
  }

  // ==========================================
  // 6. STATISTICS COUNTER
  // ==========================================
  const counters = document.querySelectorAll('.counter-number');
  const countSpeed = 200; // The lower, the faster the count

  const startCounters = () => {
    counters.forEach(counter => {
      const updateCount = () => {
        const target = +counter.getAttribute('data-target');
        const count = +counter.innerText;
        const inc = target / countSpeed;

        if (count < target) {
          counter.innerText = Math.ceil(count + inc);
          setTimeout(updateCount, 15);
        } else {
          counter.innerText = target + (counter.getAttribute('data-suffix') || '');
        }
      };
      updateCount();
    });
  };

  // Intersection Observer for stats section
  const statsSection = document.querySelector('.about-section');
  if (statsSection && counters.length > 0) {
    const statsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          startCounters();
          observer.unobserve(entry.target); // Trigger only once
        }
      });
    }, { threshold: 0.2 });

    statsObserver.observe(statsSection);
  }

  // ==========================================
  // 7. SKILLS PROGRESS BARS
  // ==========================================
  const progressBars = document.querySelectorAll('.skill-progress-bar');
  
  const animateProgressBars = () => {
    progressBars.forEach(bar => {
      const targetWidth = bar.getAttribute('data-width');
      bar.style.width = targetWidth;
    });
  };

  const skillsSection = document.querySelector('.skills-section');
  if (skillsSection && progressBars.length > 0) {
    const skillsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateProgressBars();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    skillsObserver.observe(skillsSection);
  }

  // ==========================================
  // 8. PROJECTS FILTERING
  // ==========================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      // Remove active class from all buttons
      filterBtns.forEach(button => button.classList.remove('active'));
      // Add active to current
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        // Toggle visibility with smooth scaling
        if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
          card.classList.remove('filtered-out');
        } else {
          card.classList.add('filtered-out');
        }
      });
      
      // Refresh AOS layout anchors
      if (typeof AOS !== 'undefined') {
        AOS.refresh();
      }
    });
  });

  // ==========================================
  // 9. ACTIVE NAVBAR LINK TRACKING & SMOOTH SCROLL
  // ==========================================
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link-custom');
  const navbar = document.querySelector('.navbar-custom');
  const navbarCollapse = document.querySelector('.navbar-collapse-custom');
  const navbarToggler = document.querySelector('.navbar-toggler-custom');

  // Change navbar background on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('navbar-scrolled');
    } else {
      navbar.classList.remove('navbar-scrolled');
    }

    // Scroll to Top visibility
    const scrollToTopBtn = document.getElementById('scroll-to-top');
    if (scrollToTopBtn) {
      if (window.scrollY > 400) {
        scrollToTopBtn.classList.add('show');
      } else {
        scrollToTopBtn.classList.remove('show');
      }
    }

    // Active nav links tracker
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });

  // Close mobile navigation menu on click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navbarCollapse && navbarCollapse.classList.contains('show')) {
        navbarCollapse.classList.remove('show');
        if (navbarToggler) navbarToggler.classList.remove('open');
      }
    });
  });

  // Toggle Hamburger menu
  if (navbarToggler) {
    navbarToggler.addEventListener('click', () => {
      navbarToggler.classList.toggle('open');
      if (navbarCollapse) navbarCollapse.classList.toggle('show');
    });
  }

  // Scroll to top click event
  const scrollToTopBtn = document.getElementById('scroll-to-top');
  if (scrollToTopBtn) {
    scrollToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // ==========================================
  // 10. CONTACT FORM VALIDATION
  // ==========================================
  const contactForm = document.getElementById('contact-form');
  const alertContainer = document.getElementById('form-status');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      let isValid = true;
      
      const nameInput = document.getElementById('name');
      const emailInput = document.getElementById('email');
      const subjectInput = document.getElementById('subject');
      const messageInput = document.getElementById('message');

      // Helper function to show error
      const showError = (input, show) => {
        const group = input.closest('.form-group-custom');
        const feedback = group.querySelector('.form-feedback');
        if (show) {
          feedback.style.display = 'block';
          input.style.borderColor = '#ef4444';
          isValid = false;
        } else {
          feedback.style.display = 'none';
          input.style.borderColor = '';
        }
      };

      // Validate Name
      if (nameInput.value.trim() === '') {
        showError(nameInput, true);
      } else {
        showError(nameInput, false);
      }

      // Validate Email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailInput.value.trim())) {
        showError(emailInput, true);
      } else {
        showError(emailInput, false);
      }

      // Validate Subject
      if (subjectInput.value.trim() === '') {
        showError(subjectInput, true);
      } else {
        showError(subjectInput, false);
      }

      // Validate Message
      if (messageInput.value.trim() === '') {
        showError(messageInput, true);
      } else {
        showError(messageInput, false);
      }

      // Form Submission Simulation
      if (isValid) {
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.innerHTML;
        
        // Show loading state
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-2"></i> Sending...';
        
        setTimeout(() => {
          // Success Response
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnText;
          
          if (alertContainer) {
            alertContainer.className = 'form-status-alert alert-success';
            alertContainer.style.background = 'rgba(16, 185, 129, 0.1)';
            alertContainer.style.border = '1px solid rgba(16, 185, 129, 0.2)';
            alertContainer.style.color = '#10b981';
            alertContainer.innerHTML = '<i class="fa-solid fa-circle-check me-2"></i> Thank you! Your message has been sent successfully. Siva will get back to you soon.';
            alertContainer.style.display = 'block';
          }
          
          contactForm.reset();
          
          // Clear notification after 5s
          setTimeout(() => {
            if (alertContainer) alertContainer.style.display = 'none';
          }, 5000);
        }, 1800);
      }
    });

    // Reset error styling on input change
    const allFormInputs = contactForm.querySelectorAll('.form-control-custom');
    allFormInputs.forEach(input => {
      input.addEventListener('input', () => {
        const group = input.closest('.form-group-custom');
        const feedback = group.querySelector('.form-feedback');
        feedback.style.display = 'none';
        input.style.borderColor = '';
      });
    });
  }
});

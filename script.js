/**
 * PORTFOLIO HAWA POUYE - DIRECTRICE ARTISTIQUE & BRAND DESIGNER
 * Script JavaScript Principal & Interactions
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileMenu();
  initDynamicProjects();
  initProjectFilters();
  initLightbox();
  initContactForm();
  initActiveNavLink();
});

/* 1. GESTION DU HEADER AU SCROLL */
function initHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

/* 2. MENU MOBILE RESPONSIVE AVEC OVERLAY & VERROUILLAGE */
function initMobileMenu() {
  const toggleBtn = document.querySelector('.mobile-toggle');
  const navMenu = document.querySelector('.nav-menu');
  if (!toggleBtn || !navMenu) return;

  // Création du backdrop s'il n'existe pas
  let backdrop = document.querySelector('.nav-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'nav-backdrop';
    document.body.appendChild(backdrop);
  }

  const openMenu = () => {
    navMenu.classList.add('active');
    toggleBtn.classList.add('active');
    toggleBtn.innerHTML = '<i class="fas fa-times"></i>';
    backdrop.classList.add('active');
    document.body.classList.add('mobile-nav-open');
  };

  const closeMenu = () => {
    navMenu.classList.remove('active');
    toggleBtn.classList.remove('active');
    toggleBtn.innerHTML = '<i class="fas fa-bars"></i>';
    backdrop.classList.remove('active');
    document.body.classList.remove('mobile-nav-open');
  };

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = navMenu.classList.contains('active');
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  backdrop.addEventListener('click', closeMenu);

  // Fermer le menu au clic sur un lien
  navMenu.querySelectorAll('.nav-link, a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Fermer à la touche Échap
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('active')) {
      closeMenu();
    }
  });

  // Fermer si la fenêtre est redimensionnée au-delà de 991px
  window.addEventListener('resize', () => {
    if (window.innerWidth > 991 && navMenu.classList.contains('active')) {
      closeMenu();
    }
  }, { passive: true });
}

/* 3. SURBRILLANCE DU LIEN ACTIF */
function initActiveNavLink() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link');
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

/* 3bis. CHARGEMENT DYNAMIQUE DES PROJETS DU BACK-OFFICE */
function initDynamicProjects() {
  const grid = document.getElementById('portfolioGrid');
  if (!grid) return;

  const stored = localStorage.getItem('HAWA_PORTFOLIO_PROJECTS');
  if (!stored) return;

  try {
    const projects = JSON.parse(stored);
    if (!Array.isArray(projects)) return;

    // Récupérer les projets personnalisés créés dans le Back-Office
    const customProjects = projects.filter(p => p.id && p.id.startsWith('proj-'));
    if (!customProjects.length) return;

    customProjects.forEach(proj => {
      if (grid.querySelector(`[data-project-id="${proj.id}"]`)) return;

      const card = document.createElement('div');
      card.className = 'project-card';
      card.setAttribute('data-category', proj.category || 'branding');
      card.setAttribute('data-lightbox', '');
      card.setAttribute('data-title', proj.title);
      card.setAttribute('data-category-label', proj.categoryLabel || proj.category);
      card.setAttribute('data-src', proj.cover || 'hawa/photo couverture .jpeg');
      card.setAttribute('data-project-id', proj.id);

      if (proj.gallery && proj.gallery.length) {
        card.setAttribute('data-gallery', JSON.stringify([
          { src: proj.cover, title: proj.title },
          ...proj.gallery
        ]));
      }

      const tagsHtml = (proj.tags || []).map(t => `<span class="tag-pill">${t}</span>`).join(' ');

      card.innerHTML = `
        <div class="project-thumb">
          <img src="${proj.cover || 'hawa/photo couverture .jpeg'}" alt="${proj.title}">
          <span class="project-badge-count" style="background: var(--primary);">
            <i class="fas fa-sparkles"></i> Nouveau
          </span>
          <div class="project-overlay-btn"><span class="overlay-circle"><i class="fas fa-search-plus"></i></span></div>
        </div>
        <div class="project-info">
          <div class="project-meta">
            <span class="project-cat">${proj.categoryLabel || proj.category}</span>
            <span class="project-year">${proj.year || '2026'}</span>
          </div>
          <h3 class="project-name">${proj.title}</h3>
          <p class="project-excerpt">${proj.excerpt || ''}</p>
          <div class="project-tags">${tagsHtml}</div>
        </div>
      `;

      grid.prepend(card);
    });
  } catch (err) {
    console.warn('Erreur chargement projets dynamiques:', err);
  }
}

/* 4. FILTRES DE PROJETS DYNAMIQUES */
function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card[data-category]');
  if (!filterBtns.length || !projectCards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Activer le bouton sélectionné
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        if (filterValue === 'all' || cardCategory === filterValue || cardCategory.includes(filterValue)) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 300);
        }
      });
    });
  });
}

/* 5. VISIONNEUSE LIGHTBOX INTERACTIVE (MULTI-IMAGES & ZOOM) */
let currentGallery = [];
let currentIndex = 0;

function initLightbox() {
  const modal = document.getElementById('lightboxModal');
  if (!modal) return;

  const closeBtn = modal.querySelector('.lightbox-close-btn');
  const prevBtn = modal.querySelector('.lightbox-nav-btn.prev');
  const nextBtn = modal.querySelector('.lightbox-nav-btn.next');

  // Attacher les écouteurs aux éléments ouvrables
  document.querySelectorAll('[data-lightbox]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const title = el.getAttribute('data-title') || 'Projet';
      const category = el.getAttribute('data-category-label') || 'Portfolio';
      const galleryData = el.getAttribute('data-gallery');

      if (galleryData) {
        try {
          currentGallery = JSON.parse(galleryData);
        } catch (err) {
          currentGallery = [{ src: el.getAttribute('data-src') || el.querySelector('img')?.src, title }];
        }
      } else {
        const src = el.getAttribute('data-src') || el.querySelector('img')?.src;
        currentGallery = [{ src, title }];
      }

      currentIndex = 0;
      openLightbox(title, category);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', showPrevImage);
  if (nextBtn) nextBtn.addEventListener('click', showNextImage);

  // Fermeture au clic en dehors de la boîte
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeLightbox();
  });

  // Raccourcis clavier
  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPrevImage();
    if (e.key === 'ArrowRight') showNextImage();
  });
}

function openLightbox(title, category) {
  const modal = document.getElementById('lightboxModal');
  if (!modal) return;

  document.body.style.overflow = 'hidden';
  modal.classList.add('active');

  const titleEl = modal.querySelector('#lightboxTitle');
  const catEl = modal.querySelector('#lightboxCat');
  if (titleEl) titleEl.textContent = title;
  if (catEl) catEl.textContent = category;

  renderLightboxSlide();
}

function closeLightbox() {
  const modal = document.getElementById('lightboxModal');
  if (!modal) return;
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

function showPrevImage() {
  if (!currentGallery.length) return;
  currentIndex = (currentIndex - 1 + currentGallery.length) % currentGallery.length;
  renderLightboxSlide();
}

function showNextImage() {
  if (!currentGallery.length) return;
  currentIndex = (currentIndex + 1) % currentGallery.length;
  renderLightboxSlide();
}

function renderLightboxSlide() {
  const modal = document.getElementById('lightboxModal');
  if (!modal || !currentGallery.length) return;

  const currentItem = currentGallery[currentIndex];
  const mainImg = modal.querySelector('#lightboxImg');
  const counter = modal.querySelector('#lightboxCounter');
  const thumbsContainer = modal.querySelector('#lightboxThumbs');
  const prevBtn = modal.querySelector('.lightbox-nav-btn.prev');
  const nextBtn = modal.querySelector('.lightbox-nav-btn.next');

  if (mainImg) {
    mainImg.src = currentItem.src;
    mainImg.alt = currentItem.title || 'Aperçu du projet';
  }

  if (counter) {
    counter.textContent = `${currentIndex + 1} / ${currentGallery.length}`;
  }

  // Afficher ou masquer les boutons Précédent/Suivant si une seule image
  if (currentGallery.length <= 1) {
    if (prevBtn) prevBtn.style.display = 'none';
    if (nextBtn) nextBtn.style.display = 'none';
    if (thumbsContainer) thumbsContainer.innerHTML = '';
  } else {
    if (prevBtn) prevBtn.style.display = 'flex';
    if (nextBtn) nextBtn.style.display = 'flex';

    // Rendu des miniatures
    if (thumbsContainer) {
      thumbsContainer.innerHTML = currentGallery.map((item, idx) => `
        <div class="lightbox-thumb-item ${idx === currentIndex ? 'active' : ''}" onclick="selectLightboxSlide(${idx})">
          <img src="${item.src}" alt="Miniature ${idx + 1}">
        </div>
      `).join('');
    }
  }
}

window.selectLightboxSlide = function(idx) {
  currentIndex = idx;
  renderLightboxSlide();
};

/* 6. FORMULAIRE DE CONTACT & ENVOI RÉEL PAR EMAIL */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nameInput = form.querySelector('[name="name"]');
    const emailInput = form.querySelector('[name="email"]');
    const serviceInput = form.querySelector('[name="service"]');
    const budgetInput = form.querySelector('[name="budget"]');
    const messageInput = form.querySelector('[name="message"]');
    const submitBtn = form.querySelector('button[type="submit"]');

    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const service = serviceInput ? serviceInput.value : '';
    const budget = budgetInput ? budgetInput.value : '';
    const message = messageInput ? messageInput.value.trim() : '';

    if (!name || !email || !message) {
      showToast('⚠️ Veuillez remplir tous les champs obligatoires (Nom, Email, Message).', 'warning');
      return;
    }

    // État de chargement sur le bouton
    const originalBtnHTML = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Envoi en cours...</span> <span class="arrow"><i class="fas fa-spinner fa-spin"></i></span>';
    }

    try {
      // Envoi asynchrone sécurisé via FormSubmit vers pouye.hawa@ugb.edu.sn
      const response = await fetch('https://formsubmit.co/ajax/pouye.hawa@ugb.edu.sn', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          _subject: `Nouveau projet client - ${name} (${service})`,
          Nom: name,
          Email: email,
          Prestation: service,
          Budget: budget,
          Message: message,
          _captcha: 'false'
        })
      });

      if (response.ok) {
        showToast(`✨ Merci ${name} ! Votre demande a bien été envoyée avec succès à pouye.hawa@ugb.edu.sn. Hawa vous répondra très rapidement.`, 'success');
        form.reset();
      } else {
        throw new Error('Erreur de transmission');
      }
    } catch (err) {
      console.warn('FormSubmit AJAX fallback vers mailto / form submit:', err);
      
      // En cas de consultation hors-ligne ou restriction CORS locale (file://) :
      // On prépare un mailto direct prêt à l'envoi pour garantir la réception du message
      const mailtoSubject = encodeURIComponent(`Demande de projet - ${name} (${service})`);
      const mailtoBody = encodeURIComponent(
        `Nom: ${name}\n` +
        `Email: ${email}\n` +
        `Prestation souhaitée: ${service}\n` +
        `Budget estimé: ${budget}\n\n` +
        `Message:\n${message}`
      );
      
      window.location.href = `mailto:pouye.hawa@ugb.edu.sn?subject=${mailtoSubject}&body=${mailtoBody}`;
      showToast(`✨ Votre logiciel de messagerie a été ouvert pour envoyer directement votre message à pouye.hawa@ugb.edu.sn !`, 'success');
      form.reset();
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHTML;
      }
    }
  });
}

function showToast(message, type = 'success') {
  let toast = document.getElementById('siteToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'siteToast';
    toast.className = 'toast-notice';
    document.body.appendChild(toast);
  }

  const icon = type === 'success' 
    ? '<i class="fas fa-check-circle" style="color: #10b981; font-size: 1.3rem;"></i>' 
    : '<i class="fas fa-exclamation-triangle" style="color: #f59e0b; font-size: 1.3rem;"></i>';
  
  toast.innerHTML = `${icon} <div>${message}</div>`;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 5000);
}

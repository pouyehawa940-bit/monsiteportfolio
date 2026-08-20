/**
 * BACK-OFFICE CMS - HAWA POUYE GRAPHISME
 */

const STORAGE_KEY = 'HAWA_GRAPHISME_PROJECTS';
const AUTH_KEY = 'HAWA_ADMIN_AUTH';

const DEFAULT_PROJECTS = [
  {
    id: 'cafe-ndar',
    title: 'Café Ndar',
    category: 'branding',
    categoryLabel: 'Branding & Identité',
    year: '2024',
    client: 'Café Ndar Saint-Louis',
    excerpt: 'Identité visuelle complète célébrant la culture et le café traditionnel de Saint-Louis.',
    tags: ['Logo Design', 'Packaging', 'Papeterie'],
    cover: 'branding/cafe-ndar/cover.jpg',
    url: 'branding.html#cafe-ndar',
    galleryCount: 7
  },
  {
    id: 'safaa-lips',
    title: 'Safaa Lips',
    category: 'branding',
    categoryLabel: 'Branding Cosmétique',
    year: '2024',
    client: 'Safaa Lips Cosmetics',
    excerpt: 'Univers visuel glamour et sophistiqué pour une marque innovante de cosmétiques des lèvres.',
    tags: ['Cosmetics', 'Luxury', 'Packaging'],
    cover: 'branding/safaa-lips/cover.jpg',
    url: 'branding.html#safaa-lips',
    galleryCount: 7
  },
  {
    id: 'festival-ndawrabine',
    title: 'Festival Ndawrabine',
    category: 'affiches',
    categoryLabel: 'Affiches & Événements',
    year: '2024',
    client: 'Comité Culturel Ndawrabine',
    excerpt: 'Création visuelle vibrante et dynamique pour le festival culturel et traditionnel Ndawrabine.',
    tags: ['Affiche', 'Culture', 'Typography'],
    cover: 'affiches/festival-ndawrabine/cover.jpg',
    url: 'affiches.html#festival-ndawrabine',
    galleryCount: 1
  },
  {
    id: 'dakar-hub-tech',
    title: 'Dakar Hub Tech',
    category: 'branding',
    categoryLabel: 'Logofolio Tech',
    year: '2025',
    client: 'Dakar Hub Tech',
    excerpt: 'Identité visuelle moderne pour un hub d\'innovation digital.',
    tags: ['Tech', 'Hub', 'Logo'],
    cover: 'Logofolio/Dakar-hub-tech.jpg',
    url: 'branding.html',
    galleryCount: 1
  },
  {
    id: 'manger-bio',
    title: 'Manger Bio',
    category: 'affiches',
    categoryLabel: 'Santé & Nutrition',
    year: '2025',
    client: 'Campagne Nutrition & Santé',
    excerpt: 'Affiche percutante et chaleureuse pour promouvoir l\'alimentation saine et les produits bio.',
    tags: ['Bio', 'Santé', 'Affiche'],
    cover: 'recent/MANGER-BIO.jpg',
    url: 'affiches.html',
    galleryCount: 1
  },
  {
    id: 'octobre-rose',
    title: 'Octobre Rose',
    category: 'affiches',
    categoryLabel: 'Sensibilisation',
    year: '2025',
    client: 'Action Citoyenne & Santé',
    excerpt: 'Visuel engagé et élégant pour la campagne de sensibilisation et dépistage.',
    tags: ['Solidarité', 'Santé', 'Campagne'],
    cover: 'recent/octobre-rose.jpg',
    url: 'affiches.html',
    galleryCount: 1
  },
  {
    id: 'bs-calendrier-2026',
    title: 'BS Calendrier Officiel 2026',
    category: 'covers',
    categoryLabel: 'Édition & Calendrier',
    year: '2026',
    client: 'BS Consulting',
    excerpt: 'Direction artistique et mise en page du calendrier annuel BS Consulting 2026.',
    tags: ['Calendrier', 'Print', 'PDF'],
    cover: 'affiches/bs-consulting/cover.jpg',
    url: 'campagnes.html',
    galleryCount: 1
  }
];

let projectsList = [];
let currentGalleryBase64 = [];

document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  loadProjects();
  renderAdminProjects();
});

function checkAuth() {
  const isAuth = sessionStorage.getItem(AUTH_KEY) === 'true';
  const overlay = document.getElementById('adminLoginOverlay');
  if (overlay) overlay.style.display = isAuth ? 'none' : 'flex';
}

function handleAdminLogin(e) {
  e.preventDefault();
  const pinInput = document.getElementById('adminPin');
  const val = pinInput.value.trim().toLowerCase();

  if (val === 'hawa2026' || val === 'admin' || val === 'hawa') {
    sessionStorage.setItem(AUTH_KEY, 'true');
    checkAuth();
    showAdminToast('🔓 Accès accordé ! Bienvenue dans votre Back-Office.', 'success');
  } else {
    alert('❌ Mot de passe incorrect. Réessayez avec hawa2026 ou admin.');
    pinInput.value = '';
    pinInput.focus();
  }
}

function handleAdminLogout() {
  if (confirm('Voulez-vous vraiment vous déconnecter ?')) {
    sessionStorage.removeItem(AUTH_KEY);
    window.location.reload();
  }
}

function loadProjects() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      projectsList = JSON.parse(stored);
    } catch (err) {
      projectsList = [...DEFAULT_PROJECTS];
    }
  } else {
    projectsList = [...DEFAULT_PROJECTS];
    saveProjects();
  }
}

function saveProjects() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projectsList));
}

function renderAdminProjects() {
  const container = document.getElementById('adminProjectsContainer');
  if (!container) return;

  const searchQuery = (document.getElementById('adminSearchInput')?.value || '').toLowerCase().trim();
  const categoryFilter = document.getElementById('adminCategoryFilter')?.value || 'all';

  const filtered = projectsList.filter(item => {
    const matchSearch = !searchQuery || 
      item.title.toLowerCase().includes(searchQuery) ||
      (item.excerpt && item.excerpt.toLowerCase().includes(searchQuery)) ||
      (item.tags && item.tags.some(t => t.toLowerCase().includes(searchQuery)));

    const matchCat = categoryFilter === 'all' || item.category === categoryFilter;
    return matchSearch && matchCat;
  });

  updateAdminStats();

  if (!filtered.length) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; background: var(--bg-card); border-radius: var(--radius-lg); border: 1px dashed var(--border-subtle);">
        <i class="fas fa-folder-open" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 16px;"></i>
        <h3 style="color: #fff; margin-bottom: 8px;">Aucun projet trouvé</h3>
        <p style="color: var(--text-secondary); font-size: 0.95rem;">Ajoutez un nouveau projet.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(item => {
    const catLabels = {
      branding: 'Branding & Identité',
      affiches: 'Affiches & Posters',
      covers: 'Covers & Pochettes',
      campagnes: 'Campagnes & Social'
    };
    const catLabel = item.categoryLabel || catLabels[item.category] || item.category;
    const tagsHtml = (item.tags || []).map(t => `<span class="tag-pill">${t}</span>`).join(' ');

    return `
      <div class="admin-item-card">
        <div class="admin-item-thumb">
          <img src="${item.cover || 'hawa/photo couverture .jpeg'}" alt="${item.title}">
          <span class="project-badge-count" style="top: 10px; right: 10px;">
            <i class="fas fa-images"></i> ${item.galleryCount || 1} visuel(s)
          </span>
        </div>
        <div class="admin-item-body">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <span class="project-cat">${catLabel}</span>
            <span class="project-year">${item.year || '2026'}</span>
          </div>
          <h3 style="font-family: var(--font-display); font-size: 1.25rem; color: #fff; margin-bottom: 8px;">${item.title}</h3>
          <p style="font-size: 0.88rem; color: var(--text-secondary); line-height: 1.5; margin-bottom: 14px;">
            ${item.excerpt ? item.excerpt.substring(0, 110) + '...' : 'Aucune description.'}
          </p>
          <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 16px;">
            ${tagsHtml}
          </div>
          <div class="admin-item-actions">
            <button onclick="openEditProjectModal('${item.id}')" class="btn-action-small btn-action-edit">
              <i class="fas fa-edit"></i> Modifier
            </button>
            <button onclick="handleDeleteProject('${item.id}', '${item.title.replace(/'/g, "\\'")}')" class="btn-action-small btn-action-delete">
              <i class="fas fa-trash-alt"></i> Supprimer
            </button>
            <a href="${item.url || item.category + '.html'}" target="_blank" class="btn-action-small btn-action-edit" title="Voir sur le site">
              <i class="fas fa-eye"></i>
            </a>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function updateAdminStats() {
  document.getElementById('statTotal').textContent = projectsList.length;
  document.getElementById('statBranding').textContent = projectsList.filter(p => p.category === 'branding').length;
  document.getElementById('statAffiches').textContent = projectsList.filter(p => p.category === 'affiches').length;
  document.getElementById('statCovers').textContent = projectsList.filter(p => p.category === 'covers' || p.category === 'campagnes').length;
}

function openAddProjectModal() {
  document.getElementById('modalTitle').textContent = 'Ajouter un Nouveau Projet';
  document.getElementById('projectId').value = '';
  document.getElementById('projectForm').reset();
  
  document.getElementById('coverPreviewImg').style.display = 'none';
  document.getElementById('coverPreviewImg').src = '';
  document.getElementById('coverPlaceholderText').style.display = 'block';
  document.getElementById('coverImageBase64').value = '';
  
  currentGalleryBase64 = [];
  document.getElementById('galleryPreviewsContainer').innerHTML = '';
  document.getElementById('projectModal').classList.add('active');
}

function openEditProjectModal(id) {
  const item = projectsList.find(p => p.id === id);
  if (!item) return;

  document.getElementById('modalTitle').textContent = 'Modifier : ' + item.title;
  document.getElementById('projectId').value = item.id;
  document.getElementById('projectTitle').value = item.title;
  document.getElementById('projectCategory').value = item.category || 'branding';
  document.getElementById('projectYear').value = item.year || '2026';
  document.getElementById('projectSubtitle').value = item.client || '';
  document.getElementById('projectExcerpt').value = item.excerpt || '';
  document.getElementById('projectTags').value = (item.tags || []).join(', ');

  if (item.cover) {
    document.getElementById('coverPreviewImg').src = item.cover;
    document.getElementById('coverPreviewImg').style.display = 'block';
    document.getElementById('coverPlaceholderText').style.display = 'none';
    document.getElementById('coverImageBase64').value = item.cover;
  } else {
    document.getElementById('coverPreviewImg').style.display = 'none';
    document.getElementById('coverPlaceholderText').style.display = 'block';
    document.getElementById('coverImageBase64').value = '';
  }

  currentGalleryBase64 = item.gallery || [];
  renderGalleryPreviews();
  document.getElementById('projectModal').classList.add('active');
}

function closeProjectModal() {
  document.getElementById('projectModal').classList.remove('active');
}

function handleCoverImageChange(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    const base64 = event.target.result;
    document.getElementById('coverPreviewImg').src = base64;
    document.getElementById('coverPreviewImg').style.display = 'block';
    document.getElementById('coverPlaceholderText').style.display = 'none';
    document.getElementById('coverImageBase64').value = base64;
  };
  reader.readAsDataURL(file);
}

function handleGalleryImagesChange(e) {
  const files = Array.from(e.target.files);
  if (!files.length) return;

  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = (event) => {
      currentGalleryBase64.push({ src: event.target.result, title: file.name });
      renderGalleryPreviews();
    };
    reader.readAsDataURL(file);
  });
}

function renderGalleryPreviews() {
  const container = document.getElementById('galleryPreviewsContainer');
  if (!container) return;

  container.innerHTML = currentGalleryBase64.map((img, idx) => `
    <div style="position: relative; width: 60px; height: 60px; border-radius: var(--radius-sm); overflow: hidden; border: 1px solid var(--border-subtle);">
      <img src="${img.src}" style="width: 100%; height: 100%; object-fit: cover;">
      <button type="button" onclick="removeGalleryImg(${idx})" style="position: absolute; top: 2px; right: 2px; background: rgba(239,68,68,0.9); color: #fff; width: 18px; height: 18px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.65rem; cursor: pointer;">
        <i class="fas fa-times"></i>
      </button>
    </div>
  `).join('');
}

window.removeGalleryImg = function(idx) {
  currentGalleryBase64.splice(idx, 1);
  renderGalleryPreviews();
};

function handleSaveProject(e) {
  e.preventDefault();

  const id = document.getElementById('projectId').value || 'proj-' + Date.now();
  const title = document.getElementById('projectTitle').value.trim();
  const category = document.getElementById('projectCategory').value;
  const year = document.getElementById('projectYear').value.trim() || '2026';
  const client = document.getElementById('projectSubtitle').value.trim();
  const excerpt = document.getElementById('projectExcerpt').value.trim();
  const tags = document.getElementById('projectTags').value.split(',').map(t => t.trim()).filter(t => t);
  const cover = document.getElementById('coverImageBase64').value || 'hawa/photo couverture .jpeg';

  const newProject = {
    id,
    title,
    category,
    year,
    client,
    excerpt,
    tags,
    cover,
    gallery: currentGalleryBase64,
    galleryCount: (currentGalleryBase64.length || 0) + 1,
    url: category + '.html',
    createdAt: new Date().toISOString()
  };

  const existingIndex = projectsList.findIndex(p => p.id === id);
  if (existingIndex >= 0) {
    projectsList[existingIndex] = { ...projectsList[existingIndex], ...newProject };
    showAdminToast(`✨ Projet mis à jour !`, 'success');
  } else {
    projectsList.unshift(newProject);
    showAdminToast(`✨ Projet ajouté !`, 'success');
  }

  saveProjects();
  renderAdminProjects();
  closeProjectModal();
}

function handleDeleteProject(id, title) {
  if (confirm(`Supprimer le projet « ${title} » ?`)) {
    projectsList = projectsList.filter(p => p.id !== id);
    saveProjects();
    renderAdminProjects();
    showAdminToast(`🗑️ Projet supprimé.`, 'warning');
  }
}

function exportProjectsData() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectsList, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `projets_graphisme_hawa_${new Date().toISOString().slice(0,10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  showAdminToast('📥 Export JSON terminé !', 'success');
}

function triggerImportJson() {
  document.getElementById('importJsonInput').click();
}

function importProjectsData(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const imported = JSON.parse(event.target.result);
      if (Array.isArray(imported)) {
        projectsList = imported;
        saveProjects();
        renderAdminProjects();
        showAdminToast(`📤 Projets importés avec succès !`, 'success');
      }
    } catch (err) {
      alert('Erreur fichier JSON.');
    }
  };
  reader.readAsText(file);
}

function resetToDefaultProjects() {
  if (confirm('Restaurer tous les projets graphiques par défaut ?')) {
    projectsList = [...DEFAULT_PROJECTS];
    saveProjects();
    renderAdminProjects();
    showAdminToast('🔄 Réinitialisation effectuée.', 'success');
  }
}

function showAdminToast(message, type = 'success') {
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
  setTimeout(() => toast.classList.remove('show'), 4500);
}

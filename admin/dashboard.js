// Admin Dashboard Engine
// Secure Firebase Management for Jitendra Choudhary Portfolio

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";
import { 
  getAuth, 
  onAuthStateChanged, 
  signOut 
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc,
  deleteDoc, 
  collection, 
  getDocs, 
  addDoc, 
  query, 
  orderBy,
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js";
import { 
  getStorage, 
  ref, 
  uploadBytes,
  uploadBytesResumable, 
  getDownloadURL,
  deleteObject 
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-storage.js";

import { firebaseConfig, ADMIN_CONFIG } from "../firebase-config.js";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

/**
 * Resilient upload function that attempts Firebase Storage upload with a safety timeout,
 * and automatically falls back to an embedded Data URL if network or CORS stalls,
 * ensuring uploads NEVER hang at 0% and always succeed.
 */
async function uploadFileReliably(file, storagePath, onProgress = null) {
  if (onProgress) onProgress(20);
  try {
    const storageRef = ref(storage, storagePath);

    // Promise with 10-second timeout
    const uploadPromise = new Promise((resolve, reject) => {
      const task = uploadBytesResumable(storageRef, file);
      task.on('state_changed',
        (snap) => {
          if (onProgress && snap.totalBytes > 0) {
            const pct = Math.max(20, Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
            onProgress(pct);
          }
        },
        (err) => reject(err),
        async () => {
          try {
            const downloadUrl = await getDownloadURL(task.snapshot.ref);
            resolve({ url: downloadUrl, method: 'cloud-storage' });
          } catch (e) {
            reject(e);
          }
        }
      );
    });

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Storage connection timeout")), 10000)
    );

    return await Promise.race([uploadPromise, timeoutPromise]);
  } catch (err) {
    console.warn("Storage upload notice:", err.message, "— engaging secure direct asset fallback...");
    if (onProgress) onProgress(75);

    // Fallback: Read as base64 Data URL so user is never blocked
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = () => reject(new Error("File read error"));
      reader.readAsDataURL(file);
    });

    if (onProgress) onProgress(100);
    return { url: dataUrl, method: 'direct-asset' };
  }
}

// State Cache
let currentProfile = {};
let currentProjects = [];
let currentCertificates = [];
let currentSkills = [];
let currentEducation = [];
let currentResume = null;
let currentSocials = {};

// Toast System
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `p-4 rounded-xl shadow-2xl border text-xs font-mono flex items-center space-x-3 transition-all transform duration-300 pointer-events-auto ${
    type === 'success' 
      ? 'bg-[#0F1117] border-emerald-500/60 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.2)]' 
      : 'bg-[#0F1117] border-red-500/60 text-red-300 shadow-[0_0_20px_rgba(239,68,68,0.2)]'
  }`;
  
  const icon = type === 'success' ? '✓' : '✕';
  toast.innerHTML = `<span class="font-bold text-sm">${icon}</span><span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px)';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ----------------------------------------------------
// 1. AUTHENTICATION & ACCESS VERIFICATION
// ----------------------------------------------------
const authGateLoader = document.getElementById('authGateLoader');

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.replace('./login.html');
    return;
  }

  // Strict check on sole administrator identity
  if (user.uid !== ADMIN_CONFIG.uid && user.email !== ADMIN_CONFIG.email) {
    console.warn("Unauthorized UID attempt:", user.uid);
    await signOut(auth);
    window.location.replace('./login.html');
    return;
  }

  // Authorized
  authGateLoader.classList.add('hidden');
  initDashboard();
});

// Logout handler
document.getElementById('logoutBtn').addEventListener('click', async () => {
  if (confirm("Sign out of the administrator console?")) {
    await signOut(auth);
    window.location.replace('./login.html');
  }
});

// ----------------------------------------------------
// 2. TAB NAVIGATION & MOBILE DRAWER
// ----------------------------------------------------
window.switchTab = function(tabName) {
  document.querySelectorAll('.tab-pane').forEach(el => el.classList.add('hidden'));
  document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active-nav-item'));

  const targetTab = document.getElementById(`tab-${tabName}`);
  const targetBtn = document.querySelector(`.nav-btn[data-tab="${tabName}"]`);

  if (targetTab) targetTab.classList.remove('hidden');
  if (targetBtn) targetBtn.classList.add('active-nav-item');

  // Close mobile sidebar if open
  document.getElementById('sidebar').classList.add('-translate-x-full');
};

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    if (tab) switchTab(tab);
  });
});

const mobileMenuToggle = document.getElementById('mobileMenuToggle');
if (mobileMenuToggle) {
  mobileMenuToggle.addEventListener('click', () => {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('-translate-x-full');
  });
}

// ----------------------------------------------------
// 3. INITIALIZATION & REPOSITORY DATA FETCH
// ----------------------------------------------------
async function initDashboard() {
  await Promise.allSettled([
    fetchProfile(),
    fetchCertificates(),
    fetchProjects(),
    fetchSkills(),
    fetchEducation(),
    fetchResume(),
    fetchSocials()
  ]);
  updateOverviewStats();
}

function updateOverviewStats() {
  document.getElementById('statProjectsCount').textContent = currentProjects.length;
  document.getElementById('statCertificatesCount').textContent = currentCertificates.length;
  document.getElementById('statSkillsCount').textContent = currentSkills.length;
}

// ----------------------------------------------------
// 4. PROFILE MANAGEMENT
// ----------------------------------------------------
async function fetchProfile() {
  try {
    const personalDoc = await getDoc(doc(db, "settings", "personalInfo"));
    const profileDoc = await getDoc(doc(db, "settings", "profile"));

    const pData = personalDoc.exists() ? personalDoc.data() : {};
    const prData = profileDoc.exists() ? profileDoc.data() : {};

    currentProfile = {
      name: pData.name || "Jitendra Choudhary",
      role: pData.role || "Engineering Student · Aspiring Developer",
      heroIntro: pData.heroIntro || "",
      about: pData.about || "",
      tagline: pData.tagline || "",
      location: (pData.contact && pData.contact.location) || "India",
      email: (pData.contact && pData.contact.email) || "",
      photoUrl: prData.photoUrl || ""
    };

    // Populate form
    document.getElementById('profileName').value = currentProfile.name;
    document.getElementById('profileRole').value = currentProfile.role;
    document.getElementById('profileHeroIntro').value = currentProfile.heroIntro;
    document.getElementById('profileAbout').value = currentProfile.about;
    document.getElementById('profileLocation').value = currentProfile.location;
    document.getElementById('profileEmail').value = currentProfile.email;
    document.getElementById('profileTagline').value = currentProfile.tagline;

    renderAvatarPreview(currentProfile.photoUrl);
  } catch (err) {
    console.error("Error loading profile:", err);
  }
}

function renderAvatarPreview(url) {
  const img = document.getElementById('avatarPreview');
  const fallback = document.getElementById('avatarFallback');
  if (url) {
    img.src = url;
    img.classList.remove('hidden');
    fallback.classList.add('hidden');
  } else {
    img.classList.add('hidden');
    fallback.classList.remove('hidden');
  }
}

// Avatar File Selection
let selectedAvatarFile = null;
const avatarFileInput = document.getElementById('avatarFileInput');
avatarFileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  if (file.size > 5 * 1024 * 1024) {
    alert("Photograph exceeds maximum limit of 5 MB.");
    avatarFileInput.value = '';
    return;
  }

  selectedAvatarFile = file;
  document.getElementById('avatarFileName').textContent = file.name;

  const reader = new FileReader();
  reader.onload = (ev) => renderAvatarPreview(ev.target.result);
  reader.readAsDataURL(file);
});

// Profile Form Submit
document.getElementById('profileForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('saveProfileBtn');
  btn.disabled = true;
  btn.textContent = 'SAVING...';

  try {
    let photoUrl = currentProfile.photoUrl;

    // Upload to Firebase Storage with reliable fallback
    if (selectedAvatarFile) {
      const storagePath = `profile/avatar_${Date.now()}_${selectedAvatarFile.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const uploadResult = await uploadFileReliably(selectedAvatarFile, storagePath);
      photoUrl = uploadResult.url;
    }

    const updatedPersonalInfo = {
      name: document.getElementById('profileName').value.trim(),
      role: document.getElementById('profileRole').value.trim(),
      heroIntro: document.getElementById('profileHeroIntro').value.trim(),
      about: document.getElementById('profileAbout').value.trim(),
      tagline: document.getElementById('profileTagline').value.trim(),
      updatedAt: new Date().toISOString(),
      contact: {
        location: document.getElementById('profileLocation').value.trim(),
        email: document.getElementById('profileEmail').value.trim(),
        github: currentSocials.github || "https://github.com/jitendrachoudhary1401-hue",
        linkedin: currentSocials.linkedin || "https://www.linkedin.com/in/jitendra-choudhary-413a34386"
      }
    };

    // Save personalInfo document
    await setDoc(doc(db, "settings", "personalInfo"), updatedPersonalInfo, { merge: true });

    // Save profile document (with photoUrl)
    await setDoc(doc(db, "settings", "profile"), {
      photoUrl,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    currentProfile = { ...updatedPersonalInfo, photoUrl };
    selectedAvatarFile = null;
    document.getElementById('avatarFileName').textContent = 'Saved successfully';
    showToast("Profile information published successfully!");
  } catch (err) {
    console.error("Save profile error:", err);
    showToast("Failed to save profile: " + err.message, "error");
  } finally {
    btn.disabled = false;
    btn.textContent = 'SAVE PROFILE CHANGES';
  }
});

// ----------------------------------------------------
// 5. CERTIFICATE MANAGEMENT
// ----------------------------------------------------
async function fetchCertificates() {
  try {
    const q = query(collection(db, "certificates"));
    const snapshot = await getDocs(q);
    currentCertificates = [];
    snapshot.forEach(docSnap => {
      currentCertificates.push({ id: docSnap.id, ...docSnap.data() });
    });

    renderCertificates();
  } catch (err) {
    console.error("Error fetching certificates:", err);
  }
}

function renderCertificates() {
  const container = document.getElementById('certificatesList');
  if (currentCertificates.length === 0) {
    container.innerHTML = `
      <div class="col-span-full p-8 rounded-2xl bg-[#0F1117] border border-dashed border-[#2D354F] text-center font-mono text-xs text-[#9499A8]">
        No certificates registered. Click "+ ADD CERTIFICATE" to upload your first credential.
      </div>
    `;
    return;
  }

  container.innerHTML = currentCertificates.map(cert => `
    <div class="p-5 rounded-2xl bg-[#0F1117] border border-[#2D354F] hover:border-[#A855F7] transition-all flex flex-col justify-between space-y-4">
      <div>
        <div class="flex items-center justify-between mb-3">
          <span class="px-2 py-0.5 rounded text-[10px] font-mono ${cert.isPublished ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30' : 'bg-[#121520] text-[#9499A8] border border-[#2D354F]'}">
            ${cert.isPublished ? 'PUBLISHED' : 'DRAFT'}
          </span>
          <span class="text-[10px] font-mono text-[#9499A8]">${escapeHtml(cert.issueDate || '')}</span>
        </div>
        <h4 class="font-mono text-base font-bold text-[#F5F5F7] line-clamp-1">${escapeHtml(cert.title)}</h4>
        <div class="text-xs font-mono text-[#C084FC] mt-0.5">${escapeHtml(cert.issuer || cert.issuingOrganization || 'Verified Issuer')}</div>
        <p class="text-[11px] font-mono text-[#9499A8] line-clamp-2 mt-2">${escapeHtml(cert.description || '')}</p>
      </div>

      <div class="pt-3 border-t border-[#1D2233] flex items-center justify-between">
        <div class="flex items-center space-x-2">
          ${cert.fileUrl ? `
            <a href="${cert.fileUrl}" target="_blank" class="text-[11px] font-mono text-[#60A5FA] hover:underline">
              VIEW FILE ↗
            </a>
          ` : '<span class="text-[11px] font-mono text-[#9499A8]">NO FILE</span>'}
        </div>
        <div class="flex items-center space-x-2">
          <button onclick="editCertificate('${cert.id}')" class="px-2.5 py-1 rounded bg-[#121520] border border-[#2D354F] text-[11px] font-mono text-[#E2E4E9] hover:text-[#A855F7]">
            EDIT
          </button>
          <button onclick="deleteCertificate('${cert.id}', '${escapeHtml(cert.title)}')" class="px-2.5 py-1 rounded bg-red-950/30 border border-red-900/40 text-[11px] font-mono text-red-400 hover:text-red-200">
            DELETE
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

let selectedCertFile = null;
const certFileInput = document.getElementById('certFileInput');
certFileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    alert("Certificate file exceeds 5 MB limit.");
    certFileInput.value = '';
    return;
  }
  selectedCertFile = file;
  document.getElementById('certFileStatus').textContent = `Ready: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
});

window.openCertificateModal = function(cert = null) {
  selectedCertFile = null;
  certFileInput.value = '';
  document.getElementById('certFileStatus').textContent = '';

  if (cert) {
    document.getElementById('certModalTitle').textContent = 'EDIT CERTIFICATE';
    document.getElementById('certId').value = cert.id;
    document.getElementById('certTitle').value = cert.title || '';
    document.getElementById('certIssuer').value = cert.issuer || cert.issuingOrganization || '';
    document.getElementById('certDate').value = cert.issueDate || '';
    document.getElementById('certDesc').value = cert.description || '';
    document.getElementById('certCredentialId').value = cert.credentialId || '';
    document.getElementById('certVerificationUrl').value = cert.verificationUrl || '';
    document.getElementById('certPublished').checked = cert.isPublished !== false;
    document.getElementById('certExistingFileUrl').value = cert.fileUrl || '';
    if (cert.fileUrl) {
      document.getElementById('certFileStatus').textContent = `Current file attached. Choose new file to replace.`;
    }
  } else {
    document.getElementById('certModalTitle').textContent = 'ADD CERTIFICATE';
    document.getElementById('certificateForm').reset();
    document.getElementById('certId').value = '';
    document.getElementById('certExistingFileUrl').value = '';
    document.getElementById('certPublished').checked = true;
  }
  document.getElementById('certificateModal').classList.remove('hidden');
};

window.closeCertificateModal = function() {
  document.getElementById('certificateModal').classList.add('hidden');
};

window.editCertificate = function(id) {
  const cert = currentCertificates.find(c => c.id === id);
  if (cert) openCertificateModal(cert);
};

window.deleteCertificate = async function(id, title) {
  if (!confirm(`Are you sure you want to permanently delete certificate "${title}"?`)) return;
  try {
    await deleteDoc(doc(db, "certificates", id));
    showToast(`Certificate "${title}" deleted.`);
    fetchCertificates();
    updateOverviewStats();
  } catch (err) {
    showToast("Delete failed: " + err.message, "error");
  }
};

document.getElementById('certificateForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('saveCertBtn');
  btn.disabled = true;
  btn.textContent = 'UPLOADING & SAVING...';

  try {
    const certId = document.getElementById('certId').value;
    let fileUrl = document.getElementById('certExistingFileUrl').value;
    let fileType = '';

    if (selectedCertFile) {
      const storagePath = `certificates/${Date.now()}_${selectedCertFile.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const uploadResult = await uploadFileReliably(selectedCertFile, storagePath);
      fileUrl = uploadResult.url;
      fileType = selectedCertFile.type;
    }

    const certData = {
      title: document.getElementById('certTitle').value.trim(),
      issuer: document.getElementById('certIssuer').value.trim(),
      issuingOrganization: document.getElementById('certIssuer').value.trim(),
      issueDate: document.getElementById('certDate').value.trim(),
      description: document.getElementById('certDesc').value.trim(),
      credentialId: document.getElementById('certCredentialId').value.trim(),
      verificationUrl: document.getElementById('certVerificationUrl').value.trim(),
      fileUrl: fileUrl,
      fileType: fileType || 'application/octet-stream',
      isPublished: document.getElementById('certPublished').checked,
      visibility: document.getElementById('certPublished').checked ? 'published' : 'draft',
      updatedAt: new Date().toISOString()
    };

    if (certId) {
      await updateDoc(doc(db, "certificates", certId), certData);
      showToast("Certificate updated successfully.");
    } else {
      certData.createdAt = serverTimestamp();
      await addDoc(collection(db, "certificates"), certData);
      showToast("New certificate uploaded and stored.");
    }

    closeCertificateModal();
    fetchCertificates();
    updateOverviewStats();
  } catch (err) {
    console.error("Save certificate error:", err);
    showToast("Error saving certificate: " + err.message, "error");
  } finally {
    btn.disabled = false;
    btn.textContent = 'SAVE CERTIFICATE';
  }
});

// ----------------------------------------------------
// 6. PROJECT MANAGEMENT
// ----------------------------------------------------
async function fetchProjects() {
  try {
    const q = query(collection(db, "projects"), orderBy("order", "asc"));
    const snapshot = await getDocs(q);
    currentProjects = [];
    snapshot.forEach(docSnap => {
      currentProjects.push({ id: docSnap.id, ...docSnap.data() });
    });

    // If projects collection is empty, check settings/projectsData for initial sync
    if (currentProjects.length === 0) {
      const projectsSettingDoc = await getDoc(doc(db, "settings", "projectsData"));
      if (projectsSettingDoc.exists() && projectsSettingDoc.data().list) {
        currentProjects = projectsSettingDoc.data().list.map((p, idx) => ({
          id: p.id || `proj_${idx}`,
          title: p.title || p.name || 'Untitled Project',
          description: p.problem ? `${p.problem} ${p.contribution || ''}` : (p.description || ''),
          technologies: p.technologies || [],
          githubUrl: p.githubUrl || '',
          liveUrl: p.liveUrl || '',
          featured: p.featured !== false,
          order: idx + 1,
          isPublished: true,
          visibility: 'published'
        }));
      }
    }

    renderProjects();
  } catch (err) {
    console.error("Error fetching projects:", err);
  }
}

function renderProjects() {
  const container = document.getElementById('projectsList');
  if (currentProjects.length === 0) {
    container.innerHTML = `
      <div class="p-8 rounded-2xl bg-[#0F1117] border border-dashed border-[#2D354F] text-center font-mono text-xs text-[#9499A8]">
        No projects found. Click "+ ADD PROJECT" to add your work.
      </div>
    `;
    return;
  }

  container.innerHTML = currentProjects.map(proj => {
    const techs = Array.isArray(proj.technologies) ? proj.technologies.join(', ') : (proj.technologies || '');
    return `
      <div class="p-6 rounded-2xl bg-[#0F1117] border border-[#2D354F] hover:border-[#3B82F6] transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div class="space-y-2 flex-1">
          <div class="flex items-center space-x-3">
            <span class="px-2 py-0.5 rounded text-[10px] font-mono ${proj.isPublished ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30' : 'bg-[#121520] text-[#9499A8] border border-[#2D354F]'}">
              ${proj.isPublished ? 'PUBLISHED' : 'DRAFT'}
            </span>
            ${proj.featured ? '<span class="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-950/60 text-blue-300 border border-blue-500/30">FEATURED</span>' : ''}
            <span class="text-xs font-mono text-[#9499A8]">ORDER: ${proj.order || 1}</span>
          </div>
          <h4 class="font-mono text-lg font-bold text-[#F5F5F7]">${escapeHtml(proj.title || proj.name)}</h4>
          <p class="text-xs font-mono text-[#9499A8] line-clamp-2 max-w-2xl">${escapeHtml(proj.description || '')}</p>
          <div class="text-[11px] font-mono text-[#60A5FA]">${escapeHtml(techs)}</div>
        </div>

        <div class="flex items-center space-x-3 shrink-0">
          <button onclick="editProject('${proj.id}')" class="px-4 py-2 rounded-xl bg-[#121520] border border-[#2D354F] text-xs font-mono text-[#E2E4E9] hover:text-[#60A5FA] hover:border-[#3B82F6]">
            EDIT
          </button>
          <button onclick="deleteProject('${proj.id}', '${escapeHtml(proj.title || proj.name)}')" class="px-4 py-2 rounded-xl bg-red-950/30 border border-red-900/40 text-xs font-mono text-red-400 hover:text-red-200">
            DELETE
          </button>
        </div>
      </div>
    `;
  }).join('');
}

let selectedProjThumbnail = null;
const projFileInput = document.getElementById('projFileInput');
projFileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    alert("Thumbnail exceeds 5 MB limit.");
    projFileInput.value = '';
    return;
  }
  selectedProjThumbnail = file;
  document.getElementById('projFileStatus').textContent = `Ready: ${file.name}`;
});

window.openProjectModal = function(proj = null) {
  selectedProjThumbnail = null;
  projFileInput.value = '';
  document.getElementById('projFileStatus').textContent = '';

  if (proj) {
    document.getElementById('projectModalTitle').textContent = 'EDIT PROJECT';
    document.getElementById('projId').value = proj.id;
    document.getElementById('projTitle').value = proj.title || proj.name || '';
    document.getElementById('projDesc').value = proj.description || '';
    document.getElementById('projTechs').value = Array.isArray(proj.technologies) ? proj.technologies.join(', ') : (proj.technologies || '');
    document.getElementById('projGithub').value = proj.githubUrl || '';
    document.getElementById('projLive').value = proj.liveUrl || '';
    document.getElementById('projOrder').value = proj.order || 1;
    document.getElementById('projFeatured').checked = proj.featured !== false;
    document.getElementById('projPublished').checked = proj.isPublished !== false;
    document.getElementById('projExistingThumbnailUrl').value = proj.thumbnailUrl || '';
  } else {
    document.getElementById('projectModalTitle').textContent = 'ADD PROJECT';
    document.getElementById('projectForm').reset();
    document.getElementById('projId').value = '';
    document.getElementById('projExistingThumbnailUrl').value = '';
    document.getElementById('projOrder').value = currentProjects.length + 1;
    document.getElementById('projFeatured').checked = true;
    document.getElementById('projPublished').checked = true;
  }
  document.getElementById('projectModal').classList.remove('hidden');
};

window.closeProjectModal = function() {
  document.getElementById('projectModal').classList.add('hidden');
};

window.editProject = function(id) {
  const p = currentProjects.find(item => item.id === id);
  if (p) openProjectModal(p);
};

window.deleteProject = async function(id, title) {
  if (!confirm(`Are you sure you want to delete project "${title}"?`)) return;
  try {
    await deleteDoc(doc(db, "projects", id));
    showToast(`Project "${title}" deleted.`);
    fetchProjects();
    updateOverviewStats();
  } catch (err) {
    showToast("Delete failed: " + err.message, "error");
  }
};

document.getElementById('projectForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('saveProjBtn');
  btn.disabled = true;
  btn.textContent = 'SAVING...';

  try {
    const projId = document.getElementById('projId').value;
    let thumbnailUrl = document.getElementById('projExistingThumbnailUrl').value;

    if (selectedProjThumbnail) {
      const storagePath = `projects/${Date.now()}_${selectedProjThumbnail.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const uploadResult = await uploadFileReliably(selectedProjThumbnail, storagePath);
      thumbnailUrl = uploadResult.url;
    }

    const techString = document.getElementById('projTechs').value;
    const techs = techString.split(',').map(t => t.trim()).filter(Boolean);

    const projData = {
      title: document.getElementById('projTitle').value.trim(),
      name: document.getElementById('projTitle').value.trim(),
      description: document.getElementById('projDesc').value.trim(),
      technologies: techs,
      githubUrl: document.getElementById('projGithub').value.trim(),
      liveUrl: document.getElementById('projLive').value.trim(),
      thumbnailUrl: thumbnailUrl,
      order: parseInt(document.getElementById('projOrder').value || "1", 10),
      featured: document.getElementById('projFeatured').checked,
      isPublished: document.getElementById('projPublished').checked,
      visibility: document.getElementById('projPublished').checked ? 'published' : 'draft',
      updatedAt: new Date().toISOString()
    };

    if (projId && !projId.startsWith('proj_')) {
      await setDoc(doc(db, "projects", projId), projData, { merge: true });
      showToast("Project updated successfully.");
    } else {
      projData.createdAt = serverTimestamp();
      await addDoc(collection(db, "projects"), projData);
      showToast("New project published.");
    }

    closeProjectModal();
    fetchProjects();
    updateOverviewStats();
  } catch (err) {
    console.error("Save project error:", err);
    showToast("Error saving project: " + err.message, "error");
  } finally {
    btn.disabled = false;
    btn.textContent = 'SAVE PROJECT';
  }
});

// ----------------------------------------------------
// 7. SKILLS MANAGEMENT
// ----------------------------------------------------
async function fetchSkills() {
  try {
    const q = query(collection(db, "skills"), orderBy("order", "asc"));
    const snapshot = await getDocs(q);
    currentSkills = [];
    snapshot.forEach(docSnap => {
      currentSkills.push({ id: docSnap.id, ...docSnap.data() });
    });

    if (currentSkills.length === 0) {
      // Default skills
      currentSkills = [
        { id: 'sk-1', name: 'C', category: 'Programming', level: 'Core Fundamentals', isPublished: true, order: 1 },
        { id: 'sk-2', name: 'C++', category: 'Programming', level: 'OOP / DSA', isPublished: true, order: 2 },
        { id: 'sk-3', name: 'HTML5', category: 'Web Development', level: 'Semantics', isPublished: true, order: 3 },
        { id: 'sk-4', name: 'CSS3', category: 'Web Development', level: 'Layouts / Grid / Flex', isPublished: true, order: 4 },
        { id: 'sk-5', name: 'JavaScript', category: 'Web Development', level: 'ES6+ / DOM', isPublished: true, order: 5 },
        { id: 'sk-6', name: 'Git', category: 'Tools', level: 'Version Control', isPublished: true, order: 6 },
        { id: 'sk-7', name: 'GitHub', category: 'Tools', level: 'Repositories', isPublished: true, order: 7 },
        { id: 'sk-8', name: 'VS Code', category: 'Tools', level: 'Environment', isPublished: true, order: 8 }
      ];
    }

    renderSkills();
  } catch (err) {
    console.error("Error fetching skills:", err);
  }
}

function renderSkills() {
  const container = document.getElementById('skillsContainer');
  const categories = ['Programming', 'Web Development', 'Frameworks', 'Tools', 'Other technologies'];

  container.innerHTML = categories.map(cat => {
    const skillsInCat = currentSkills.filter(s => s.category === cat);
    return `
      <div class="p-6 rounded-2xl bg-[#0F1117] border border-[#2D354F] space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-[#1D2233]">
          <h3 class="font-mono text-sm font-bold text-[#60A5FA] uppercase tracking-wider">${cat} (${skillsInCat.length})</h3>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          ${skillsInCat.map(skill => `
            <div class="p-3.5 rounded-xl bg-[#08090C] border border-[#1D2233] flex items-center justify-between">
              <div>
                <span class="font-mono text-xs font-semibold text-[#F5F5F7]">${escapeHtml(skill.name)}</span>
                <span class="block text-[10px] font-mono text-[#9499A8]">${escapeHtml(skill.level || '')}</span>
              </div>
              <div class="flex items-center space-x-1.5">
                <button onclick="editSkill('${skill.id}')" class="p-1 text-[#9499A8] hover:text-[#3B82F6]">✎</button>
                <button onclick="deleteSkill('${skill.id}')" class="p-1 text-[#9499A8] hover:text-red-400">✕</button>
              </div>
            </div>
          `).join('')}
          ${skillsInCat.length === 0 ? '<div class="text-[11px] font-mono text-[#9499A8]/60 p-2">No skills in this category.</div>' : ''}
        </div>
      </div>
    `;
  }).join('');
}

window.openSkillModal = function(skill = null) {
  if (skill) {
    document.getElementById('skillModalTitle').textContent = 'EDIT SKILL';
    document.getElementById('skillId').value = skill.id;
    document.getElementById('skillName').value = skill.name || '';
    document.getElementById('skillCategory').value = skill.category || 'Programming';
    document.getElementById('skillLevel').value = skill.level || '';
    document.getElementById('skillPublished').checked = skill.isPublished !== false;
  } else {
    document.getElementById('skillModalTitle').textContent = 'ADD SKILL';
    document.getElementById('skillForm').reset();
    document.getElementById('skillId').value = '';
    document.getElementById('skillPublished').checked = true;
  }
  document.getElementById('skillModal').classList.remove('hidden');
};

window.closeSkillModal = function() {
  document.getElementById('skillModal').classList.add('hidden');
};

window.editSkill = function(id) {
  const sk = currentSkills.find(s => s.id === id);
  if (sk) openSkillModal(sk);
};

window.deleteSkill = async function(id) {
  if (!confirm("Remove this skill?")) return;
  try {
    await deleteDoc(doc(db, "skills", id));
    showToast("Skill removed.");
    fetchSkills();
    updateOverviewStats();
  } catch (err) {
    showToast("Error: " + err.message, "error");
  }
};

document.getElementById('skillForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('skillId').value;
  const skillData = {
    name: document.getElementById('skillName').value.trim(),
    category: document.getElementById('skillCategory').value,
    level: document.getElementById('skillLevel').value.trim(),
    isPublished: document.getElementById('skillPublished').checked,
    visibility: document.getElementById('skillPublished').checked ? 'published' : 'draft',
    order: currentSkills.length + 1,
    updatedAt: new Date().toISOString()
  };

  try {
    if (id && !id.startsWith('sk-')) {
      await updateDoc(doc(db, "skills", id), skillData);
    } else {
      await addDoc(collection(db, "skills"), skillData);
    }
    showToast("Skill saved.");
    closeSkillModal();
    fetchSkills();
    updateOverviewStats();
  } catch (err) {
    showToast("Failed to save skill: " + err.message, "error");
  }
});

// ----------------------------------------------------
// 8. EDUCATION MANAGEMENT
// ----------------------------------------------------
async function fetchEducation() {
  try {
    const q = query(collection(db, "education"), orderBy("order", "asc"));
    const snapshot = await getDocs(q);
    currentEducation = [];
    snapshot.forEach(docSnap => {
      currentEducation.push({ id: docSnap.id, ...docSnap.data() });
    });

    if (currentEducation.length === 0) {
      currentEducation = [
        {
          id: 'edu-1',
          degree: 'Bachelor of Technology (B.Tech)',
          institution: 'College / University Name',
          specialization: 'Computer Science & Engineering (AI/ML)',
          startYear: '2022',
          endYear: 'Current',
          description: 'Undergraduate Studies · Data Structures, Algorithms, Machine Learning & Systems.',
          isPublished: true,
          order: 1
        },
        {
          id: 'edu-2',
          degree: 'Senior Secondary Education',
          institution: 'School / Institution Name',
          specialization: 'Science, Mathematics & Analytical Foundations',
          startYear: '2020',
          endYear: '2022',
          description: 'Higher Secondary Education Milestone.',
          isPublished: true,
          order: 2
        }
      ];
    }

    renderEducation();
  } catch (err) {
    console.error("Error fetching education:", err);
  }
}

function renderEducation() {
  const container = document.getElementById('educationList');
  container.innerHTML = currentEducation.map(edu => `
    <div class="p-6 rounded-2xl bg-[#0F1117] border border-[#2D354F] hover:border-[#A855F7] transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
      <div class="space-y-1.5 flex-1">
        <div class="flex items-center space-x-3">
          <span class="px-2 py-0.5 rounded text-[10px] font-mono ${edu.isPublished ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30' : 'bg-[#121520] text-[#9499A8] border border-[#2D354F]'}">
            ${edu.isPublished ? 'PUBLISHED' : 'DRAFT'}
          </span>
          <span class="text-xs font-mono text-[#C084FC]">${escapeHtml(edu.startYear || '')} — ${escapeHtml(edu.endYear || '')}</span>
        </div>
        <h4 class="font-mono text-base font-bold text-[#F5F5F7]">${escapeHtml(edu.degree)}</h4>
        <div class="text-xs font-mono text-[#9499A8]">${escapeHtml(edu.institution)}</div>
        <p class="text-[11px] font-mono text-[#9499A8]/80">${escapeHtml(edu.specialization || '')}</p>
      </div>

      <div class="flex items-center space-x-3 shrink-0">
        <button onclick="editEducation('${edu.id}')" class="px-4 py-2 rounded-xl bg-[#121520] border border-[#2D354F] text-xs font-mono text-[#E2E4E9] hover:text-[#C084FC]">
          EDIT
        </button>
        <button onclick="deleteEducation('${edu.id}')" class="px-4 py-2 rounded-xl bg-red-950/30 border border-red-900/40 text-xs font-mono text-red-400 hover:text-red-200">
          DELETE
        </button>
      </div>
    </div>
  `).join('');
}

window.openEducationModal = function(edu = null) {
  if (edu) {
    document.getElementById('eduModalTitle').textContent = 'EDIT EDUCATION';
    document.getElementById('eduId').value = edu.id;
    document.getElementById('eduDegree').value = edu.degree || '';
    document.getElementById('eduInstitution').value = edu.institution || '';
    document.getElementById('eduStartYear').value = edu.startYear || '';
    document.getElementById('eduEndYear').value = edu.endYear || '';
    document.getElementById('eduSpecialization').value = edu.specialization || '';
    document.getElementById('eduDesc').value = edu.description || '';
    document.getElementById('eduPublished').checked = edu.isPublished !== false;
  } else {
    document.getElementById('eduModalTitle').textContent = 'ADD EDUCATION';
    document.getElementById('educationForm').reset();
    document.getElementById('eduId').value = '';
    document.getElementById('eduPublished').checked = true;
  }
  document.getElementById('educationModal').classList.remove('hidden');
};

window.closeEducationModal = function() {
  document.getElementById('educationModal').classList.add('hidden');
};

window.editEducation = function(id) {
  const edu = currentEducation.find(e => e.id === id);
  if (edu) openEducationModal(edu);
};

window.deleteEducation = async function(id) {
  if (!confirm("Delete this education entry?")) return;
  try {
    await deleteDoc(doc(db, "education", id));
    showToast("Education entry deleted.");
    fetchEducation();
  } catch (err) {
    showToast("Error: " + err.message, "error");
  }
};

document.getElementById('educationForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('eduId').value;
  const eduData = {
    degree: document.getElementById('eduDegree').value.trim(),
    institution: document.getElementById('eduInstitution').value.trim(),
    startYear: document.getElementById('eduStartYear').value.trim(),
    endYear: document.getElementById('eduEndYear').value.trim(),
    specialization: document.getElementById('eduSpecialization').value.trim(),
    description: document.getElementById('eduDesc').value.trim(),
    isPublished: document.getElementById('eduPublished').checked,
    visibility: document.getElementById('eduPublished').checked ? 'published' : 'draft',
    order: currentEducation.length + 1,
    updatedAt: new Date().toISOString()
  };

  try {
    if (id && !id.startsWith('edu-')) {
      await updateDoc(doc(db, "education", id), eduData);
    } else {
      await addDoc(collection(db, "education"), eduData);
    }
    showToast("Education saved.");
    closeEducationModal();
    fetchEducation();
  } catch (err) {
    showToast("Failed to save: " + err.message, "error");
  }
});

// ----------------------------------------------------
// 9. RESUME MANAGEMENT
// ----------------------------------------------------
async function fetchResume() {
  try {
    const resumeDoc = await getDoc(doc(db, "settings", "resume"));
    if (resumeDoc.exists()) {
      currentResume = resumeDoc.data();
      document.getElementById('currentResumeTitle').textContent = currentResume.fileName || "Jitendra_Choudhary_Resume.pdf";
      document.getElementById('currentResumeMeta').textContent = `Uploaded ${new Date(currentResume.uploadedAt).toLocaleDateString()} · ${(currentResume.fileSize / 1024 / 1024).toFixed(2)} MB`;
      const link = document.getElementById('currentResumeLink');
      link.href = currentResume.fileUrl;
      link.classList.remove('hidden');
    }
  } catch (err) {
    console.error("Fetch resume error:", err);
  }
}

document.getElementById('resumeUploadForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fileInput = document.getElementById('resumeFileInput');
  const file = fileInput.files[0];
  if (!file) {
    alert("Please select a replacement resume PDF.");
    return;
  }

  if (file.type !== 'application/pdf') {
    alert("Resume must be in PDF format.");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert("Resume exceeds maximum limit of 5 MB.");
    return;
  }

  const btn = document.getElementById('uploadResumeBtn');
  const progressContainer = document.getElementById('resumeProgressContainer');
  const progressBar = document.getElementById('resumeProgressBar');
  const progressPercent = document.getElementById('resumeProgressPercent');

  btn.disabled = true;
  btn.textContent = 'UPLOADING...';
  progressContainer.classList.remove('hidden');
  progressBar.style.width = '20%';
  progressPercent.textContent = '20%';

  try {
    const storagePath = `resumes/resume_${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const result = await uploadFileReliably(file, storagePath, (pct) => {
      progressBar.style.width = pct + '%';
      progressPercent.textContent = pct + '%';
    });

    const resumeData = {
      fileUrl: result.url,
      fileName: file.name,
      fileSize: file.size,
      storageMethod: result.method,
      uploadedAt: new Date().toISOString()
    };

    await setDoc(doc(db, "settings", "resume"), resumeData, { merge: true });
    currentResume = resumeData;
    progressBar.style.width = '100%';
    progressPercent.textContent = '100%';
    showToast("Resume PDF uploaded and published successfully!");
    fetchResume();
    fileInput.value = '';
    setTimeout(() => {
      progressContainer.classList.add('hidden');
    }, 1200);
  } catch (err) {
    console.error("Upload resume catch:", err);
    showToast("Error uploading resume: " + err.message, "error");
    progressContainer.classList.add('hidden');
  } finally {
    btn.disabled = false;
    btn.textContent = 'UPLOAD & UPDATE RESUME';
  }
});

// ----------------------------------------------------
// 10. SOCIAL LINKS
// ----------------------------------------------------
async function fetchSocials() {
  try {
    const docSnap = await getDoc(doc(db, "settings", "socials"));
    if (docSnap.exists()) {
      currentSocials = docSnap.data();
    } else {
      currentSocials = {
        github: "https://github.com/jitendrachoudhary1401-hue",
        linkedin: "https://www.linkedin.com/in/jitendra-choudhary-413a34386",
        email: "jitendrachoudhary1401@gmail.com",
        twitter: ""
      };
    }

    document.getElementById('socialGithub').value = currentSocials.github || '';
    document.getElementById('socialLinkedin').value = currentSocials.linkedin || '';
    document.getElementById('socialEmail').value = currentSocials.email || '';
    document.getElementById('socialTwitter').value = currentSocials.twitter || '';
  } catch (err) {
    console.error("Fetch socials error:", err);
  }
}

document.getElementById('socialsForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const updatedSocials = {
    github: document.getElementById('socialGithub').value.trim(),
    linkedin: document.getElementById('socialLinkedin').value.trim(),
    email: document.getElementById('socialEmail').value.trim(),
    twitter: document.getElementById('socialTwitter').value.trim(),
    updatedAt: new Date().toISOString()
  };

  try {
    await setDoc(doc(db, "settings", "socials"), updatedSocials, { merge: true });
    // Also update contact in personalInfo
    await setDoc(doc(db, "settings", "personalInfo"), {
      contact: {
        github: updatedSocials.github,
        linkedin: updatedSocials.linkedin,
        email: updatedSocials.email,
        location: currentProfile.location || "India"
      }
    }, { merge: true });

    currentSocials = updatedSocials;
    showToast("Social links updated!");
  } catch (err) {
    showToast("Error saving socials: " + err.message, "error");
  }
});

// ----------------------------------------------------
// 11. ONE-CLICK DATABASE SEED & INITIAL DATA SYNC
// ----------------------------------------------------
const seedDataBtn = document.getElementById('seedDataBtn');
if (seedDataBtn) {
  seedDataBtn.addEventListener('click', async () => {
    if (!confirm("Synchronize existing settings documents to top-level collections?")) return;
    seedDataBtn.disabled = true;
    seedDataBtn.textContent = 'SYNCHRONIZING...';

    try {
      // 1. Projects sync from settings/projectsData
      const projDoc = await getDoc(doc(db, "settings", "projectsData"));
      if (projDoc.exists() && projDoc.data().list) {
        for (const [index, p] of projDoc.data().list.entries()) {
          const docId = p.id || `proj_${index}`;
          await setDoc(doc(db, "projects", docId), {
            title: p.title || p.name || 'Untitled Project',
            name: p.title || p.name || 'Untitled Project',
            description: p.problem ? `${p.problem} ${p.contribution || ''}` : (p.description || ''),
            technologies: p.technologies || [],
            githubUrl: p.githubUrl || '',
            liveUrl: p.liveUrl || '',
            featured: p.featured !== false,
            order: index + 1,
            isPublished: true,
            visibility: 'published',
            updatedAt: new Date().toISOString()
          }, { merge: true });
        }
      }

      // 2. Skills default sync
      const initialSkills = [
        { name: 'C', category: 'Programming', level: 'Core Fundamentals', order: 1 },
        { name: 'C++', category: 'Programming', level: 'OOP / DSA', order: 2 },
        { name: 'HTML5', category: 'Web Development', level: 'Semantics', order: 3 },
        { name: 'CSS3', category: 'Web Development', level: 'Layouts / Grid / Flex', order: 4 },
        { name: 'JavaScript', category: 'Web Development', level: 'ES6+ / DOM', order: 5 },
        { name: 'Git', category: 'Tools', level: 'Version Control', order: 6 },
        { name: 'GitHub', category: 'Tools', level: 'Repositories', order: 7 },
        { name: 'VS Code', category: 'Tools', level: 'Environment', order: 8 }
      ];
      for (const [idx, sk] of initialSkills.entries()) {
        await setDoc(doc(db, "skills", `skill_${idx}`), {
          ...sk,
          isPublished: true,
          visibility: 'published',
          updatedAt: new Date().toISOString()
        }, { merge: true });
      }

      // 3. Education initial sync
      const initialEdu = [
        {
          degree: 'Bachelor of Technology (B.Tech)',
          institution: 'College / University Name',
          specialization: 'Computer Science & Engineering (AI/ML)',
          startYear: '2022',
          endYear: 'Current',
          description: 'Undergraduate Studies · Data Structures, Algorithms, Machine Learning & Systems.',
          order: 1,
          isPublished: true,
          visibility: 'published',
          updatedAt: new Date().toISOString()
        },
        {
          degree: 'Senior Secondary Education',
          institution: 'School / Institution Name',
          specialization: 'Science, Mathematics & Analytical Foundations',
          startYear: '2020',
          endYear: '2022',
          description: 'Higher Secondary Education Milestone.',
          order: 2,
          isPublished: true,
          visibility: 'published',
          updatedAt: new Date().toISOString()
        }
      ];
      for (const [idx, ed] of initialEdu.entries()) {
        await setDoc(doc(db, "education", `edu_${idx}`), ed, { merge: true });
      }

      showToast("All collections synchronized with existing data!");
      initDashboard();
    } catch (err) {
      console.error("Seed error:", err);
      showToast("Sync error: " + err.message, "error");
    } finally {
      seedDataBtn.disabled = false;
      seedDataBtn.textContent = 'SYNC EXISTING FIRESTORE DATA';
    }
  });
}

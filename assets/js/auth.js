// ============================================
// AUTHENTICATION SYSTEM
// ============================================

const Auth = {
  // Storage key
  STORAGE_KEY: 'languageIslandUser',
  GUEST_ROADMAP_PROGRESS_KEY: 'languageIslandGuestRoadmapProgress',
  
  // Current user state
  _currentUser: null,
  _isLoggedIn: false,
  
  // Initialize auth system
  init() {
    this.loadSession();
    this.updateUI();
    this.setupProtectedContent();
    console.log('🔐 Auth system initialized!');
  },
  
  // Load session from storage
  loadSession() {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      try {
        const user = JSON.parse(stored);
        this._currentUser = user;
        this._isLoggedIn = true;
        console.log('👤 Session restored:', user.email);
        return true;
      } catch (e) {
        this.clearSession();
        return false;
      }
    }
    return false;
  },
  
  // Save session to storage
  saveSession(user) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
    this._currentUser = user;
    this._isLoggedIn = true;
    this.updateUI();
  },

  getRoadmapProgress() {
    if (!this._currentUser) return null;
    return this._currentUser.roadmapProgress || null;
  },

  saveRoadmapProgress(progress) {
    if (!this._currentUser) return;
    this._currentUser.roadmapProgress = progress;
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this._currentUser));

    const users = this._getAllUsers();
    const index = users.findIndex(user => user.id === this._currentUser.id);
    if (index !== -1) {
      users[index] = this._currentUser;
      localStorage.setItem('languageIslandUsers', JSON.stringify(users));
    }
  },
  
  // Clear session
  clearSession() {
    localStorage.removeItem(this.STORAGE_KEY);
    this._currentUser = null;
    this._isLoggedIn = false;
    this.updateUI();
    console.log('👋 Session cleared');
  },
  
  // Get current user
  getCurrentUser() {
    return this._currentUser;
  },
  
  // Check if user is logged in
  isLoggedIn() {
    return this._isLoggedIn;
  },
  
  // Register new user
  register(userData) {
    // In a real app, this would be an API call
    // For demo, we store in localStorage
    const user = {
      id: 'user_' + Date.now(),
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      gender: userData.gender || 'prefer-not',
      createdAt: new Date().toISOString()
    };

    const guestProgress = sessionStorage.getItem(this.GUEST_ROADMAP_PROGRESS_KEY);
    if (guestProgress) {
      try {
        user.roadmapProgress = JSON.parse(guestProgress);
      } catch (error) {
        sessionStorage.removeItem(this.GUEST_ROADMAP_PROGRESS_KEY);
      }
    }
    
    // Save to "database" (localStorage)
    const users = this._getAllUsers();
    users.push(user);
    localStorage.setItem('languageIslandUsers', JSON.stringify(users));
    
    // Log the user in
    this.saveSession(user);
    sessionStorage.removeItem(this.GUEST_ROADMAP_PROGRESS_KEY);
    return user;
  },
  
  // Login user
  login(email, password) {
    // In a real app, this would be an API call
    // For demo, we check against stored users
    const users = this._getAllUsers();
    const user = users.find(u => u.email === email);
    
    if (user) {
      // Simple password check (demo only - in real app, use hashed passwords)
      if (password && password.length >= 1) {
        sessionStorage.removeItem(this.GUEST_ROADMAP_PROGRESS_KEY);
        this.saveSession(user);
        return { success: true, user: user };
      }
      return { success: false, error: 'Invalid password' };
    }
    
    // For demo: if user doesn't exist, create one (so testing is easy)
    // In real app, this would be handled by the server
    if (email && password) {
      const newUser = {
        id: 'user_' + Date.now(),
        firstName: email.split('@')[0] || 'Explorer',
        lastName: 'User',
        email: email,
        createdAt: new Date().toISOString()
      };
      const usersList = this._getAllUsers();
      usersList.push(newUser);
      localStorage.setItem('languageIslandUsers', JSON.stringify(usersList));
      sessionStorage.removeItem(this.GUEST_ROADMAP_PROGRESS_KEY);
      this.saveSession(newUser);
      return { success: true, user: newUser };
    }
    
    return { success: false, error: 'User not found' };
  },
  
  // Logout
  logout() {
    this.clearSession();
    // Redirect to home
    window.location.href = 'index.html';
  },
  
  // Get all users (demo database)
  _getAllUsers() {
    const stored = localStorage.getItem('languageIslandUsers');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        return [];
      }
    }
    return [];
  },
  
  // ============================================
  // UI UPDATES
  // ============================================
  updateUI() {
    const isLoggedIn = this.isLoggedIn();
    const user = this.getCurrentUser();
    
    // Update auth buttons
    const authButtons = document.getElementById('authButtons');
    if (authButtons) {
      if (isLoggedIn) {
        authButtons.innerHTML = '';
        authButtons.style.display = 'none';
      } else {
        authButtons.style.display = 'flex';
        authButtons.innerHTML = `
          <a href="signin.html" class="auth-btn login interactive">Sign In</a>
          <a href="signup.html" class="auth-btn signup interactive">Sign Up</a>
        `;
      }
    }
    
    // Update sidebar
    this.updateSidebar(isLoggedIn, user);
    
    // Update protected content
    this.updateProtectedContent(isLoggedIn);
    
    // Update roadmap lock
    this.updateRoadmapLock(isLoggedIn);
    
    // Dispatch event for other components
    document.dispatchEvent(new CustomEvent('authChange', { detail: { isLoggedIn, user } }));
  },
  
  updateSidebar(isLoggedIn, user) {
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    const menuToggle = document.getElementById('menuToggle');
    
    if (isLoggedIn && user) {
      // Show sidebar
      if (sidebar) sidebar.style.display = 'flex';
      if (menuToggle) menuToggle.style.display = 'flex';
      
      // Update user info
      const avatar = document.getElementById('sidebarAvatar');
      const username = document.getElementById('sidebarUsername');
      const email = document.getElementById('sidebarEmail');
      
      if (avatar) {
        avatar.innerHTML = `<img src="imgs/Cattoimages/cattologo.png" alt="${user.firstName}">`;
      }
      if (username) {
        username.textContent = [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Explorer';
      }
      if (email) {
        email.textContent = user.email;
      }
      
      // Ensure sidebar is closed initially
      if (sidebar) sidebar.classList.remove('open');
      if (sidebarOverlay) sidebarOverlay.classList.remove('active');
      
    } else {
      // Hide sidebar
      if (sidebar) {
        sidebar.style.display = 'none';
        sidebar.classList.remove('open');
      }
      if (sidebarOverlay) {
        sidebarOverlay.classList.remove('active');
      }
      if (menuToggle) menuToggle.style.display = 'none';
    }
  },
  
  updateProtectedContent(isLoggedIn) {
    // Show/hide protected elements
    const protectedElements = document.querySelectorAll('.protected-content');
    protectedElements.forEach(el => {
      if (isLoggedIn) {
        el.style.display = '';
        el.style.pointerEvents = '';
      } else {
        el.style.display = 'none';
      }
    });
  },
  
  updateRoadmapLock(isLoggedIn) {
    const roadmapContainer = document.getElementById('roadmapContainer');
    const roadmapLock = document.getElementById('roadmapLockOverlay');
    
    if (!isLoggedIn && roadmapContainer) {
      // Add lock overlay if not exists
      if (!roadmapLock) {
        const overlay = document.createElement('div');
        overlay.id = 'roadmapLockOverlay';
        overlay.className = 'roadmap-lock-overlay';
        overlay.innerHTML = `
          <div class="lock-content">
            <i class="fas fa-lock"></i>
            <h3>🔒 Unlock Your Learning Journey</h3>
            <p>Create an account or sign in to start learning!</p>
            <div class="lock-buttons">
              <a href="signup.html" class="auth-btn signup">Sign Up</a>
              <a href="signin.html" class="auth-btn login">Sign In</a>
            </div>
          </div>
        `;
        roadmapContainer.style.position = 'relative';
        roadmapContainer.appendChild(overlay);
      }
      roadmapContainer.classList.add('locked');
      
    } else if (isLoggedIn && roadmapContainer) {
      roadmapContainer.classList.remove('locked');
      const overlay = document.getElementById('roadmapLockOverlay');
      if (overlay) overlay.remove();
    }
  },
  
  // ============================================
  // PROTECTED CONTENT SETUP
  // ============================================
  setupProtectedContent() {
    // Mark all protected sections
    const protectedSections = [
      '.levels-section',
      '.language-selection',
      '.roadmap-container',
      '#lessonModalBackdrop'
    ];
    
    protectedSections.forEach(selector => {
      document.querySelectorAll(selector).forEach(el => {
        el.classList.add('protected-content');
      });
    });
    
    // Handle "Let's Play!" button
    const startBtn = document.getElementById('startBtn');
    if (startBtn) {
      startBtn.addEventListener('click', function(e) {
        if (!Auth.isLoggedIn()) {
          e.preventDefault();
          Auth.showLoginPrompt();
        }
      });
    }
  },
  
  // ============================================
  // LOGIN PROMPT MODAL
  // ============================================
  showLoginPrompt() {
    // Check if modal already exists
    let modal = document.getElementById('loginPromptModal');
    if (modal) {
      modal.classList.add('open');
      return;
    }
    
    modal = document.createElement('div');
    modal.id = 'loginPromptModal';
    modal.className = 'modal-backdrop open';
    modal.innerHTML = `
      <div class="modal-card login-prompt-card">
        <button class="modal-close" id="loginPromptClose" aria-label="Close">
          <i class="fas fa-times"></i>
        </button>
        <div style="text-align:center; font-size:64px; margin-bottom:10px;">🌍</div>
        <h2 style="font-family: var(--font-display); color: var(--plum); margin:0 0 8px;">
          Welcome to Language Island!
        </h2>
        <p style="color: var(--plum-soft); font-weight:700; margin:0 0 24px;">
          To start your learning adventure, please create an account or sign in first.
        </p>
        <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
          <a href="signup.html" class="auth-btn signup" style="font-size:16px; padding:12px 28px;">
            Sign Up
          </a>
          <a href="signin.html" class="auth-btn login" style="font-size:16px; padding:12px 28px;">
            Sign In
          </a>
        </div>
        <button id="loginPromptCloseBtn" style="margin-top:16px; background:none; border:none; color:var(--plum-soft); cursor:pointer; font-family:var(--font-display); font-weight:700; font-size:14px;">
          Maybe later
        </button>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close handlers
    const closeBtn = modal.querySelector('#loginPromptClose');
    const closeBtn2 = modal.querySelector('#loginPromptCloseBtn');
    const backdrop = modal;
    
    const closeModal = () => {
      modal.classList.remove('open');
      setTimeout(() => modal.remove(), 300);
      if (typeof Sound !== 'undefined') Sound.pop();
    };
    
    closeBtn.addEventListener('click', closeModal);
    closeBtn2.addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    
    if (typeof Sound !== 'undefined') Sound.pop();
  }
};

// One lesson/game gate per browser session. The homepage remains browsable.
Auth.setupProtectedContent = function () {
  document.querySelectorAll('.protected-content').forEach(el => { el.style.display = ''; el.style.pointerEvents = ''; });
};

Auth.updateProtectedContent = function () {
  document.querySelectorAll('.protected-content').forEach(el => { el.style.display = ''; el.style.pointerEvents = ''; });
};

Auth.updateRoadmapLock = function () {
  const overlay = document.getElementById('roadmapLockOverlay');
  if (overlay) overlay.remove();
  const roadmap = document.getElementById('roadmapContainer');
  if (roadmap) roadmap.classList.remove('locked');
};

Auth.showLoginPrompt = function () {
  if (this.isLoggedIn()) return;
  let modal = document.getElementById('loginPromptModal');
  if (modal) { Overlay.open(modal, { panel: '.login-prompt-card' }); return; }
  modal = document.createElement('div');
  modal.id = 'loginPromptModal';
  modal.className = 'modal-backdrop auth-gate';
  modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML = `
    <div class="modal-card login-prompt-card">
      <button class="modal-close" aria-label="Close"><i class="fas fa-times"></i></button>
      <div class="login-prompt-icon"><i class="fas fa-globe-americas"></i></div>
      <h2>Welcome to Language Island!</h2>
      <p>To start your learning adventure, please create an account or sign in first.</p>
      <div class="login-prompt-actions">
        <a href="signup.html" class="auth-btn signup">Sign Up</a>
        <a href="signin.html" class="auth-btn login">Sign In</a>
      </div>
      <button class="login-prompt-dismiss">Maybe later</button>
    </div>`;
  document.body.appendChild(modal);
  const close = function () { Overlay.close(modal); setTimeout(() => modal.remove(), 220); };
  modal.querySelector('.modal-close').addEventListener('click', close);
  modal.querySelector('.login-prompt-dismiss').addEventListener('click', close);
  modal.addEventListener('click', event => { if (event.target === modal) close(); });
  Overlay.open(modal, { panel: '.login-prompt-card' });
};

// ============================================
// AUTO-INITIALIZE
// ============================================
document.addEventListener('DOMContentLoaded', function() {
  Auth.init();
});

// Also re-initialize on page load (for backward navigation)
window.addEventListener('pageshow', function() {
  Auth.init();
});

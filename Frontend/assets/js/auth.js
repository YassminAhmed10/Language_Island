// ============================================
// AUTHENTICATION SYSTEM - REAL BACKEND VERSION
// ============================================

if (typeof Auth === 'undefined') {
  var Auth = {
    // Storage key for session cache
    STORAGE_KEY: 'languageIslandUser',
    
    // Current user state
    _currentUser: null,
    _isLoggedIn: false,
    
    // API endpoints - FIXED PATHS
    API: {
      LOGIN: '../Backend/login.php',
      SIGNUP: '../Backend/signup.php',
      LOGOUT: '../Backend/logout.php',
      CHECK_SESSION: '../Backend/check_session.php'
    },
    
    // Initialize auth system
    init: function() {
      this.loadSession();
      this.updateUI();
      this.setupProtectedContent();
      this.verifySessionWithServer();
      console.log('🔐 Auth system initialized with PHP backend!');
    },
    
    // Load session from storage
    loadSession: function() {
      var stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        try {
          var user = JSON.parse(stored);
          this._currentUser = user;
          this._isLoggedIn = true;
          console.log('👤 Session restored from cache:', user.email);
          return true;
        } catch (e) {
          this.clearSession();
          return false;
        }
      }
      return false;
    },
    
    // Save session to storage - FIXED: saves BOTH firstName and first_name
    saveSession: function(user) {
      // Ensure both camelCase and snake_case versions exist for compatibility
      if (user.firstName && !user.first_name) {
        user.first_name = user.firstName;
      }
      if (user.first_name && !user.firstName) {
        user.firstName = user.first_name;
      }
      if (user.lastName && !user.last_name) {
        user.last_name = user.lastName;
      }
      if (user.last_name && !user.lastName) {
        user.lastName = user.last_name;
      }
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
      this._currentUser = user;
      this._isLoggedIn = true;
      this.updateUI();
      console.log('💾 Session cached for user:', user.email);
    },
    
    // Clear session
    clearSession: function() {
      localStorage.removeItem(this.STORAGE_KEY);
      this._currentUser = null;
      this._isLoggedIn = false;
      this.updateUI();
      console.log('👋 Session cleared');
    },
    
    // Get current user
    getCurrentUser: function() {
      return this._currentUser;
    },
    
    // Check if user is logged in
    isLoggedIn: function() {
      return this._isLoggedIn;
    },
    
    // ============================================
    // VERIFY SESSION WITH SERVER - FIXED
    // ============================================
    verifySessionWithServer: function() {
      if (!this._isLoggedIn) return;
      
      console.log('🔄 Verifying session with server...');
      
      fetch(this.API.CHECK_SESSION, {
        method: 'GET',
        credentials: 'include'
      })
      .then(function(response) {
        console.log('📡 Session check response status:', response.status);
        if (!response.ok) {
          throw new Error('Server returned ' + response.status);
        }
        return response.text();
      })
      .then(function(text) {
        console.log('📡 Raw session response:', text.substring(0, 200));
        try {
          return JSON.parse(text);
        } catch (e) {
          console.error('❌ Failed to parse JSON. Response was:', text);
          throw new Error('Invalid JSON response from server');
        }
      })
      .then(function(data) {
        console.log('📡 Session data:', data);
        if (data.logged_in) {
          if (data.user) {
            // Save both formats for compatibility
            var user = data.user;
            if (user.first_name && !user.firstName) {
              user.firstName = user.first_name;
            }
            if (user.last_name && !user.lastName) {
              user.lastName = user.last_name;
            }
            localStorage.setItem(Auth.STORAGE_KEY, JSON.stringify(user));
            Auth._currentUser = user;
            Auth._isLoggedIn = true;
            Auth.updateUI();
          }
        } else if (Auth._isLoggedIn) {
          console.warn('Session expired on server — logging out locally.');
          Auth.clearSession();
        }
      })
      .catch(function(err) {
        console.warn('Could not verify session with server:', err.message);
        // Don't clear session on network error - keep cached state
      });
    },
    
    // ============================================
    // REGISTER NEW USER - RETURNS PROMISE
    // ============================================
    register: function(userData) {
      return new Promise(function(resolve, reject) {
        var payload = {
          first_name: userData.firstName,
          last_name: userData.lastName,
          email: userData.email,
          password: userData.password,
          dob: userData.dob || '',
          gender: userData.gender || 'prefer-not'
        };
        
        fetch(Auth.API.SIGNUP, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify(payload)
        })
        .then(function(response) {
          return response.json();
        })
        .then(function(data) {
          if (data.success) {
            var user = {
              id: data.user_id || 'user_' + Date.now(),
              first_name: userData.firstName,
              firstName: userData.firstName,
              last_name: userData.lastName,
              lastName: userData.lastName,
              email: userData.email,
              gender: userData.gender || 'prefer-not',
              star_shells: data.star_shells || 0,
              created_at: new Date().toISOString()
            };
            
            Auth.saveSession(user);
            resolve({ success: true, user: user, message: data.message });
          } else {
            reject({ success: false, message: data.message || 'Registration failed' });
          }
        })
        .catch(function(error) {
          reject({ success: false, message: 'Network error: ' + error.message });
        });
      });
    },
    
    // ============================================
    // LOGIN - RETURNS PROMISE - FIXED: saves both formats
    // ============================================
    login: function(email, password) {
      return new Promise(function(resolve, reject) {
        if (!email || !password) {
          reject({ success: false, message: 'Email and password are required' });
          return;
        }
        
        var payload = {
          email: email,
          password: password
        };
        
        fetch(Auth.API.LOGIN, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify(payload)
        })
        .then(function(response) {
          return response.json();
        })
        .then(function(data) {
          if (data.success) {
            // Create user with BOTH camelCase and snake_case for compatibility
            var user = {
              id: data.user.id || 'user_' + Date.now(),
              first_name: data.user.first_name || 'Explorer',
              firstName: data.user.first_name || 'Explorer',
              last_name: data.user.last_name || '',
              lastName: data.user.last_name || '',
              email: email,
              gender: data.user.gender || 'prefer-not',
              star_shells: data.user.star_shells || 0,
              created_at: data.user.created_at || new Date().toISOString()
            };
            
            Auth.saveSession(user);
            resolve({ success: true, user: user, message: data.message || 'Login successful' });
          } else {
            reject({ success: false, message: data.message || 'Invalid email or password' });
          }
        })
        .catch(function(error) {
          reject({ success: false, message: 'Network error: ' + error.message });
        });
      });
    },
    
    // ============================================
    // LOGOUT
    // ============================================
    logout: function() {
      fetch(this.API.LOGOUT, {
        method: 'POST',
        credentials: 'include'
      })
      .catch(function(err) {
        console.warn('Could not reach logout endpoint:', err);
      })
      .finally(function() {
        Auth.clearSession();
        window.location.href = 'index.html';
      });
    },
    
    // ============================================
    // UI UPDATES
    // ============================================
    updateUI: function() {
      var isLoggedIn = this.isLoggedIn();
      var user = this.getCurrentUser();
      
      this.updateAuthButtons(isLoggedIn);
      this.updateSidebar(isLoggedIn, user);
      this.updateSidebarButton(isLoggedIn);
      this.updateProtectedContent(isLoggedIn);
      this.updateRoadmapLock(isLoggedIn);
      
      document.dispatchEvent(new CustomEvent('authChange', { 
        detail: { isLoggedIn: isLoggedIn, user: user } 
      }));
    },
    
    updateAuthButtons: function(isLoggedIn) {
      var authButtons = document.getElementById('authButtons');
      if (!authButtons) return;
      
      if (isLoggedIn) {
        authButtons.style.display = 'none';
      } else {
        authButtons.style.display = 'flex';
        authButtons.innerHTML = `
          <a href="signin.html" class="auth-btn login interactive">Sign In</a>
          <a href="signup.html" class="auth-btn signup interactive">Sign Up</a>
        `;
      }
    },
    
    updateSidebar: function(isLoggedIn, user) {
      var sidebar = document.getElementById('sidebar');
      var sidebarOverlay = document.getElementById('sidebarOverlay');
      
      if (isLoggedIn && user) {
        if (sidebar) {
          sidebar.style.display = 'flex';
          sidebar.classList.remove('open');
        }
        if (sidebarOverlay) {
          sidebarOverlay.classList.remove('active');
        }
        
        var avatar = document.getElementById('sidebarAvatar');
        var username = document.getElementById('sidebarUsername');
        var email = document.getElementById('sidebarEmail');
        
        if (avatar) {
          avatar.innerHTML = '<img src="imgs/Cattoimages/cattologo.png" alt="' + (user.firstName || 'User') + '">';
        }
        if (username) {
          username.textContent = [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Explorer';
        }
        if (email) {
          email.textContent = user.email || '';
        }
        
      } else {
        if (sidebar) {
          sidebar.style.display = 'none';
          sidebar.classList.remove('open');
        }
        if (sidebarOverlay) {
          sidebarOverlay.classList.remove('active');
        }
      }
    },
    
    updateSidebarButton: function(isLoggedIn) {
      var menuToggle = document.getElementById('menuToggle');
      if (!menuToggle) return;
      
      if (isLoggedIn) {
        menuToggle.style.display = 'flex';
      } else {
        menuToggle.style.display = 'none';
      }
    },
    
    removeFloatingBadge: function() {
      var floatingBadge = document.querySelector('.floating-user-badge');
      if (floatingBadge) {
        floatingBadge.remove();
      }
    },
    
    updateProtectedContent: function(isLoggedIn) {
      var protectedElements = document.querySelectorAll('.protected-content');
      protectedElements.forEach(function(el) {
        if (isLoggedIn) {
          el.style.display = '';
          el.style.pointerEvents = '';
        } else {
          el.style.display = 'none';
        }
      });
    },
    
    updateRoadmapLock: function(isLoggedIn) {
      var roadmapContainer = document.getElementById('roadmapContainer');
      var roadmapLock = document.getElementById('roadmapLockOverlay');
      
      if (!isLoggedIn && roadmapContainer) {
        if (!roadmapLock) {
          var overlay = document.createElement('div');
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
        var overlay = document.getElementById('roadmapLockOverlay');
        if (overlay) overlay.remove();
      }
    },
    
    setupProtectedContent: function() {
      var startBtn = document.getElementById('startBtn');
      if (startBtn) {
        startBtn.addEventListener('click', function(e) {
          if (!Auth.isLoggedIn()) {
            e.preventDefault();
            Auth.showLoginPrompt();
          }
        });
      }
    },
    
    showLoginPrompt: function() {
      if (this.isLoggedIn()) return;
      
      var modal = document.getElementById('loginPromptModal');
      if (modal) {
        modal.classList.add('open');
        return;
      }
      
      modal = document.createElement('div');
      modal.id = 'loginPromptModal';
      modal.className = 'modal-backdrop auth-gate open';
      modal.innerHTML = `
        <div class="modal-card login-prompt-card">
          <button class="modal-close" id="loginPromptClose"><i class="fas fa-times"></i></button>
          <div style="text-align:center; font-size:64px; margin-bottom:10px;">🌍</div>
          <h2 style="font-family: var(--font-display); color: var(--plum); margin:0 0 8px;">Welcome to Language Island!</h2>
          <p style="color: var(--plum-soft); font-weight:700; margin:0 0 24px;">To start your learning adventure, please create an account or sign in first.</p>
          <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
            <a href="signup.html" class="auth-btn signup" style="font-size:16px; padding:12px 28px;">Sign Up</a>
            <a href="signin.html" class="auth-btn login" style="font-size:16px; padding:12px 28px;">Sign In</a>
          </div>
          <button id="loginPromptCloseBtn" style="margin-top:16px; background:none; border:none; color:var(--plum-soft); cursor:pointer; font-family:var(--font-display); font-weight:700; font-size:14px;">Maybe later</button>
        </div>
      `;
      
      document.body.appendChild(modal);
      
      var closeModal = function() {
        modal.classList.remove('open');
        setTimeout(function() { modal.remove(); }, 300);
      };
      
      modal.querySelector('#loginPromptClose').addEventListener('click', closeModal);
      modal.querySelector('#loginPromptCloseBtn').addEventListener('click', closeModal);
      modal.addEventListener('click', function(e) {
        if (e.target === modal) closeModal();
      });
    }
  };
}

// ============================================
// AUTO-INITIALIZE
// ============================================
document.addEventListener('DOMContentLoaded', function() {
  if (typeof Auth !== 'undefined') {
    Auth.init();
  }
});

window.addEventListener('pageshow', function() {
  if (typeof Auth !== 'undefined') {
    Auth.init();
  }
});

// Global helper functions
function isUserLoggedIn() {
  return typeof Auth !== 'undefined' && Auth.isLoggedIn();
}

function getCurrentUser() {
  return typeof Auth !== 'undefined' ? Auth.getCurrentUser() : null;
}
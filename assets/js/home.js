// ============================================
// HOME PAGE - SIDEBAR & INTERACTIONS
// ============================================

document.addEventListener('DOMContentLoaded', function() {
  // ============================================
  // SIDEBAR MENU FUNCTIONALITY - FIXED
  // ============================================
  const menuToggle = document.getElementById('menuToggle');
  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  const sidebarClose = document.getElementById('sidebarClose');
  
  function toggleSidebar() {
    if (sidebar.classList.contains('open')) {
      closeSidebar();
      return;
    }
    sidebar.classList.add('open');
    Overlay.open(sidebarOverlay, { panel: '#sidebar', openClass: 'active', onClose: () => sidebar.classList.remove('open') });
  }
  
  function closeSidebar() {
    sidebar.classList.remove('open');
    if (window.Overlay) Overlay.close(sidebarOverlay);
  }
  
  // Open sidebar
  if (menuToggle) {
    menuToggle.addEventListener('click', toggleSidebar);
  }
  
  // Close sidebar
  if (sidebarClose) {
    sidebarClose.addEventListener('click', closeSidebar);
  }
  
  if (sidebarOverlay) {
    sidebarOverlay.addEventListener('click', closeSidebar);
  }
  
  // Close on Escape key
  
  // ============================================
  // LOGOUT FUNCTION - FIXED
  // ============================================
  const logoutBtn = document.getElementById('menuLogout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function(e) {
      e.preventDefault();
      if (typeof Sound !== 'undefined') Sound.locked();
      
      if (confirm('Are you sure you want to logout?')) {
        // Close sidebar first
        closeSidebar();
        
        // Clear auth data
        Auth.clearSession();
        
        // Show toast
        showToast('👋 Logged out successfully!');
        
        // Force redirect to refresh state
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 500);
      }
    });
    
    // Hover sound
    logoutBtn.addEventListener('mouseenter', function() {
      if (typeof Sound !== 'undefined') Sound.hover();
    });
  }
  
  // ============================================
  // SIDEBAR MENU ITEMS
  // ============================================
  const menuItems = document.querySelectorAll('.sidebar-menu li a:not(.logout)');
  menuItems.forEach(item => {
    item.addEventListener('click', function(e) {
      e.preventDefault();
      if (typeof Sound !== 'undefined') Sound.pop();
      showToast(`📌 ${this.textContent.trim()} page coming soon!`);
      closeSidebar();
    });
    
    // Hover sound
    item.addEventListener('mouseenter', function() {
      if (typeof Sound !== 'undefined') Sound.hover();
    });
  });
  
  // ============================================
  // TOAST FUNCTION
  // ============================================
  window.showToast = function(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    if (toast && toastMessage) {
      toastMessage.textContent = message;
      toast.classList.add('show');
      clearTimeout(window.toastTimer);
      window.toastTimer = setTimeout(() => {
        toast.classList.remove('show');
      }, 2500);
    }
  };
  
  // ============================================
  // MUTE TOGGLE
  // ============================================
  const muteToggle = document.getElementById('muteToggle');
  if (muteToggle) {
    let soundOn = true;
    muteToggle.addEventListener('click', function() {
      soundOn = !soundOn;
      muteToggle.innerHTML = soundOn ? '<i class="fas fa-volume-up"></i>' : '<i class="fas fa-volume-mute"></i>';
      if (typeof Sound !== 'undefined') Sound.toggle();
      showToast(soundOn ? '🔊 Sound ON!' : '🔇 Sound OFF!');
    });
  }
  
  // ============================================
  // BRAND LOGO CLICK
  // ============================================
  const brandLogo = document.getElementById('brandLogo');
  if (brandLogo) {
    brandLogo.addEventListener('click', function() {
      if (typeof Sound !== 'undefined') Sound.pop();
      window.location.href = 'index.html';
    });
  }
  
  // ============================================
  // SUN INTERACTION
  // ============================================
  const sun = document.getElementById('sun');
  if (sun) {
    sun.addEventListener('click', function() {
      if (typeof Sound !== 'undefined') Sound.win();
      this.style.animation = 'none';
      setTimeout(() => {
        this.style.animation = 'pulse-sun 4.5s ease-in-out infinite';
      }, 100);
    });
  }
  
  // ============================================
  // START BUTTON
  // ============================================
  const startBtn = document.getElementById('startBtn');
  if (startBtn) {
    startBtn.addEventListener('click', function() {
      if (typeof Sound !== 'undefined') Sound.pop();
      // If not logged in, show login prompt (handled by Auth)
      if (!Auth.isLoggedIn()) {
        Auth.showLoginPrompt();
      } else {
        // Scroll to language selection
        document.getElementById('languageSelection').scrollIntoView({ behavior: 'smooth' });
      }
    });
  }
  
  // ============================================
  // AUTH STATE CHANGE LISTENER
  // ============================================
  document.addEventListener('authChange', function(e) {
    const isLoggedIn = e.detail.isLoggedIn;
    // Update sidebar button visibility
    const menuToggle = document.getElementById('menuToggle');
    if (menuToggle) {
      if (isLoggedIn) {
        menuToggle.style.display = 'flex';
      } else {
        menuToggle.style.display = 'none';
      }
    }
  });
  
  console.log('🏠 Home page initialized!');
});

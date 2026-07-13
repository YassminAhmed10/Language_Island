/* =========================================================
   HEADER.JS - Header, Sidebar, Auth Controls (Optimized)
   ========================================================= */

// Wait for DOM to be ready, but don't block rendering
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHeader);
} else {
  // DOM already loaded, run immediately
  initHeader();
}

function initHeader() {

  // =========================================================
  // USER AUTH FUNCTIONS - Optimized with caching
  // =========================================================
  
  var cachedUser = null;
  var cachedLoginStatus = null;

  function isUserLoggedIn() {
    if (cachedLoginStatus !== null) {
      return cachedLoginStatus;
    }
    var user = localStorage.getItem('languageIslandUser');
    cachedLoginStatus = user !== null && user !== 'null' && user !== '';
    return cachedLoginStatus;
  }

  function getCurrentUser() {
    if (cachedUser) return cachedUser;
    try {
      cachedUser = JSON.parse(localStorage.getItem('languageIslandUser'));
      return cachedUser;
    } catch(e) {
      return null;
    }
  }

  function clearCache() {
    cachedUser = null;
    cachedLoginStatus = null;
  }

  function setUser(userData) {
    localStorage.setItem('languageIslandUser', JSON.stringify(userData));
    clearCache();
    updateHeaderUI();
    updateHeaderDisplays();
  }

  function logoutUser() {
    fetch('../Backend/logout.php', { method: 'POST' })
      .catch(function(err) { console.warn('Could not reach logout endpoint:', err); })
      .finally(function() {
        localStorage.removeItem('languageIslandUser');
        clearCache();
        updateHeaderUI();
        updateHeaderDisplays();
        if (typeof Sound !== 'undefined') Sound.pop();
        window.location.href = 'index.html';
      });
  }

  function verifySessionWithServer() {
    if (!isUserLoggedIn()) return;

    fetch('../Backend/check_session.php')
      .then(function(res) { return res.json(); })
      .then(function(data) {
        if (!data.logged_in) {
          console.warn('header.js: cached session is stale — clearing it.');
          localStorage.removeItem('languageIslandUser');
          clearCache();
          updateHeaderUI();
          updateHeaderDisplays();
        }
      })
      .catch(function(err) {
        console.warn('header.js: could not verify session with server:', err);
      });
  }

  // =========================================================
  // UPDATE COINS & STARS - Optimized
  // =========================================================

  var coinCache = null;
  var starCache = null;

  function updateHeaderCoins() {
    var coins = coinCache;
    if (coins === null) {
      try {
        coins = parseInt(localStorage.getItem('languageIslandCoins')) || 0;
      } catch(e) {
        coins = 0;
      }
      coinCache = coins;
    }
    
    var el = document.getElementById('headerCoins');
    if (el && el.textContent != coins) el.textContent = coins;
  }

  function updateHeaderStars() {
    var stars = starCache;
    if (stars === null) {
      var progress = {};
      try {
        progress = JSON.parse(localStorage.getItem('language-island-games-progress')) || {};
      } catch(e) {}
      
      stars = 0;
      Object.values(progress).forEach(function(v) {
        stars += v.stars || 0;
      });
      starCache = stars;
    }
    
    var el = document.getElementById('headerStars');
    if (el && el.textContent != stars) el.textContent = stars;
  }

  function updateHeaderDisplays() {
    if (document.getElementById('headerCoins')) updateHeaderCoins();
    if (document.getElementById('headerStars')) updateHeaderStars();
  }

  function clearCoinCache() {
    coinCache = null;
    starCache = null;
  }

  function earnCoins(amount, activity) {
    var current = 0;
    try {
      current = parseInt(localStorage.getItem('languageIslandCoins')) || 0;
    } catch(e) {}
    
    var newAmount = current + amount;
    localStorage.setItem('languageIslandCoins', newAmount.toString());
    clearCoinCache();
    updateHeaderCoins();
    
    if (typeof window.showToast !== 'undefined') {
      window.showToast('🪙 +' + amount + ' coins from ' + activity + '!');
    }
    
    if (typeof Sound !== 'undefined') Sound.unlock();
  }

  // =========================================================
  // UPDATE HEADER UI - FIXED TO READ FROM DATABASE (first_name)
  // =========================================================
  
  function updateHeaderUI() {
    var authButtons = document.getElementById('authButtons');
    var userMenuWrapper = document.getElementById('userMenuWrapper');
    var userAvatar = document.getElementById('userAvatarIcon');
    var sidebarUsername = document.getElementById('sidebarUsername');
    var sidebarEmail = document.getElementById('sidebarEmail');
    var sidebarUserImage = document.getElementById('sidebarUserImage');

    if (isUserLoggedIn()) {
      if (authButtons) authButtons.style.display = 'none';
      if (userMenuWrapper) userMenuWrapper.style.display = 'flex';
      
      var user = getCurrentUser();
      console.log('👤 Header: Current user data from localStorage:', user);
      
      if (user) {
        // FIXED: Get the name from database fields (first_name)
        // The database returns first_name, not firstName
        var displayName = user.first_name || user.firstName || user.name || 'Explorer';
        var userEmail = user.email || 'explorer@languageisland.com';
        
        console.log('📝 Header: Display name from database:', displayName);
        
        if (sidebarUsername) {
          sidebarUsername.textContent = displayName;
          console.log('✅ Sidebar username set to:', displayName);
        }
        if (sidebarEmail) {
          sidebarEmail.textContent = userEmail;
        }
        
        // Update avatar images
        var avatarSrc = user.avatar || 'imgs/Cattoimages/default-catto.png';
        if (userAvatar) {
          userAvatar.src = avatarSrc;
        }
        if (sidebarUserImage) {
          sidebarUserImage.src = avatarSrc;
        }
      }
      
      var coinsDisplay = document.querySelector('.coins-display');
      var starsDisplay = document.querySelector('.stars-display');
      if (coinsDisplay) coinsDisplay.style.display = 'flex';
      if (starsDisplay) starsDisplay.style.display = 'flex';
      
      if (document.getElementById('headerCoins')) updateHeaderCoins();
      if (document.getElementById('headerStars')) updateHeaderStars();
      
    } else {
      if (authButtons) authButtons.style.display = 'flex';
      if (userMenuWrapper) userMenuWrapper.style.display = 'none';
      
      var coinsDisplay = document.querySelector('.coins-display');
      var starsDisplay = document.querySelector('.stars-display');
      if (coinsDisplay) coinsDisplay.style.display = 'none';
      if (starsDisplay) starsDisplay.style.display = 'none';
    }
  }

  // =========================================================
  // SIDEBAR CONTROLS - Optimized
  // =========================================================
  
  var menuToggle = document.getElementById('menuToggle');
  var sidebar = document.getElementById('sidebar');
  var sidebarOverlay = document.getElementById('sidebarOverlay');
  var sidebarClose = document.getElementById('sidebarClose');
  var isSidebarOpen = false;

  function openSidebar() {
    if (!sidebar || isSidebarOpen) return;
    isSidebarOpen = true;
    sidebar.classList.add('open');
    if (sidebarOverlay) sidebarOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (typeof Sound !== 'undefined') Sound.pop();
  }

  function closeSidebar() {
    if (!sidebar || !isSidebarOpen) return;
    isSidebarOpen = false;
    sidebar.classList.remove('open');
    if (sidebarOverlay) sidebarOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  function toggleSidebar() {
    if (isSidebarOpen) {
      closeSidebar();
    } else {
      openSidebar();
    }
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', function(e) {
      e.stopPropagation();
      if (isUserLoggedIn()) {
        toggleSidebar();
      } else {
        window.location.href = 'signin.html';
      }
    });
  }

  if (sidebarClose) {
    sidebarClose.addEventListener('click', closeSidebar);
  }

  if (sidebarOverlay) {
    sidebarOverlay.addEventListener('click', closeSidebar);
  }

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      closeSidebar();
    }
  });

  // =========================================================
  // HIGHLIGHT ACTIVE MENU ITEM - Optimized
  // =========================================================
  
  function highlightActiveMenuItem() {
    var currentPage = window.location.pathname.split('/').pop() || 'index.html';
    var menuItems = document.querySelectorAll('.sidebar-menu a');
    
    menuItems.forEach(function(item) {
      var href = item.getAttribute('href');
      if (href === currentPage) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  }

  // =========================================================
  // LOGOUT
  // =========================================================
  
  var logoutBtn = document.getElementById('menuLogout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function(e) {
      e.preventDefault();
      logoutUser();
    });
  }

  // =========================================================
  // HIGHLIGHT ACTIVE NAV PAGE - Optimized
  // =========================================================
  
  function highlightActiveNav() {
    var currentPage = window.location.pathname.split('/').pop() || 'index.html';
    var navBtns = document.querySelectorAll('.nav-btn');
    
    navBtns.forEach(function(btn) {
      var href = btn.getAttribute('href');
      if (href === currentPage) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  // =========================================================
  // BRAND LOGO CLICK - Go to Home
  // =========================================================
  
  var brand = document.querySelector('.brand');
  if (brand) {
    brand.addEventListener('click', function() {
      if (typeof Sound !== 'undefined') Sound.pop();
      window.location.href = 'index.html';
    });
  }

  // =========================================================
  // CHECK FOR RETURN FROM LOGIN - Optimized
  // =========================================================
  
  function checkReturnFromLogin() {
    var justSignedIn = sessionStorage.getItem('justSignedIn');
    if (justSignedIn === 'true') {
      sessionStorage.removeItem('justSignedIn');
      clearCache();
      updateHeaderUI();
      updateHeaderDisplays();
      
      if (typeof window.showToast !== 'undefined') {
        setTimeout(function() {
          window.showToast('👋 Welcome back!');
        }, 300);
      }
    }

    var justSignedUp = sessionStorage.getItem('justSignedUp');
    if (justSignedUp === 'true') {
      sessionStorage.removeItem('justSignedUp');
      clearCache();
      updateHeaderUI();
      updateHeaderDisplays();
      
      var currentCoins = 0;
      try {
        currentCoins = parseInt(localStorage.getItem('languageIslandCoins')) || 0;
      } catch(e) {}
      
      if (currentCoins === 0) {
        earnCoins(20, 'Welcome Bonus');
      }
      
      if (typeof window.showToast !== 'undefined') {
        setTimeout(function() {
          window.showToast('🎉 Welcome to Language Island! Here are 20 coins!');
        }, 300);
      }
    }
  }

  // =========================================================
  // SOUND SYSTEM - Initialize quickly
  // =========================================================
  if (typeof Sound !== 'undefined') {
    Sound._enabled = true;
    setTimeout(function() {
      Sound._init();
    }, 100);
  }

  // =========================================================
  // INIT - Run everything quickly
  // =========================================================
  
  var coinsDisplay = document.querySelector('.coins-display');
  var starsDisplay = document.querySelector('.stars-display');
  if (coinsDisplay) coinsDisplay.style.display = 'none';
  if (starsDisplay) starsDisplay.style.display = 'none';
  
  updateHeaderUI();
  highlightActiveNav();
  highlightActiveMenuItem();
  checkReturnFromLogin();
  verifySessionWithServer();

  // =========================================================
  // EXPOSE FUNCTIONS FOR USE IN OTHER PAGES
  // =========================================================
  
  window.isUserLoggedIn = isUserLoggedIn;
  window.getCurrentUser = getCurrentUser;
  window.setUser = setUser;
  window.logoutUser = logoutUser;
  window.openSidebar = openSidebar;
  window.closeSidebar = closeSidebar;
  window.updateHeaderCoins = updateHeaderCoins;
  window.updateHeaderStars = updateHeaderStars;
  window.updateHeaderDisplays = updateHeaderDisplays;
  window.verifySessionWithServer = verifySessionWithServer;
  window.earnCoins = earnCoins;
  window.getCoins = function() {
    try {
      return parseInt(localStorage.getItem('languageIslandCoins')) || 0;
    } catch(e) {
      return 0;
    }
  };
  window.setCoins = function(amount) {
    localStorage.setItem('languageIslandCoins', amount.toString());
    clearCoinCache();
    updateHeaderCoins();
  };

  console.log('🔧 Header.js loaded (optimized)');
}
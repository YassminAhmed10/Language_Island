/* =========================================================
   HOME.JS - Home page functionality (Complete)
   ========================================================= */

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHome);
} else {
  initHome();
}

function initHome() {

  // ============================================
  // LANGUAGE DATA - COMPLETE CONFIGURATION
  // ============================================
  var languages = {
    en: { 
      name: 'English', 
      flag: 'fi-gb', 
      color: '#012169', 
      path: 'english', 
      video: 'imgs/Catto_Videos/Catto_English.webm',
      greeting: 'Hello my friend! I am Catto! 🐱',
      shortGreeting: 'Hello!',
      sound: 'Sounds/Hello.mp3'
    },
    fr: { 
      name: 'French', 
      flag: 'fi-fr', 
      color: '#002395', 
      path: 'french', 
      video: 'imgs/Catto_Videos/Catto_French.webm',
      greeting: 'Bonjour mon ami! Je suis Catto! 🐱',
      shortGreeting: 'Bonjour!',
      sound: 'Sounds/Bonjour mon ami, je suis Catto.mp3'
    },
    es: { 
      name: 'Spanish', 
      flag: 'fi-es', 
      color: '#C60B1E', 
      path: 'spanish', 
      video: 'imgs/Catto_Videos/Catto_Spain.webm',
      greeting: '¡Hola amigo! Soy Catto! 🐱',
      shortGreeting: '¡Hola!',
      sound: 'Sounds/Hola.mp3'
    },
    it: { 
      name: 'Italian', 
      flag: 'fi-it', 
      color: '#009246', 
      path: 'italian', 
      video: 'imgs/Catto_Videos/Catto_Italy.webm',
      greeting: 'Ciao amico! Sono Catto! 🐱',
      shortGreeting: 'Ciao!',
      sound: 'Sounds/Ciao.mp3'
    },
    de: { 
      name: 'German', 
      flag: 'fi-de', 
      color: '#DD0000', 
      path: 'german', 
      video: 'imgs/Catto_Videos/Catto_German.webm',
      greeting: 'Hallo mein Freund! Ich bin Catto! 🐱',
      shortGreeting: 'Hallo!',
      sound: 'Sounds/Hallo.mp3'
    },
    ar: { 
      name: 'Arabic', 
      flag: 'fi-eg', 
      color: '#CE1126', 
      path: 'arabic', 
      video: 'imgs/Catto_Videos/Catto_Egypt.webm',
      greeting: 'مرحباً يا صديقي! أنا كاتو! 🐱',
      shortGreeting: 'مرحباً!',
      sound: 'Sounds/مرحبا صديقي.wav'
    }
  };

  // ============================================
  // STATE MANAGEMENT
  // ============================================
  var state = {
    currentLang: 'en',
    isPlaying: false,
    currentAudio: null,
    currentVideo: null,
    messageTimeout: null
  };

  // ============================================
  // DOM ELEMENTS
  // ============================================
  var langNavBtns = document.querySelectorAll('.lang-nav-btn');
  var catVideo = document.getElementById('catVideo');
  var speechBubble = document.getElementById('speechBubble');
  var speechText = document.getElementById('speechText');

  // ============================================
  // MEDIA CONTROL FUNCTIONS
  // ============================================
  
  // Stop any currently playing video
  function stopVideo() {
    if (catVideo) {
      catVideo.pause();
      catVideo.currentTime = 0;
      catVideo.src = '';
      catVideo.load();
    }
  }

  // Stop any currently playing audio
  function stopAudio() {
    if (state.currentAudio) {
      state.currentAudio.pause();
      state.currentAudio.currentTime = 0;
      state.currentAudio = null;
    }
  }

  // Stop all media and reset state
  function stopAllMedia() {
    stopVideo();
    stopAudio();
    
    if (state.messageTimeout) {
      clearTimeout(state.messageTimeout);
      state.messageTimeout = null;
    }
    
    if (speechBubble) {
      speechBubble.classList.remove('show');
    }
    
    state.isPlaying = false;
  }

  // ============================================
  // CHECK LOGIN STATUS
  // ============================================
  function isUserLoggedIn() {
    if (typeof window.isUserLoggedIn === 'function') {
      return window.isUserLoggedIn();
    }
    var user = localStorage.getItem('languageIslandUser');
    return user !== null && user !== 'null' && user !== '';
  }

  // ============================================
  // PLAY GREETING SOUND
  // ============================================
  function playGreetingSound(langKey) {
    var lang = languages[langKey];
    if (!lang || !lang.sound) return;
    
    // Stop any current audio first
    stopAudio();
    
    try {
      var audio = new Audio(lang.sound);
      audio.volume = 0.8;
      state.currentAudio = audio;
      
      audio.play().catch(function(e) {
        console.log('Sound play failed:', e);
        state.currentAudio = null;
      });
    } catch(e) {
      console.log('Audio error:', e);
    }
  }

  // ============================================
  // PLAY GREETING VIDEO
  // ============================================
  function playGreetingVideo(langKey) {
    var lang = languages[langKey];
    if (!lang || !lang.video) return;
    
    // Stop any current video first
    stopVideo();
    
    if (!catVideo) return;
    
    // Load and play new video
    catVideo.src = lang.video;
    catVideo.load();
    
    catVideo.play().catch(function(e) {
      console.log('Video autoplay blocked:', e);
      // Try again after user interaction
      setTimeout(function() {
        catVideo.play().catch(function() {});
      }, 300);
    });
    
    // Add talking animation
    catVideo.classList.remove('talking');
    void catVideo.offsetWidth;
    catVideo.classList.add('talking');
  }

  // ============================================
  // SHOW GREETING MESSAGE
  // ============================================
  function showGreetingMessage(langKey) {
    var lang = languages[langKey];
    if (!lang) return;
    
    // Clear previous timeout
    if (state.messageTimeout) {
      clearTimeout(state.messageTimeout);
      state.messageTimeout = null;
    }
    
    // Update speech bubble
    if (speechText) {
      speechText.textContent = lang.greeting;
      speechText.style.color = lang.color;
    }
    
    // Show speech bubble
    if (speechBubble) {
      speechBubble.style.borderColor = lang.color;
      speechBubble.classList.add('show');
    }
    
    // Auto-hide after 5 seconds
    state.messageTimeout = setTimeout(function() {
      if (speechBubble) {
        speechBubble.classList.remove('show');
      }
      state.messageTimeout = null;
    }, 5000);
  }

  // ============================================
  // MAIN LANGUAGE SWITCH FUNCTION
  // ============================================
  function switchLanguage(langKey) {
    // Prevent switching if already playing this language
    if (langKey === state.currentLang && state.isPlaying) {
      return;
    }
    
    // Stop all current media first
    stopAllMedia();
    
    // Update state
    state.currentLang = langKey;
    state.isPlaying = true;
    
    // Play new language content
    playGreetingVideo(langKey);
    playGreetingSound(langKey);
    showGreetingMessage(langKey);
    
    // Reset playing state after content finishes
    setTimeout(function() {
      state.isPlaying = false;
    }, 6000);
  }

  // ============================================
  // TOAST
  // ============================================
  function showToast(message, isSuccess) {
    var toast = document.getElementById('toast');
    var toastMessage = document.getElementById('toastMessage');
    if (toast && toastMessage) {
      toastMessage.textContent = message;
      toast.classList.add('show');
      if (isSuccess) {
        toast.style.background = '#58C27D';
      } else {
        toast.style.background = '#2E2657';
      }
      clearTimeout(toast._timer);
      toast._timer = setTimeout(function() {
        toast.classList.remove('show');
        toast.style.background = '';
      }, 2500);
    }
  }

  // ============================================
  // LANGUAGE NAVBAR - CLICK HANDLERS
  // ============================================
  if (langNavBtns.length > 0) {
    langNavBtns.forEach(function(btn) {
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        var lang = this.dataset.lang;
        
        // Update active button state
        langNavBtns.forEach(function(b) { b.classList.remove('active'); });
        this.classList.add('active');
        
        // Switch language
        switchLanguage(lang);
      });
      
      btn.addEventListener('mouseenter', function() {
        if (typeof Sound !== 'undefined') Sound.hover();
      });
    });
  }

  // ============================================
  // CLICK ON CATTO VIDEO - RANDOM GREETING
  // ============================================
  if (catVideo) {
    catVideo.addEventListener('click', function() {
      var langKeys = Object.keys(languages);
      var randomLang = langKeys[Math.floor(Math.random() * langKeys.length)];
      
      // Update active button
      langNavBtns.forEach(function(b) {
        b.classList.remove('active');
        if (b.dataset.lang === randomLang) {
          b.classList.add('active');
        }
      });
      
      switchLanguage(randomLang);
      
      if (typeof Sound !== 'undefined') Sound.pop();
    });
  }

  // ============================================
  // AUTO-PLAY FIRST GREETING
  // ============================================
  setTimeout(function() {
    var activeBtn = document.querySelector('.lang-nav-btn.active');
    var lang = activeBtn ? activeBtn.dataset.lang : 'en';
    // Set initial state without animation
    var langData = languages[lang];
    if (langData && speechText) {
      speechText.textContent = langData.greeting;
      speechText.style.color = langData.color;
    }
    if (speechBubble) {
      speechBubble.style.borderColor = langData.color;
      speechBubble.classList.add('show');
    }
    // Auto-hide after 5 seconds
    state.messageTimeout = setTimeout(function() {
      if (speechBubble) {
        speechBubble.classList.remove('show');
      }
      state.messageTimeout = null;
    }, 5000);
    
    // Play initial video
    if (catVideo && langData) {
      catVideo.src = langData.video;
      catVideo.load();
      catVideo.play().catch(function() {});
    }
  }, 800);

  // ============================================
  // MODAL HELPERS
  // ============================================
  function openModal(modalId) {
    var modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      if (typeof Sound !== 'undefined') Sound.pop();
    }
  }

  function closeModal(modalId) {
    var modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop').forEach(function(m) {
      m.classList.remove('open');
    });
    document.body.style.overflow = '';
  }

  // ============================================
  // SHOW LOGIN REQUIRED MODAL
  // ============================================
  function showLoginRequiredModal() {
    openModal('loginRequiredModal');
  }

  // ============================================
  // SHOW LANGUAGE SELECTION MODAL
  // ============================================
  function showLanguageSelectionModal() {
    var grid = document.getElementById('languageGridModal');
    if (!grid) return;
    
    var langImages = {
      ar: 'imgs/buttons/arabic.png',
      en: 'imgs/buttons/English.png',
      fr: 'imgs/buttons/French.png',
      de: 'imgs/buttons/GermanCatto.png',
      it: 'imgs/buttons/Italy.png',
      es: 'imgs/buttons/Spain.png'
    };
    
    var html = '';
    var langKeys = Object.keys(languages);
    for (var i = 0; i < langKeys.length; i++) {
      var key = langKeys[i];
      var lang = languages[key];
      var imgSrc = langImages[key] || 'imgs/buttons/default.png';
      html += `
        <button class="lang-image-btn interactive" data-lang="${key}">
          <img src="${imgSrc}" alt="${lang.name}" onerror="this.src='imgs/buttons/default.png'">
          <span class="lang-label">${lang.name}</span>
        </button>
      `;
    }
    grid.innerHTML = html;
    
    grid.querySelectorAll('.lang-image-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var langKey = this.dataset.lang;
        var lang = languages[langKey];
        if (typeof Sound !== 'undefined') Sound.pop();
        closeModal('languageModal');
        window.location.href = 'language/' + lang.path + '.html';
      });
    });
    
    openModal('languageModal');
  }

  // ============================================
  // HANDLE "LET'S LEARN" BUTTON
  // ============================================
  var startBtn = document.getElementById('startBtn');
  if (startBtn) {
    startBtn.addEventListener('click', function(e) {
      e.preventDefault();
      if (typeof Sound !== 'undefined') Sound.pop();
      
      if (isUserLoggedIn()) {
        showLanguageSelectionModal();
      } else {
        showLoginRequiredModal();
      }
    });
  }

  // ============================================
  // HANDLE MEET CATTO BUTTON
  // ============================================
  var meetBtn = document.getElementById('meetCattoBtn');
  if (meetBtn) {
    meetBtn.addEventListener('click', function() {
      if (typeof Sound !== 'undefined') Sound.pop();
      
      if (isUserLoggedIn()) {
        showLanguageSelectionModal();
      } else {
        showLoginRequiredModal();
      }
    });
  }

  // ============================================
  // MODAL CLOSE HANDLERS
  // ============================================
  var loginModalClose = document.getElementById('loginModalClose');
  if (loginModalClose) {
    loginModalClose.addEventListener('click', function() {
      closeModal('loginRequiredModal');
    });
  }

  var languageModalClose = document.getElementById('languageModalClose');
  if (languageModalClose) {
    languageModalClose.addEventListener('click', function() {
      closeModal('languageModal');
    });
  }

  document.querySelectorAll('.modal-backdrop').forEach(function(backdrop) {
    backdrop.addEventListener('click', function(e) {
      if (e.target === this) {
        this.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  });

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      closeAllModals();
    }
  });

  // ============================================
  // SOUND SYSTEM
  // ============================================
  if (typeof Sound !== 'undefined') {
    Sound._enabled = true;
    setTimeout(function() {
      Sound._init();
    }, 200);
  }

  // ============================================
  // CHECK IF USER JUST SIGNED IN
  // ============================================
  var justSignedIn = sessionStorage.getItem('justSignedIn');
  if (justSignedIn === 'true') {
    sessionStorage.removeItem('justSignedIn');
    setTimeout(function() {
      if (isUserLoggedIn()) {
        showToast('👋 Welcome back!', true);
        showLanguageSelectionModal();
      }
    }, 300);
  }

  var justSignedUp = sessionStorage.getItem('justSignedUp');
  if (justSignedUp === 'true') {
    sessionStorage.removeItem('justSignedUp');
    setTimeout(function() {
      if (isUserLoggedIn()) {
        showToast('🎉 Welcome to Language Island!', true);
        showLanguageSelectionModal();
      }
    }, 300);
  }

  // ============================================
  // MAKE FUNCTIONS AVAILABLE GLOBALLY
  // ============================================
  window.showToast = showToast;
  window.showLoginRequiredModal = showLoginRequiredModal;
  window.showLanguageSelectionModal = showLanguageSelectionModal;
  window.switchLanguage = switchLanguage;
  window.stopAllMedia = stopAllMedia;

  console.log('🐱 Home page loaded with all features!');
}
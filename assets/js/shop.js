/* =========================================================
   SHOP.JS — Complete Shop JavaScript
   ========================================================= */

document.addEventListener('DOMContentLoaded', function() {

  // =========================================================
  // SHOP ITEMS DATA
  // =========================================================
  var shopItems = [
    { 
      id: 'pet_catto',
      icon: '🐱', 
      name: 'Catto Pet', 
      desc: 'A cute Catto to keep you company!',
      price: 50,
      category: 'pets'
    },
    { 
      id: 'pet_dog',
      icon: '🐶', 
      name: 'Doggy Friend', 
      desc: 'A loyal dog friend!',
      price: 40,
      category: 'pets'
    },
    { 
      id: 'hat_coral',
      icon: '🧢', 
      name: 'Coral Hat', 
      desc: 'A stylish coral colored hat!',
      price: 30,
      category: 'accessories'
    },
    { 
      id: 'hat_star',
      icon: '⭐', 
      name: 'Star Crown', 
      desc: 'A shiny star crown!',
      price: 60,
      category: 'accessories'
    },
    { 
      id: 'cape_adventure',
      icon: '🦸', 
      name: 'Adventure Cape', 
      desc: 'Become a language hero!',
      price: 80,
      category: 'clothing'
    },
    { 
      id: 'wand_magic',
      icon: '🪄', 
      name: 'Magic Wand', 
      desc: 'Cast language spells!',
      price: 45,
      category: 'toys'
    }
  ];

  // =========================================================
  // USER DATA MANAGEMENT
  // =========================================================
  var USER_KEY = 'languageIslandUser';
  var COINS_KEY = 'languageIslandCoins';
  var ITEMS_KEY = 'languageIslandItems';

  function getUser() {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY));
    } catch(e) {
      return null;
    }
  }

  function isUserLoggedIn() {
    var user = localStorage.getItem(USER_KEY);
    return user !== null && user !== 'null' && user !== '';
  }

  function getCoins() {
    try {
      return parseInt(localStorage.getItem(COINS_KEY)) || 0;
    } catch(e) {
      return 0;
    }
  }

  function setCoins(amount) {
    localStorage.setItem(COINS_KEY, amount.toString());
  }

  function addCoins(amount) {
    var current = getCoins();
    setCoins(current + amount);
    updateCoinDisplay();
    updateHeaderCoins();
  }

  function getOwnedItems() {
    try {
      return JSON.parse(localStorage.getItem(ITEMS_KEY)) || [];
    } catch(e) {
      return [];
    }
  }

  function setOwnedItems(items) {
    localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
  }

  function addOwnedItem(itemId) {
    var items = getOwnedItems();
    if (!items.includes(itemId)) {
      items.push(itemId);
      setOwnedItems(items);
    }
  }

  function hasItem(itemId) {
    var items = getOwnedItems();
    return items.includes(itemId);
  }

  // =========================================================
  // UPDATE HEADER COINS
  // =========================================================
  function updateHeaderCoins() {
    var coins = getCoins();
    var el = document.getElementById('headerCoins');
    if (el) el.textContent = coins;
  }

  function updateHeaderStars() {
    var progress = {};
    try {
      progress = JSON.parse(localStorage.getItem('language-island-games-progress')) || {};
    } catch(e) {}
    
    var total = 0;
    Object.values(progress).forEach(function(v) {
      total += v.stars || 0;
    });
    
    var el = document.getElementById('headerStars');
    if (el) el.textContent = total;
  }

  // =========================================================
  // UPDATE DISPLAY
  // =========================================================
  function updateCoinDisplay() {
    var coins = getCoins();
    var el = document.getElementById('userCoinBalance');
    if (el) el.textContent = coins;
    
    var totalCoinsEl = document.getElementById('totalCoins');
    if (totalCoinsEl) totalCoinsEl.textContent = coins;
  }

  function updateStarsDisplay() {
    var progress = {};
    try {
      progress = JSON.parse(localStorage.getItem('language-island-games-progress')) || {};
    } catch(e) {}
    
    var total = 0;
    Object.values(progress).forEach(function(v) {
      total += v.stars || 0;
    });
    
    var el = document.getElementById('totalStars');
    if (el) el.textContent = total;
    
    var userStarsEl = document.getElementById('userStarBalance');
    if (userStarsEl) userStarsEl.textContent = total;
  }

  function renderShop() {
    var grid = document.getElementById('shopGrid');
    if (!grid) return;

    var coins = getCoins();
    var owned = getOwnedItems();

    grid.innerHTML = '';

    shopItems.forEach(function(item) {
      var isOwned = owned.includes(item.id);
      var canAfford = coins >= item.price;

      var card = document.createElement('div');
      card.className = 'shop-item' + (isOwned ? ' owned' : '');
      card.innerHTML = `
        ${isOwned ? '<span class="owned-badge">Owned</span>' : ''}
        <span class="item-icon">${item.icon}</span>
        <h3 class="item-name">${item.name}</h3>
        <p class="item-desc">${item.desc}</p>
        <span class="item-price"><span class="coin-icon">🪙</span> ${item.price}</span>
        <button class="buy-btn ${isOwned ? 'owned-btn' : ''}" 
                data-id="${item.id}" 
                ${isOwned ? 'disabled' : ''}>
          ${isOwned ? 'Owned' : (canAfford ? 'Buy Now' : 'Need More Coins')}
        </button>
      `;

      var buyBtn = card.querySelector('.buy-btn');
      if (buyBtn && !isOwned) {
        buyBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          if (canAfford) {
            openPurchaseModal(item);
          } else {
            showToast('Earn more coins by playing games and learning!');
            if (typeof Sound !== 'undefined') Sound.locked();
          }
        });
      }

      grid.appendChild(card);
    });

    renderMyItems();
  }

  // =========================================================
  // RENDER MY ITEMS
  // =========================================================
  function renderMyItems() {
    var grid = document.getElementById('myItemsGrid');
    if (!grid) return;

    var owned = getOwnedItems();
    
    if (owned.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <span class="empty-icon"></span>
          <h3>No items yet!</h3>
          <p>Earn coins and buy your first item!</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = '';
    owned.forEach(function(itemId) {
      var item = shopItems.find(function(i) { return i.id === itemId; });
      if (item) {
        var card = document.createElement('div');
        card.className = 'my-item-card';
        card.innerHTML = `
          <span class="my-item-icon">${item.icon}</span>
          <span class="my-item-name">${item.name}</span>
        `;
        grid.appendChild(card);
      }
    });
  }

  // =========================================================
  // PURCHASE MODAL
  // =========================================================
  var pendingPurchase = null;

  function openPurchaseModal(item) {
    pendingPurchase = item;
    
    document.getElementById('purchaseIcon').textContent = item.icon;
    document.getElementById('purchaseTitle').textContent = 'Confirm Purchase';
    document.getElementById('purchaseText').textContent = 'Are you sure you want to buy this item?';
    document.getElementById('purchaseDetails').innerHTML = `
      <span class="pd-icon">${item.icon}</span>
      <div class="pd-info">
        <div class="pd-name">${item.name}</div>
        <div class="pd-price">🪙 ${item.price} coins</div>
      </div>
    `;
    
    document.getElementById('purchaseModal').classList.add('open');
    document.body.style.overflow = 'hidden';
    if (typeof Sound !== 'undefined') Sound.pop();
  }

  function closePurchaseModal() {
    document.getElementById('purchaseModal').classList.remove('open');
    document.body.style.overflow = '';
    pendingPurchase = null;
  }

  function confirmPurchase() {
    if (!pendingPurchase) return;
    
    var coins = getCoins();
    if (coins < pendingPurchase.price) {
      showToast('Not enough coins!');
      closePurchaseModal();
      return;
    }

    setCoins(coins - pendingPurchase.price);
    addOwnedItem(pendingPurchase.id);
    updateCoinDisplay();
    updateHeaderCoins();
    renderShop();
    
    if (typeof Sound !== 'undefined') Sound.win();
    showToast('You bought ' + pendingPurchase.name + '!');
    closePurchaseModal();
  }

  // Purchase modal events
  document.getElementById('purchaseModalClose').addEventListener('click', closePurchaseModal);
  document.getElementById('purchaseCancel').addEventListener('click', closePurchaseModal);
  document.getElementById('purchaseConfirm').addEventListener('click', confirmPurchase);

  document.getElementById('purchaseModal').addEventListener('click', function(e) {
    if (e.target === this) {
      closePurchaseModal();
    }
  });

  // =========================================================
  // TOAST
  // =========================================================
  function showToast(message) {
    var toast = document.getElementById('toast');
    var toastMessage = document.getElementById('toastMessage');
    if (toast && toastMessage) {
      toastMessage.textContent = message;
      toast.classList.add('show');
      clearTimeout(toast._timer);
      toast._timer = setTimeout(function() {
        toast.classList.remove('show');
      }, 3000);
    }
  }

  // =========================================================
  // UPDATE LOGIN STATUS
  // =========================================================
  function updateLoginStatus() {
    var msg = document.getElementById('loginStatusMsg');
    if (msg) {
      if (isUserLoggedIn()) {
        var user = getUser();
        var name = user ? user.name || 'Explorer' : 'Explorer';
        msg.textContent = 'Welcome, ' + name + '! Spend your coins on cool items!';
        msg.style.color = 'var(--grass)';
        updateCoinDisplay();
        updateStarsDisplay();
        updateHeaderCoins();
        updateHeaderStars();
        renderShop();
      } else {
        msg.textContent = 'Sign in to start earning coins and shopping!';
        msg.style.color = 'var(--coral)';
        document.getElementById('userCoinBalance').textContent = '🔒';
        document.getElementById('userStarBalance').textContent = '🔒';
      }
    }
  }

  // =========================================================
  // MODAL CONTROLS
  // =========================================================
  function openLoginModal() {
    var modal = document.getElementById('loginRequiredModal');
    if (modal) {
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      if (typeof Sound !== 'undefined') Sound.pop();
    }
  }

  function closeLoginModal() {
    var modal = document.getElementById('loginRequiredModal');
    if (modal) {
      modal.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  // Login modal events
  document.getElementById('loginModalClose').addEventListener('click', closeLoginModal);
  document.getElementById('loginRequiredModal').addEventListener('click', function(e) {
    if (e.target === this) {
      closeLoginModal();
    }
  });

  document.getElementById('loginModalSignin').addEventListener('click', function(e) {
    sessionStorage.setItem('returnTo', window.location.pathname);
  });

  document.getElementById('loginModalSignup').addEventListener('click', function(e) {
    sessionStorage.setItem('returnTo', window.location.pathname);
  });

  // =========================================================
  // CHECK FOR RETURN FROM LOGIN
  // =========================================================
  function checkReturnFromLogin() {
    var justSignedIn = sessionStorage.getItem('justSignedIn');
    if (justSignedIn === 'true') {
      sessionStorage.removeItem('justSignedIn');
      setTimeout(function() {
        if (isUserLoggedIn()) {
          updateLoginStatus();
          showToast('Welcome back! Start shopping!');
        }
      }, 500);
    }

    var justSignedUp = sessionStorage.getItem('justSignedUp');
    if (justSignedUp === 'true') {
      sessionStorage.removeItem('justSignedUp');
      setTimeout(function() {
        if (isUserLoggedIn()) {
          updateLoginStatus();
          showToast('🎉 Welcome! Here are your first 20 coins!');
          if (getCoins() === 0) {
            addCoins(20);
          }
        }
      }, 500);
    }
  }

  // =========================================================
  // SOUND SYSTEM
  // =========================================================
  if (typeof Sound !== 'undefined') {
    Sound._enabled = true;
    Sound._init();
  }

  // =========================================================
  // INIT
  // =========================================================
  updateLoginStatus();
  checkReturnFromLogin();

  console.log('Shop loaded!');
});
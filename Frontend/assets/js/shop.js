document.addEventListener('DOMContentLoaded', () => {
  let currentCoins = 0;
  let purchasedItems = [];

  // NOTE: the shop card price labels (e.g. "250 🐚") are just cosmetic text
  // for the player. The REAL price used for the purchase always comes from
  // the server (shop_items.price), never from data-price on the button.

  fetchProfile();

  function fetchProfile() {
    fetch('../Backend/get_profile.php')
      .then(res => res.json())
      .then(data => {
        if (data.success === false && data.error === 'not_logged_in') {
          window.location.href = 'signin.html';
          return;
        }
        if (data.success) {
          currentCoins = data.data.star_shells || 0;
          purchasedItems = data.data.inventory || [];
          updateUI();
        } else {
          console.error("Profile fetch returned success: false");
        }
      })
      .catch(err => console.error("Fetch error on get_profile.php:", err));
  }

  function updateUI() {
    // Header coin display (id="headerCoins" in the topbar)
    const headerCoins = document.getElementById('headerCoins');
    if (headerCoins) headerCoins.innerText = currentCoins;

    // Apply the purple theme immediately if the player owns it
    if (purchasedItems.includes('purple-theme')) {
      document.body.classList.add('theme-royal-purple');
    }

    document.querySelectorAll('.buy-btn').forEach(button => {
      const itemType = button.getAttribute('data-item');
      if (purchasedItems.includes(itemType)) {
        button.classList.add('purchased');
        button.innerText = 'Owned ✔';
        button.disabled = true;
      }
    });
  }

  document.querySelectorAll('.buy-btn').forEach(button => {
    button.addEventListener('click', () => {
      if (button.disabled) return;

      const itemName = button.getAttribute('data-item');
      const displayPrice = parseInt(button.getAttribute('data-price'), 10);

      // Quick client-side check just for instant feedback.
      // The server re-checks this for real before touching the database.
      if (currentCoins < displayPrice) {
        showToast(`❌ Not enough Star Shells!`);
        return;
      }

      button.disabled = true;
      const originalText = button.innerText;
      button.innerText = 'Purchasing...';

      fetch('../Backend/buy_item.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item_name: itemName })
      })
      .then(res => res.json())
      .then(response => {
        if (response.success) {
          // Trust the server's balance, not client math
          currentCoins = response.star_shells;
          purchasedItems.push(response.item_name);
          updateUI();
          showToast(`🎉 Purchased! Check your profile to equip.`);
        } else {
          button.disabled = false;
          button.innerText = originalText;
          showToast(`❌ ${response.message || 'Could not complete purchase.'}`);
        }
      })
      .catch(error => {
        console.error("Fetch error during purchase:", error);
        button.disabled = false;
        button.innerText = originalText;
        showToast(`❌ Network error. Check console.`);
      });
    });
  });
});

function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);
  }
  toast.innerText = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}
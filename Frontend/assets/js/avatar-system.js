document.addEventListener('DOMContentLoaded', () => {
    const avatarImg = document.getElementById('cattoAvatar');
    const modal = document.getElementById('closetModal');
    const openBtn = document.getElementById('openClosetBtn');
    const closeBtn = document.getElementById('closeClosetBtn');
    const skinGrid = document.getElementById('skinGrid');

    if (!avatarImg || !modal || !openBtn || !closeBtn || !skinGrid) {
        // Elements not on this page — nothing to wire up
        return;
    }

    let ownedSkins = [];       // skin item_names the player actually owns
    let currentEquipped = 'default-catto';

    // 1. Fetch real data from the backend on load
    fetch('../Backend/get_profile.php', { 
        credentials: 'include',
        headers: {
            'Cache-Control': 'no-cache',
            'Accept': 'application/json'
        }
    })
    .then(res => {
        if (!res.ok) {
            throw new Error('Server returned ' + res.status);
        }
        return res.json();
    })
    .then(data => {
        console.log('avatar-system.js: Profile data:', data);
        
        if (data.success === false && data.error === 'not_logged_in') {
            console.log('avatar-system.js: User not logged in');
            return;
        }
        
        if (data.success) {
            // Get inventory details
            const details = data.data.inventory_details || [];
            ownedSkins = details
                .filter(item => item.item_type === 'skin')
                .map(item => item.item_name);

            currentEquipped = data.data.equipped_skin || 'default-catto';

            updateAvatarImage(currentEquipped);
            buildCloset();
        } else {
            console.error('avatar-system.js: could not load profile:', data);
        }
    })
    .catch(err => {
        console.error('avatar-system.js: network error loading profile:', err);
        // Use default avatar on error
        updateAvatarImage('default-catto');
    });

    // 2. Modal Controls
    openBtn.addEventListener('click', () => {
        modal.style.display = 'flex';
        if (typeof Sound !== 'undefined') Sound.pop();
    });
    
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
        if (typeof Sound !== 'undefined') Sound.pop();
    });
    
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });

    // 3. Build the Skin Grid — default skin plus everything the player owns
    function buildCloset() {
        skinGrid.innerHTML = '';

        // Always show default skin
        const allAvailableSkins = ['default-catto', ...ownedSkins];

        if (allAvailableSkins.length === 0) {
            // Fallback if no skins are available
            const defaultDiv = document.createElement('div');
            defaultDiv.className = 'skin-option active-skin';
            defaultDiv.innerHTML = `<img src="imgs/Cattoimages/default-catto.png" alt="Default Catto">`;
            skinGrid.appendChild(defaultDiv);
            return;
        }

        allAvailableSkins.forEach(skinName => {
            const skinDiv = document.createElement('div');
            skinDiv.className = `skin-option ${skinName === currentEquipped ? 'active-skin' : ''}`;
            skinDiv.innerHTML = `<img src="imgs/Cattoimages/${skinName}.png" alt="${skinName}" onerror="this.src='imgs/Cattoimages/default-catto.png'">`;

            skinDiv.addEventListener('click', () => equipSkin(skinName));
            skinGrid.appendChild(skinDiv);
        });
    }

    // 4. Handle Equipping & DB Update
    function equipSkin(skinName) {
        const previousEquipped = currentEquipped;

        // Optimistic UI update
        currentEquipped = skinName;
        updateAvatarImage(skinName);
        buildCloset();
        modal.style.display = 'none';

        // Save to database
        fetch('../Backend/update_skin.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ equipped_skin: skinName })
        })
        .then(res => {
            if (!res.ok) {
                throw new Error('Server returned ' + res.status);
            }
            return res.json();
        })
        .then(response => {
            if (!response.success) {
                console.error("Failed to save skin to database:", response.message);
                // Roll back the UI since the save didn't actually happen
                currentEquipped = previousEquipped;
                updateAvatarImage(previousEquipped);
                buildCloset();
                if (typeof Sound !== 'undefined') Sound.locked();
            } else {
                if (typeof Sound !== 'undefined') Sound.win();
            }
        })
        .catch(err => {
            console.error("Network error saving skin:", err);
            currentEquipped = previousEquipped;
            updateAvatarImage(previousEquipped);
            buildCloset();
            if (typeof Sound !== 'undefined') Sound.locked();
        });
    }

    function updateAvatarImage(skinName) {
        if (avatarImg) {
            avatarImg.src = `imgs/Cattoimages/${skinName}.png`;
            avatarImg.onerror = function() {
                this.src = 'imgs/Cattoimages/default-catto.png';
            };
        }
    }
});
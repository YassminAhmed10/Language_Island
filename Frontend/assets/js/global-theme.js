// global-theme.js
// Applies the purple theme based on what the player REALLY owns in the
// database (shop_items / user_inventory), not a fake localStorage flag.
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is logged in first
    if (typeof Auth !== 'undefined' && !Auth.isLoggedIn()) {
        console.log('global-theme.js: User not logged in, skipping theme check');
        return;
    }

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
        console.log('global-theme.js: Profile data:', data);
        
        if (data.success && data.data && data.data.inventory) {
            // Check if user owns the purple theme
            if (data.data.inventory.includes('purple-theme')) {
                document.body.classList.add('theme-royal-purple');
                console.log('global-theme.js: Purple theme applied!');
            } else {
                console.log('global-theme.js: Purple theme not owned');
            }
        } else if (data.success === false && data.error === 'not_logged_in') {
            console.log('global-theme.js: User not logged in');
        }
    })
    .catch(err => {
        console.error("global-theme.js: could not verify theme ownership:", err);
    });
});
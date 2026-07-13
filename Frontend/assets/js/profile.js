document.addEventListener('DOMContentLoaded', () => {
    console.log('📋 Profile page loading...');

    // Get all DOM elements
    const displayMode = document.getElementById('profileDisplayMode');
    const editMode = document.getElementById('profileEditMode');
    const editBtn = document.getElementById('editProfileBtn');
    const saveBtn = document.getElementById('saveProfileBtn');
    const cancelBtn = document.getElementById('cancelProfileBtn');
    const errorBox = document.getElementById('profileMessage');
    const avatarImg = document.getElementById('cattoAvatar');

    const firstNameInput = document.getElementById('editFirstName');
    const lastNameInput = document.getElementById('editLastName');
    const emailInput = document.getElementById('editEmail');
    const genderSelect = document.getElementById('editGender');
    const dobInput = document.getElementById('editDob');

    // Debug: Check if elements exist
    console.log('Edit button found:', !!editBtn);
    console.log('Display mode found:', !!displayMode);
    console.log('Edit mode found:', !!editMode);

    let current = { 
        first_name: '', 
        last_name: '', 
        email: '',
        gender: '',
        dob: '',
        age: null,
        id: '',
        created_at: '',
        gender_display: '',
        dob_display: '',
        member_since: ''
    };

    // ============================================
    // CHECK AUTH AND LOAD PROFILE
    // ============================================
    function checkAuthAndLoad() {
        if (typeof Auth === 'undefined') {
            console.log('⏳ Auth not loaded, waiting...');
            setTimeout(checkAuthAndLoad, 200);
            return;
        }

        if (!Auth.isLoggedIn()) {
            Auth.loadSession();
            if (!Auth.isLoggedIn()) {
                window.location.href = 'signin.html';
                return;
            }
        }

        loadProfile();
    }

    // ============================================
    // LOAD PROFILE FROM SERVER
    // ============================================
    function loadProfile() {
        // Show loading state
        const fields = ['displayFullName', 'displayEmail', 'displayGender', 'displayDob', 'displayAge', 'displayUserId', 'displayMemberSince'];
        fields.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.textContent = 'Loading...';
        });

        console.log('📡 Fetching profile...');

        fetch('../Backend/get_profile.php', {
            credentials: 'include',
            headers: { 
                'Cache-Control': 'no-cache',
                'Accept': 'application/json'
            }
        })
        .then(res => {
            if (!res.ok) throw new Error('Server returned ' + res.status);
            return res.json();
        })
        .then(data => {
            console.log('📡 Profile data:', data);
            
            if (data.success === false) {
                if (data.error === 'not_logged_in') {
                    if (typeof Auth !== 'undefined') Auth.clearSession();
                    window.location.href = 'signin.html';
                    return;
                }
                showError(data.message || 'Could not load profile');
                return;
            }
            
            if (data.success) {
                const profileData = data.data || data;
                
                current.first_name = profileData.first_name || '';
                current.last_name = profileData.last_name || '';
                current.email = profileData.email || '';
                current.gender = profileData.gender || 'prefer-not';
                current.dob = profileData.dob || '';
                current.age = profileData.age || null;
                current.id = profileData.id || '';
                current.created_at = profileData.created_at || '';
                current.gender_display = profileData.gender_display || 'Not specified';
                current.dob_display = profileData.dob_display || 'Not set';
                current.member_since = profileData.member_since || 'Not set';

                renderDisplay();

                document.getElementById('statStreak').textContent = profileData.daily_streak || 0;
                document.getElementById('statShells').textContent = profileData.star_shells || 0;
                document.getElementById('statXP').textContent = profileData.total_xp || 0;
                document.getElementById('statLevel').textContent = profileData.level || 1;

                if (profileData.equipped_skin) {
                    updateAvatar(profileData.equipped_skin);
                }
            }
        })
        .catch(err => {
            console.error("❌ Could not load profile:", err);
            showError('Error loading profile: ' + err.message);
        });
    }

    // ============================================
    // UPDATE AVATAR IMAGE
    // ============================================
    function updateAvatar(skinName) {
        if (!avatarImg) return;
        
        if (!skinName || skinName === 'default-catto' || skinName === 'default') {
            avatarImg.src = 'imgs/Cattoimages/default-catto.png';
        } else {
            avatarImg.src = 'imgs/Cattoimages/' + skinName + '.png';
        }
        
        avatarImg.onerror = function() {
            this.src = 'imgs/Cattoimages/default-catto.png';
        };
    }

    // ============================================
    // RENDER DISPLAY MODE
    // ============================================
    function renderDisplay() {
        const userName = document.getElementById('userName');
        const displayFullName = document.getElementById('displayFullName');
        const displayEmail = document.getElementById('displayEmail');
        const displayGender = document.getElementById('displayGender');
        const displayDob = document.getElementById('displayDob');
        const displayAge = document.getElementById('displayAge');
        const displayUserId = document.getElementById('displayUserId');
        const displayMemberSince = document.getElementById('displayMemberSince');

        if (userName) {
            userName.textContent = current.first_name || 'Explorer';
        }
        if (displayFullName) {
            displayFullName.textContent = `${current.first_name} ${current.last_name}`.trim() || 'Not set';
        }
        if (displayEmail) {
            displayEmail.textContent = current.email || 'Not set';
        }
        if (displayGender) {
            displayGender.textContent = current.gender_display || 'Not specified';
        }
        if (displayDob) {
            displayDob.textContent = current.dob_display || 'Not set';
        }
        if (displayAge) {
            displayAge.textContent = current.age !== null ? current.age + ' years old' : 'Not set';
        }
        if (displayUserId) {
            displayUserId.textContent = '#' + (current.id || 'Not set');
        }
        if (displayMemberSince) {
            displayMemberSince.textContent = current.member_since || 'Not set';
        }
    }

    // ============================================
    // EDIT MODE CONTROLS
    // ============================================
    function enterEditMode() {
        console.log('✏️ Entering edit mode...');
        
        // Populate form fields with current data
        if (firstNameInput) firstNameInput.value = current.first_name || '';
        if (lastNameInput) lastNameInput.value = current.last_name || '';
        if (emailInput) emailInput.value = current.email || '';
        if (genderSelect) genderSelect.value = current.gender || 'prefer-not';
        if (dobInput) dobInput.value = current.dob || '';
        
        clearError();

        // Show edit mode, hide display mode
        if (displayMode) displayMode.style.display = 'none';
        if (editMode) editMode.style.display = 'block';
        
        // Focus on first input
        setTimeout(() => {
            if (firstNameInput) firstNameInput.focus();
        }, 100);
    }

    function exitEditMode() {
        console.log('🔙 Exiting edit mode...');
        if (displayMode) displayMode.style.display = 'block';
        if (editMode) editMode.style.display = 'none';
        clearError();
    }

    // ============================================
    // MESSAGE FUNCTIONS
    // ============================================
    function showError(message) {
        if (!errorBox) return;
        errorBox.textContent = message || 'An error occurred';
        errorBox.className = 'error';
        errorBox.style.display = 'block';
    }

    function showSuccess(message) {
        if (!errorBox) return;
        errorBox.textContent = message || 'Success!';
        errorBox.className = 'success';
        errorBox.style.display = 'block';
        setTimeout(() => {
            if (errorBox.className === 'success') clearError();
        }, 3000);
    }

    function clearError() {
        if (!errorBox) return;
        errorBox.textContent = '';
        errorBox.className = '';
        errorBox.style.display = 'none';
    }

    // ============================================
    // EVENT LISTENERS
    // ============================================
    
    // Edit button
    if (editBtn) {
        console.log('✅ Attaching click listener to Edit button');
        editBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('🖱️ Edit button clicked!');
            if (typeof Sound !== 'undefined') Sound.pop();
            enterEditMode();
        });
    } else {
        console.error('❌ Edit button not found in DOM!');
    }

    // Cancel button
    if (cancelBtn) {
        cancelBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if (typeof Sound !== 'undefined') Sound.pop();
            exitEditMode();
        });
    } else {
        console.warn('⚠️ Cancel button not found');
    }

    // Save button
    if (saveBtn) {
        saveBtn.addEventListener('click', function(e) {
            e.preventDefault();
            saveProfile();
        });
    } else {
        console.warn('⚠️ Save button not found');
    }

    // ============================================
    // SAVE PROFILE
    // ============================================
    function saveProfile() {
        const first_name = firstNameInput ? firstNameInput.value.trim() : '';
        const last_name = lastNameInput ? lastNameInput.value.trim() : '';
        const email = emailInput ? emailInput.value.trim() : '';
        const gender = genderSelect ? genderSelect.value : 'prefer-not';
        const dob = dobInput ? dobInput.value : '';

        clearError();

        if (!first_name || !last_name || !email) {
            showError('Please fill in all required fields.');
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email)) {
            showError('Please enter a valid email address.');
            return;
        }

        if (saveBtn) {
            saveBtn.disabled = true;
            saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        }

        fetch('../Backend/update_profile.php', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ 
                first_name, 
                last_name, 
                email,
                gender,
                dob
            })
        })
        .then(res => {
            if (!res.ok) throw new Error('Server returned ' + res.status);
            return res.json();
        })
        .then(response => {
            if (saveBtn) {
                saveBtn.disabled = false;
                saveBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Save Changes';
            }

            if (response.success) {
                loadProfile();
                exitEditMode();
                showSuccess('✅ Profile updated successfully!');
                if (typeof Sound !== 'undefined') Sound.win();
            } else {
                showError(response.message || 'Could not save changes.');
                if (typeof Sound !== 'undefined') Sound.locked();
            }
        })
        .catch(err => {
            if (saveBtn) {
                saveBtn.disabled = false;
                saveBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Save Changes';
            }
            console.error("Network error saving profile:", err);
            showError('Network error: ' + err.message);
            if (typeof Sound !== 'undefined') Sound.locked();
        });
    }

    // ============================================
    // CLOSET / AVATAR SYSTEM
    // ============================================
    const openClosetBtn = document.getElementById('openClosetBtn');
    const closeClosetBtn = document.getElementById('closeClosetBtn');
    const closetModal = document.getElementById('closetModal');

    if (openClosetBtn && closetModal) {
        openClosetBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('👗 Closet button clicked');
            if (typeof Sound !== 'undefined') Sound.pop();
            closetModal.classList.add('open');
            document.body.style.overflow = 'hidden';
        });
    }

    if (closeClosetBtn && closetModal) {
        closeClosetBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if (typeof Sound !== 'undefined') Sound.pop();
            closetModal.classList.remove('open');
            document.body.style.overflow = '';
        });
    }

    if (closetModal) {
        closetModal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('open');
                document.body.style.overflow = '';
            }
        });
    }

    // ============================================
    // KEYBOARD SHORTCUTS
    // ============================================
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            if (closetModal && closetModal.classList.contains('open')) {
                closetModal.classList.remove('open');
                document.body.style.overflow = '';
            }
            if (editMode && editMode.style.display === 'block') {
                exitEditMode();
            }
        }
    });

    // ============================================
    // START
    // ============================================
    checkAuthAndLoad();

    console.log('📋 Profile page initialized!');
});
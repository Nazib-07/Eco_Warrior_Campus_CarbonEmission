let currentUser = null;
        
        function loadUserData() {
            const storedUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
            if (!storedUser) {
                window.location.href = 'login.html';
                return;
            }
            currentUser = JSON.parse(storedUser);
            updateProfile();
        }
        
        function updateProfile() {
            // Update profile info
            document.getElementById('profileName').textContent = currentUser.name;
            document.getElementById('fullName').value = currentUser.name;
            document.getElementById('email').value = currentUser.email;
            document.getElementById('bio').value = currentUser.bio || '';
            document.getElementById('location').value = currentUser.location || '';
            
            // Member since
            const joinDate = new Date(currentUser.joinDate);
            document.getElementById('memberSince').textContent = joinDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            
            // Stats
            document.getElementById('totalPoints').textContent = currentUser.points;
            document.getElementById('totalActivities').textContent = currentUser.submissions.length;
            
            // Avatar
            updateAvatar();
            
            // Badges
            updateBadges();
            
            // Impact stats
            updateImpactStats();
        }
        
        function updateAvatar() {
            const avatarContainer = document.getElementById('profileAvatar');
            if (currentUser.avatar && currentUser.avatar !== 'https://via.placeholder.com/120') {
                avatarContainer.innerHTML = `<img src="${currentUser.avatar}" alt="Avatar" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">`;
            } else {
                const initial = currentUser.name.charAt(0).toUpperCase();
                avatarContainer.innerHTML = `<div class="avatar-placeholder">${initial}</div>`;
            }
        }
        
        function updateBadges() {
            const badges = getBadges();
            const badgesGrid = document.getElementById('badgesGrid');
            let earnedCount = 0;
            
            badgesGrid.innerHTML = badges.map(badge => {
                if (badge.earned) earnedCount++;
                return `
                    <div class="badge-card ${badge.earned ? 'earned' : 'locked'}">
                        <i class="${badge.icon}"></i>
                        <h4>${badge.name}</h4>
                        <p>${badge.description}</p>
                        ${!badge.earned ? `<div class="badge-progress">${Math.round(badge.progress)}%</div>` : '<div class="badge-progress">✓ Earned</div>'}
                    </div>
                `;
            }).join('');
            
            document.getElementById('totalBadges').textContent = earnedCount;
        }
        
        function getBadges() {
            const points = currentUser.points;
            
            return [
                {
                    name: 'Beginner',
                    description: 'Start your eco journey',
                    icon: 'fas fa-seedling',
                    earned: true,
                    progress: 100
                },
                {
                    name: 'Nature Lover',
                    description: 'Earn 50 points',
                    icon: 'fas fa-leaf',
                    earned: points >= 50,
                    progress: Math.min(100, (points / 50) * 100)
                },
                {
                    name: 'Eco Champion',
                    description: 'Earn 150 points',
                    icon: 'fas fa-trophy',
                    earned: points >= 150,
                    progress: Math.min(100, (points / 150) * 100)
                },
                {
                    name: 'Green Hero',
                    description: 'Earn 300 points',
                    icon: 'fas fa-crown',
                    earned: points >= 300,
                    progress: Math.min(100, (points / 300) * 100)
                },
                {
                    name: 'Eco Legend',
                    description: 'Earn 500 points',
                    icon: 'fas fa-star',
                    earned: points >= 500,
                    progress: Math.min(100, (points / 500) * 100)
                }
            ];
        }
        
        function updateImpactStats() {
            const stats = currentUser.stats || {
                co2Saved: 0,
                waterSaved: 0,
                wasteDiverted: 0,
                treesEquivalent: 0
            };
            
            document.getElementById('co2Impact').textContent = `${stats.co2Saved} kg`;
            document.getElementById('treeImpact').textContent = stats.treesEquivalent;
            document.getElementById('waterImpact').textContent = `${stats.waterSaved} L`;
        }
        
        function saveProfile() {
            const fullName = document.getElementById('fullName').value;
            const email = document.getElementById('email').value;
            const bio = document.getElementById('bio').value;
            const location = document.getElementById('location').value;
            
            currentUser.name = fullName;
            currentUser.email = email;
            currentUser.bio = bio;
            currentUser.location = location;
            
            // Update in localStorage
            const users = JSON.parse(localStorage.getItem('ecoUsers')) || [];
            const userIndex = users.findIndex(u => u.id === currentUser.id);
            if (userIndex !== -1) {
                users[userIndex] = currentUser;
                localStorage.setItem('ecoUsers', JSON.stringify(users));
            }
            
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            updateProfile();
            showNotification('Profile updated successfully!', 'success');
        }
        
        function changePhoto() {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';
            
            input.onchange = (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        currentUser.avatar = event.target.result;
                        saveProfile();
                        updateAvatar();
                        showNotification('Profile photo updated!', 'success');
                    };
                    reader.readAsDataURL(file);
                }
            };
            
            input.click();
        }
        
        function showNotification(message, type) {
            const notification = document.createElement('div');
            notification.textContent = message;
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 12px 20px;
                background: ${type === 'success' ? '#4caf50' : '#f44336'};
                color: white;
                border-radius: 12px;
                z-index: 10000;
                animation: slideIn 0.3s ease;
            `;
            document.body.appendChild(notification);
            setTimeout(() => notification.remove(), 3000);
        }
        
        function logout() {
            localStorage.removeItem('currentUser');
            sessionStorage.removeItem('currentUser');
            window.location.href = 'index.html';
        }
        
        function toggleTheme() {
            document.body.classList.toggle('dark-theme');
            const themeIcon = document.querySelector('.theme-toggle i');
            const isDark = document.body.classList.contains('dark-theme');
            
            if (isDark) {
                themeIcon.classList.remove('fa-moon');
                themeIcon.classList.add('fa-sun');
            } else {
                themeIcon.classList.remove('fa-sun');
                themeIcon.classList.add('fa-moon');
            }
            
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
        }
        
        function loadTheme() {
            const savedTheme = localStorage.getItem('theme');
            if (savedTheme === 'dark') {
                document.body.classList.add('dark-theme');
                const themeIcon = document.querySelector('.theme-toggle i');
                if (themeIcon) themeIcon.classList.replace('fa-moon', 'fa-sun');
            }
        }
        
        document.addEventListener('DOMContentLoaded', () => {
            loadUserData();
            loadTheme();
            
            document.getElementById('profileForm').addEventListener('submit', (e) => {
                e.preventDefault();
                saveProfile();
            });
        });
        
        // Add animation style
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
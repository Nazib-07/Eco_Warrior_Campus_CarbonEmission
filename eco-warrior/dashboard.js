    // Dashboard Functionality
        let currentUser = null;
        let weeklyChart = null;
        let impactChart = null;
        
        // Load user data
        function loadUserData() {
            const storedUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
            if (!storedUser) {
                window.location.href = 'login.html';
                return;
            }
            currentUser = JSON.parse(storedUser);
            updateUI();
        }
        
        // Update all UI elements
        function updateUI() {
            document.getElementById('userName').textContent = currentUser.name;
            document.getElementById('coins').textContent = currentUser.coins;
            document.getElementById('points').textContent = currentUser.points;
            document.getElementById('streak').textContent = currentUser.streak;
            document.getElementById('badge').textContent = currentUser.badge;
            
            // Update today's stats
            updateTodayStats();
            
            // Update avatar
            updateAvatar();
            
            // Update recent activities
            updateRecentActivities();
            
            // Update charts
            updateCharts();
            
            // Update notification badge
            updateNotificationBadge();
        }
        
        // Update today's stats
        function updateTodayStats() {
            const today = new Date().toDateString();
            const todayActivities = currentUser.submissions.filter(s => 
                new Date(s.date).toDateString() === today
            );
            
            const todayPoints = todayActivities.reduce((sum, act) => sum + act.points, 0);
            const todayCoins = todayActivities.reduce((sum, act) => sum + act.coins, 0);
            
            document.getElementById('pointsChange').textContent = `+${todayPoints} today`;
            document.getElementById('coinsChange').textContent = `+${todayCoins} today`;
            
            // Update next badge info
            let nextBadgeText = '';
            if (currentUser.points < 50) {
                nextBadgeText = `Next: ${50 - currentUser.points} pts to Nature Lover`;
            } else if (currentUser.points < 150) {
                nextBadgeText = `Next: ${150 - currentUser.points} pts to Eco Champion`;
            } else if (currentUser.points < 300) {
                nextBadgeText = `Next: ${300 - currentUser.points} pts to Green Hero`;
            } else if (currentUser.points < 500) {
                nextBadgeText = `Next: ${500 - currentUser.points} pts to Eco Legend`;
            } else {
                nextBadgeText = 'Max Level Reached! 🌟';
            }
            document.getElementById('nextBadge').textContent = nextBadgeText;
        }
        
        // Update avatar
        function updateAvatar() {
            const avatarContainer = document.getElementById('userAvatar');
            if (currentUser.avatar && currentUser.avatar !== 'https://via.placeholder.com/120') {
                avatarContainer.innerHTML = `<img src="${currentUser.avatar}" alt="Avatar">`;
            } else {
                const initial = currentUser.name.charAt(0).toUpperCase();
                avatarContainer.innerHTML = `<div class="avatar-placeholder">${initial}</div>`;
            }
        }
        
        // Update recent activities
        function updateRecentActivities() {
            const activityList = document.getElementById('recentActivities');
            const recentActivities = [...currentUser.submissions]
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .slice(0, 5);
            
            if (recentActivities.length === 0) {
                activityList.innerHTML = '<li class="empty-state">No activities yet. Start your eco journey!</li>';
                return;
            }
            
            activityList.innerHTML = recentActivities.map(activity => `
                <li>
                    <div class="activity-info">
                        <div class="activity-title">${activity.title}</div>
                        <div class="activity-date">${new Date(activity.date).toLocaleDateString()}</div>
                    </div>
                    <div class="activity-points">+${activity.points} pts</div>
                </li>
            `).join('');
        }
        
        // Update notification badge
        function updateNotificationBadge() {
            const badge = document.getElementById('notificationBadge');
            const count = currentUser.submissions.filter(s => {
                const activityDate = new Date(s.date);
                const today = new Date();
                return activityDate.toDateString() === today.toDateString();
            }).length;
            
            badge.textContent = count;
            badge.style.display = count > 0 ? 'inline-block' : 'none';
        }
        
        // Update charts
        function updateCharts() {
            updateWeeklyChart();
            updateImpactChart();
        }
        
        // Update weekly chart
        function updateWeeklyChart() {
            const ctx = document.getElementById('weeklyChart').getContext('2d');
            const last7Days = getLast7Days();
            const pointsData = last7Days.map(day => {
                const dayActivities = currentUser.submissions.filter(s => 
                    new Date(s.date).toDateString() === day.date.toDateString()
                );
                return dayActivities.reduce((sum, act) => sum + act.points, 0);
            });
            
            if (weeklyChart) weeklyChart.destroy();
            
            weeklyChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: last7Days.map(d => d.label),
                    datasets: [{
                        label: 'Points Earned',
                        data: pointsData,
                        borderColor: '#2e7d32',
                        backgroundColor: 'rgba(46,125,50,0.1)',
                        tension: 0.4,
                        fill: true,
                        pointBackgroundColor: '#2e7d32',
                        pointBorderColor: '#fff',
                        pointRadius: 6,
                        pointHoverRadius: 8
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            position: 'top',
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'Points'
                            }
                        }
                    }
                }
            });
        }
        
        // Update impact chart
        function updateImpactChart() {
            const ctx = document.getElementById('impactChart').getContext('2d');
            
            const stats = currentUser.stats || {
                co2Saved: 0,
                waterSaved: 0,
                wasteDiverted: 0,
                treesEquivalent: 0
            };
            
            if (impactChart) impactChart.destroy();
            
            impactChart = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: ['CO₂ Saved (kg)', 'Water Saved (L)', 'Waste Diverted (kg)', 'Trees Equivalent'],
                    datasets: [{
                        data: [stats.co2Saved, stats.waterSaved, stats.wasteDiverted, stats.treesEquivalent],
                        backgroundColor: ['#2e7d32', '#4caf50', '#81c784', '#a5d6a7'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            position: 'bottom',
                        }
                    }
                }
            });
        }
        
        // Get last 7 days
        function getLast7Days() {
            const days = [];
            for (let i = 6; i >= 0; i--) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                days.push({
                    date: date,
                    label: date.toLocaleDateString('en-US', { weekday: 'short' })
                });
            }
            return days;
        }
        
        // Logout function
        function logout() {
            localStorage.removeItem('currentUser');
            sessionStorage.removeItem('currentUser');
            window.location.href = 'index.html';
        }
        
        // Theme toggle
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
        
        // Load saved theme
        function loadTheme() {
            const savedTheme = localStorage.getItem('theme');
            if (savedTheme === 'dark') {
                document.body.classList.add('dark-theme');
                const themeIcon = document.querySelector('.theme-toggle i');
                if (themeIcon) themeIcon.classList.replace('fa-moon', 'fa-sun');
            }
        }
        
        // Initialize dashboard
        document.addEventListener('DOMContentLoaded', () => {
            loadUserData();
            loadTheme();
            
            // Auto-refresh every 30 seconds
            setInterval(() => {
                const storedUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
                if (storedUser) {
                    currentUser = JSON.parse(storedUser);
                    updateUI();
                }
            }, 30000);
        });
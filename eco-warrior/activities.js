// Activities Functionality
class Activities {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser'));
        this.activityTypes = {
            recycling: { name: 'Recycling', points: 10, coins: 5, icon: '♻️' },
            composting: { name: 'Composting', points: 15, coins: 7, icon: '🌱' },
            plogging: { name: 'Plogging', points: 20, coins: 10, icon: '🏃' },
            treePlanting: { name: 'Tree Planting', points: 25, coins: 12, icon: '🌳' },
            cleanup: { name: 'Cleanup Drive', points: 30, coins: 15, icon: '🗑️' },
            energySaving: { name: 'Energy Saving', points: 5, coins: 2, icon: '💡' },
            waterSaving: { name: 'Water Saving', points: 5, coins: 2, icon: '💧' },
            publicTransport: { name: 'Public Transport', points: 10, coins: 5, icon: '🚌' }
        };
        this.init();
    }
    
    init() {
        if (!this.currentUser) {
            window.location.href = 'login.html';
            return;
        }
        
        this.setupForm();
        this.loadActivityHistory();
        this.setupFilters();
        this.setDefaultDate();
    }
    
    setupForm() {
        const form = document.getElementById('activityForm');
        form.addEventListener('submit', (e) => this.handleActivitySubmit(e));
    }
    
    handleActivitySubmit(e) {
        e.preventDefault();
        
        const activityType = document.getElementById('activityType').value;
        const description = document.getElementById('activityDesc').value;
        const date = document.getElementById('activityDate').value;
        const imageFile = document.getElementById('activityImage').files[0];
        
        if (!activityType || !description || !date) {
            this.showNotification('Please fill in all required fields', 'error');
            return;
        }
        
        const activity = this.activityTypes[activityType];
        
        // Create activity object
        const newActivity = {
            id: Date.now(),
            type: activityType,
            title: `${activity.icon} ${activity.name}: ${description}`,
            description: description,
            points: activity.points,
            coins: activity.coins,
            date: date,
            image: imageFile ? URL.createObjectURL(imageFile) : null
        };
        
        // Update user stats
        this.currentUser.submissions.push(newActivity);
        this.currentUser.points += activity.points;
        this.currentUser.coins += activity.coins;
        this.currentUser.streak = this.calculateStreak();
        
        // Update badge
        this.updateBadge();
        
        // Update environmental impact
        this.updateEnvironmentalImpact(activityType);
        
        // Save to localStorage
        this.saveUser();
        
        // Show success message
        this.showNotification(`+${activity.points} points earned! Keep up the great work! 🌱`, 'success');
        
        // Reset form
        e.target.reset();
        this.setDefaultDate();
        
        // Reload activity history
        this.loadActivityHistory();
    }
    
    calculateStreak() {
        const today = new Date().toDateString();
        const lastActivity = [...this.currentUser.submissions]
            .sort((a, b) => new Date(b.date) - new Date(a.date))[0];
        
        if (!lastActivity) return 1;
        
        const lastDate = new Date(lastActivity.date).toDateString();
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastDate === today) {
            return this.currentUser.streak;
        } else if (lastDate === yesterday.toDateString()) {
            return this.currentUser.streak + 1;
        } else {
            return 1;
        }
    }
    
    updateBadge() {
        if (this.currentUser.points > 500) {
            this.currentUser.badge = '🌍 Eco Legend';
        } else if (this.currentUser.points > 300) {
            this.currentUser.badge = '🌟 Green Hero';
        } else if (this.currentUser.points > 150) {
            this.currentUser.badge = '🌱 Eco Champion';
        } else if (this.currentUser.points > 50) {
            this.currentUser.badge = '🌿 Nature Lover';
        } else {
            this.currentUser.badge = '🌱 Beginner';
        }
    }
    
    updateEnvironmentalImpact(activityType) {
        if (!this.currentUser.stats) {
            this.currentUser.stats = {
                co2Saved: 0,
                waterSaved: 0,
                wasteDiverted: 0,
                treesEquivalent: 0
            };
        }
        
        // Update impact based on activity type
        switch(activityType) {
            case 'treePlanting':
                this.currentUser.stats.co2Saved += 10;
                this.currentUser.stats.treesEquivalent += 1;
                break;
            case 'recycling':
                this.currentUser.stats.wasteDiverted += 5;
                this.currentUser.stats.co2Saved += 2;
                break;
            case 'waterSaving':
                this.currentUser.stats.waterSaved += 50;
                break;
            case 'energySaving':
                this.currentUser.stats.co2Saved += 3;
                break;
            case 'publicTransport':
                this.currentUser.stats.co2Saved += 5;
                break;
        }
    }
    
    loadActivityHistory() {
        const historyList = document.getElementById('activityHistory');
        const activities = [...this.currentUser.submissions].sort((a, b) => new Date(b.date) - new Date(a.date));
        
        if (activities.length === 0) {
            historyList.innerHTML = '<li class="empty-state">No activities logged yet. Start your eco journey!</li>';
            return;
        }
        
        historyList.innerHTML = activities.map(activity => `
            <li data-type="${activity.type}">
                <div class="activity-info">
                    <div class="activity-title">${activity.title}</div>
                    <div class="activity-date">${new Date(activity.date).toLocaleDateString()}</div>
                    ${activity.image ? '<div class="activity-image"><img src="' + activity.image + '" alt="Evidence" style="max-width: 100px; margin-top: 10px;"></div>' : ''}
                </div>
                <div class="activity-points">+${activity.points} pts</div>
            </li>
        `).join('');
    }
    
    setupFilters() {
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const filter = btn.dataset.filter;
                this.filterActivities(filter);
            });
        });
    }
    
    filterActivities(filter) {
        const activities = document.querySelectorAll('#activityHistory li');
        
        activities.forEach(activity => {
            if (filter === 'all' || activity.dataset.type === filter) {
                activity.style.display = '';
            } else {
                activity.style.display = 'none';
            }
        });
    }
    
    setDefaultDate() {
        const dateInput = document.getElementById('activityDate');
        if (dateInput) {
            dateInput.value = new Date().toISOString().split('T')[0];
        }
    }
    
    saveUser() {
        const users = JSON.parse(localStorage.getItem('ecoUsers'));
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);
        users[userIndex] = this.currentUser;
        localStorage.setItem('ecoUsers', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
    }
    
    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: ${type === 'success' ? '#4caf50' : '#f44336'};
            color: white;
            border-radius: 8px;
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize activities when page loads
document.addEventListener('DOMContentLoaded', () => {
    const activities = new Activities();
});
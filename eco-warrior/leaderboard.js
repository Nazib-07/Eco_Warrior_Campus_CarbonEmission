// Leaderboard Functionality
class Leaderboard {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('ecoUsers')) || [];
        this.currentUser = JSON.parse(localStorage.getItem('currentUser'));
        this.currentPeriod = 'weekly';
        this.init();
    }
    
    init() {
        if (!this.currentUser) {
            window.location.href = 'login.html';
            return;
        }
        
        this.loadLeaderboard();
        this.setupTabs();
        this.updateYourRank();
    }
    
    loadLeaderboard() {
        // Sort users by points
        const sortedUsers = [...this.users].sort((a, b) => b.points - a.points);
        
        // Update podium
        this.updatePodium(sortedUsers);
        
        // Update leaderboard list
        this.updateLeaderboardList(sortedUsers);
    }
    
    updatePodium(users) {
        if (users.length >= 1) {
            document.getElementById('firstName').textContent = users[0].name;
            document.getElementById('firstPoints').textContent = `${users[0].points} pts`;
        }
        
        if (users.length >= 2) {
            document.getElementById('secondName').textContent = users[1].name;
            document.getElementById('secondPoints').textContent = `${users[1].points} pts`;
        }
        
        if (users.length >= 3) {
            document.getElementById('thirdName').textContent = users[2].name;
            document.getElementById('thirdPoints').textContent = `${users[2].points} pts`;
        }
    }
    
    updateLeaderboardList(users) {
        const list = document.getElementById('leaderboardList');
        
        list.innerHTML = users.map((user, index) => {
            const rank = index + 1;
            const rankClass = this.getRankClass(rank);
            const trend = this.calculateTrend(user);
            
            return `
                <li class="leaderboard-item">
                    <div class="rank ${rankClass}">${rank}</div>
                    <div class="user">
                        <img src="${user.avatar || 'https://via.placeholder.com/40'}" alt="${user.name}" class="user-avatar-small">
                        <span class="user-name">${user.name}</span>
                    </div>
                    <div class="points">${user.points} pts</div>
                    <div class="badges">${user.badge}</div>
                    <div class="trend ${trend.class}">${trend.icon}</div>
                </li>
            `;
        }).join('');
    }
    
    getRankClass(rank) {
        if (rank === 1) return 'gold';
        if (rank === 2) return 'silver';
        if (rank === 3) return 'bronze';
        return '';
    }
    
    calculateTrend(user) {
        // Mock trend calculation (in real app, you'd compare with previous period)
        const trends = ['up', 'down', 'same'];
        const randomTrend = trends[Math.floor(Math.random() * trends.length)];
        
        switch(randomTrend) {
            case 'up':
                return { class: 'positive', icon: '↑ +5%' };
            case 'down':
                return { class: 'negative', icon: '↓ -3%' };
            default:
                return { class: 'neutral', icon: '→ 0%' };
        }
    }
    
    updateYourRank() {
        const sortedUsers = [...this.users].sort((a, b) => b.points - a.points);
        const userRank = sortedUsers.findIndex(u => u.id === this.currentUser.id) + 1;
        
        document.getElementById('userRank').textContent = `#${userRank}`;
        document.getElementById('currentUserName').textContent = this.currentUser.name;
        document.getElementById('currentUserPoints').textContent = `${this.currentUser.points} pts`;
        
        // Calculate points to next rank
        if (userRank > 1) {
            const nextUser = sortedUsers[userRank - 2];
            const pointsNeeded = nextUser.points - this.currentUser.points;
            document.getElementById('pointsToNext').textContent = pointsNeeded;
            
            // Calculate progress percentage
            const totalNeeded = pointsNeeded + this.currentUser.points;
            const progress = (this.currentUser.points / totalNeeded) * 100;
            const progressFill = document.querySelector('.your-rank-card .progress-fill');
            if (progressFill) {
                progressFill.style.width = `${progress}%`;
            }
        } else {
            document.getElementById('pointsToNext').textContent = '0';
            const progressFill = document.querySelector('.your-rank-card .progress-fill');
            if (progressFill) {
                progressFill.style.width = '100%';
            }
        }
    }
    
    setupTabs() {
        const tabs = document.querySelectorAll('.tab-btn');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.currentPeriod = tab.dataset.period;
                this.loadLeaderboard();
            });
        });
    }
}

// Initialize leaderboard when page loads
document.addEventListener('DOMContentLoaded', () => {
    const leaderboard = new Leaderboard();
});
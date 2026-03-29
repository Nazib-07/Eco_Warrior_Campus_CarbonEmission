// Statistics Functionality
class Statistics {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser'));
        this.charts = {};
        this.init();
    }
    
    init() {
        if (!this.currentUser) {
            window.location.href = 'login.html';
            return;
        }
        
        this.updateImpactStats();
        this.initAllCharts();
        this.calculateEnvironmentalMetrics();
    }
    
    updateImpactStats() {
        const stats = this.currentUser.stats || {
            co2Saved: 0,
            waterSaved: 0,
            wasteDiverted: 0,
            treesEquivalent: 0
        };
        
        document.getElementById('co2Saved').textContent = stats.co2Saved.toFixed(1);
        document.getElementById('treesEquivalent').textContent = stats.treesEquivalent;
        document.getElementById('waterSaved').textContent = stats.waterSaved.toFixed(0);
        document.getElementById('wasteDiverted').textContent = stats.wasteDiverted.toFixed(1);
    }
    
    initAllCharts() {
        this.initMonthlyProgress();
        this.initDistributionChart();
        this.initStreakChart();
        this.initPointsChart();
    }
    
    initMonthlyProgress() {
        const ctx = document.getElementById('monthlyProgress').getContext('2d');
        
        // Get monthly data (last 6 months)
        const monthlyData = this.getMonthlyData();
        
        this.charts.monthly = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: monthlyData.labels,
                datasets: [{
                    label: 'Points Earned',
                    data: monthlyData.points,
                    backgroundColor: '#2e7d32',
                    borderRadius: 8
                }, {
                    label: 'Activities Completed',
                    data: monthlyData.activities,
                    backgroundColor: '#4caf50',
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                }
            }
        });
    }
    
    initDistributionChart() {
        const ctx = document.getElementById('distributionChart').getContext('2d');
        
        // Get activity type distribution
        const distribution = this.getActivityDistribution();
        
        this.charts.distribution = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: Object.keys(distribution),
                datasets: [{
                    data: Object.values(distribution),
                    backgroundColor: ['#2e7d32', '#4caf50', '#81c784', '#a5d6a7', '#c8e6c9'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'right',
                    }
                }
            }
        });
    }
    
    initStreakChart() {
        const ctx = document.getElementById('streakChart').getContext('2d');
        
        // Get weekly streak data
        const weeklyStreak = this.getWeeklyStreak();
        
        this.charts.streak = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Daily Activity',
                    data: weeklyStreak,
                    borderColor: '#ff9800',
                    backgroundColor: 'rgba(255,152,0,0.1)',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#ff9800',
                    pointBorderColor: '#fff',
                    pointRadius: 6,
                    pointHoverRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Activities'
                        }
                    }
                }
            }
        });
    }
    
    initPointsChart() {
        const ctx = document.getElementById('pointsChart').getContext('2d');
        
        // Get points by category
        const pointsByCategory = this.getPointsByCategory();
        
        this.charts.points = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: Object.keys(pointsByCategory),
                datasets: [{
                    label: 'Points by Category',
                    data: Object.values(pointsByCategory),
                    backgroundColor: 'rgba(46,125,50,0.2)',
                    borderColor: '#2e7d32',
                    pointBackgroundColor: '#2e7d32',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: '#2e7d32'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                    r: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 50
                        }
                    }
                }
            }
        });
    }
    
    getMonthlyData() {
        const months = [];
        const points = [];
        const activities = [];
        
        for (let i = 5; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const monthName = date.toLocaleString('default', { month: 'short' });
            months.push(monthName);
            
            const monthActivities = this.currentUser.submissions.filter(s => {
                const activityDate = new Date(s.date);
                return activityDate.getMonth() === date.getMonth() &&
                       activityDate.getFullYear() === date.getFullYear();
            });
            
            points.push(monthActivities.reduce((sum, act) => sum + act.points, 0));
            activities.push(monthActivities.length);
        }
        
        return { labels: months, points, activities };
    }
    
    getActivityDistribution() {
        const distribution = {};
        
        this.currentUser.submissions.forEach(activity => {
            const type = this.getActivityTypeName(activity.type);
            distribution[type] = (distribution[type] || 0) + 1;
        });
        
        return distribution;
    }
    
    getWeeklyStreak() {
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        const streak = new Array(7).fill(0);
        
        this.currentUser.submissions.forEach(activity => {
            const date = new Date(activity.date);
            const dayIndex = date.getDay();
            // Adjust to make Monday first day (0 = Monday)
            const adjustedIndex = dayIndex === 0 ? 6 : dayIndex - 1;
            streak[adjustedIndex]++;
        });
        
        return streak;
    }
    
    getPointsByCategory() {
        const pointsByCategory = {};
        
        this.currentUser.submissions.forEach(activity => {
            const type = this.getActivityTypeName(activity.type);
            pointsByCategory[type] = (pointsByCategory[type] || 0) + activity.points;
        });
        
        return pointsByCategory;
    }
    
    getActivityTypeName(type) {
        const types = {
            recycling: 'Recycling',
            composting: 'Composting',
            plogging: 'Plogging',
            treePlanting: 'Tree Planting',
            cleanup: 'Cleanup',
            energySaving: 'Energy Saving',
            waterSaving: 'Water Saving',
            publicTransport: 'Public Transport'
        };
        return types[type] || type;
    }
    
    calculateEnvironmentalMetrics() {
        // Update metric progress bars
        const metrics = [
            { selector: '.metric-item:first-child .progress-fill', value: 34 },
            { selector: '.metric-item:nth-child(2) .progress-fill', value: 48 },
            { selector: '.metric-item:nth-child(3) .progress-fill', value: 79 },
            { selector: '.metric-item:nth-child(4) .progress-fill', value: 16 }
        ];
        
        metrics.forEach(metric => {
            const element = document.querySelector(metric.selector);
            if (element) {
                element.style.width = `${metric.value}%`;
            }
        });
    }
}

// Initialize statistics when page loads
document.addEventListener('DOMContentLoaded', () => {
    const statistics = new Statistics();
});
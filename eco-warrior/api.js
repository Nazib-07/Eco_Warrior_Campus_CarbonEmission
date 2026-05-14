// // API Service for Eco Warrior
// const API_URL = 'http://localhost:5000/api';

// class EcoWarriorAPI {
//     constructor() {
//         this.token = localStorage.getItem('token') || sessionStorage.getItem('token');
//     }

//     setToken(token, remember = false) {
//         this.token = token;
//         if (remember) {
//             localStorage.setItem('token', token);
//         } else {
//             sessionStorage.setItem('token', token);
//         }
//     }

//     clearToken() {
//         this.token = null;
//         localStorage.removeItem('token');
//         sessionStorage.removeItem('token');
//     }

//     async request(endpoint, options = {}) {
//         const url = `${API_URL}${endpoint}`;
//         const headers = {
//             'Content-Type': 'application/json',
//             ...options.headers
//         };

//         if (this.token) {
//             headers['Authorization'] = `Bearer ${this.token}`;
//         }

//         const config = {
//             ...options,
//             headers
//         };

//         try {
//             const response = await fetch(url, config);
//             const data = await response.json();

//             if (!response.ok) {
//                 throw new Error(data.message || 'Something went wrong');
//             }

//             return data;
//         } catch (error) {
//             console.error('API Error:', error);
//             throw error;
//         }
//     }

//     // Auth endpoints
//     async register(userData) {
//         return this.request('/auth/register', {
//             method: 'POST',
//             body: JSON.stringify(userData)
//         });
//     }

//     async login(credentials, remember = false) {
//         const data = await this.request('/auth/login', {
//             method: 'POST',
//             body: JSON.stringify(credentials)
//         });
        
//         if (data.token) {
//             this.setToken(data.token, remember);
//         }
        
//         return data;
//     }

//     async getCurrentUser() {
//         return this.request('/auth/me');
//     }

//     // Activity endpoints
//     async createActivity(activityData) {
//         return this.request('/activities', {
//             method: 'POST',
//             body: JSON.stringify(activityData)
//         });
//     }

//     async getUserActivities(params = {}) {
//         const queryString = new URLSearchParams(params).toString();
//         return this.request(`/activities${queryString ? `?${queryString}` : ''}`);
//     }

//     async getActivityStats() {
//         return this.request('/activities/stats');
//     }

//     // User endpoints
//     async updateProfile(profileData) {
//         return this.request('/users/profile', {
//             method: 'PUT',
//             body: JSON.stringify(profileData)
//         });
//     }

//     // Leaderboard endpoints
//     async getLeaderboard(period = 'allTime', limit = 50) {
//         return this.request(`/leaderboard?period=${period}&limit=${limit}`);
//     }

//     async getUserRank() {
//         return this.request('/leaderboard/rank');
//     }

//     async logout() {
//         this.clearToken();
//         window.location.href = 'login.html';
//     }
// }

// // Create global API instance
// const api = new EcoWarriorAPI();

// // Helper function to show notifications
// function showNotification(message, type = 'success') {
//     const notification = document.createElement('div');
//     notification.className = `notification notification-${type}`;
//     notification.textContent = message;
//     notification.style.cssText = `
//         position: fixed;
//         top: 20px;
//         right: 20px;
//         padding: 15px 20px;
//         background: ${type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : '#2196f3'};
//         color: white;
//         border-radius: 12px;
//         z-index: 10000;
//         animation: slideIn 0.3s ease;
//         box-shadow: 0 5px 20px rgba(0,0,0,0.2);
//     `;
    
//     document.body.appendChild(notification);
    
//     setTimeout(() => {
//         notification.style.animation = 'slideOut 0.3s ease';
//         setTimeout(() => notification.remove(), 300);
//     }, 3000);
// }


// API Service for Eco Warrior - Backend Connected
const API_URL = 'http://localhost:5000/api';

class EcoWarriorAPI {
    constructor() {
        this.token = localStorage.getItem('token') || sessionStorage.getItem('token');
    }

    setToken(token, remember = false) {
        this.token = token;
        if (remember) {
            localStorage.setItem('token', token);
        } else {
            sessionStorage.setItem('token', token);
        }
    }

    clearToken() {
        this.token = null;
        localStorage.removeItem('token');
        sessionStorage.removeItem('token');
    }

    async request(endpoint, options = {}) {
        const url = `${API_URL}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        const config = {
            ...options,
            headers
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Something went wrong');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Auth endpoints
    async register(userData) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }

    async login(credentials, remember = false) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
        
        if (data.token) {
            this.setToken(data.token, remember);
        }
        
        return data;
    }

    async getCurrentUser() {
        return this.request('/auth/me');
    }

    async logout() {
        this.clearToken();
        window.location.href = 'index.html';
    }

    // Activity endpoints
    async createActivity(activityData) {
        return this.request('/activities', {
            method: 'POST',
            body: JSON.stringify(activityData)
        });
    }

    async getUserActivities(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/activities${queryString ? `?${queryString}` : ''}`);
    }

    async getActivityStats() {
        return this.request('/activities/stats');
    }

    // User endpoints
    async updateProfile(profileData) {
        return this.request('/users/profile', {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
    }

    // Leaderboard endpoints
    async getLeaderboard(period = 'allTime', limit = 50) {
        return this.request(`/leaderboard?period=${period}&limit=${limit}`);
    }

    async getUserRank() {
        return this.request('/leaderboard/rank');
    }
}

// Create global API instance
const api = new EcoWarriorAPI();
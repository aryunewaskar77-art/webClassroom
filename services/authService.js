// Authentication Service
class AuthService {
    constructor() {
        this.currentUser = null;
        this.apiUrl = 'http://localhost:5001/api';
        this.init();
    }

    async init() {
        // Load current session from localStorage (token based)
        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');
        if (token && user) {
            this.currentUser = JSON.parse(user);
        }
    }

    // User Registration
    async register(email, password, role, schoolId, name) {
        // Map roles if necessary (Frontend uses capitalized, Backend uses lowercase)
        const backendRole = role.toLowerCase() === 'principal' ? 'admin' : role.toLowerCase();

        const response = await fetch(`${this.apiUrl}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password, role: backendRole, name, schoolId })
        });

        const data = await response.json();
        if (!data.success) {
            throw new Error(data.message || 'Registration failed');
        }

        return data.user;
    }

    // User Login
    async login(email, password, schoolId) {
        const response = await fetch(`${this.apiUrl}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();
        if (!data.success) {
            throw new Error(data.message || 'Invalid credentials');
        }

        this.currentUser = data.user;
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(this.currentUser));
        localStorage.setItem('currentSession', JSON.stringify(this.currentUser)); // Keep compatibility

        return this.currentUser;
    }

    // Admin create user profile
    async adminCreateUser(userData) {
        const token = localStorage.getItem('token');
        const response = await fetch(`${this.apiUrl}/auth/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();
        if (!data.success) {
            throw new Error(data.message || 'Failed to create user');
        }
        return data.data;
    }

    // Admin delete user profile
    async adminDeleteUser(userId) {
        const token = localStorage.getItem('token');
        const response = await fetch(`${this.apiUrl}/auth/users/${userId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();
        if (!data.success) {
            throw new Error(data.message || 'Failed to delete user');
        }
        return true;
    }

    // Admin get all users
    async getAllUsers() {
        const token = localStorage.getItem('token');
        const response = await fetch(`${this.apiUrl}/auth/users`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();
        if (!data.success) {
            throw new Error(data.message || 'Failed to fetch users');
        }
        return data.data;
    }

    // Get Current User
    getCurrentUser() {
        return this.currentUser;
    }

    // Check if user is authenticated
    isAuthenticated() {
        return !!localStorage.getItem('token');
    }

    // Get user role
    getUserRole() {
        if (!this.currentUser) return null;
        const role = this.currentUser.role.toLowerCase();
        if (role === 'admin') return 'Admin';
        return role.charAt(0).toUpperCase() + role.slice(1);
    }

    // Check if user has permission
    hasPermission(requiredRole) {
        if (!this.currentUser) return false;

        const roleHierarchy = {
            'student': 1,
            'teacher': 2,
            'admin': 3
        };

        const currentRole = this.currentUser.role.toLowerCase();
        const reqRole = requiredRole.toLowerCase() === 'principal' ? 'admin' : requiredRole.toLowerCase();

        return roleHierarchy[currentRole] >= roleHierarchy[reqRole];
    }

    // School Management
    getSchools() {
        const schools = localStorage.getItem('schools');
        return schools ? JSON.parse(schools) : [
            { id: 'abc-school', name: 'Green Valley High', code: 'GVH' },
            { id: 'xyz-academy', name: 'Tech Academy', code: 'TCA' }
        ];
    }

    getSchoolById(id) {
        return this.getSchools().find(s => s.id === id);
    }

    addSchool(name, code) {
        const schools = this.getSchools();
        const newSchool = {
            id: 'school-' + Date.now(),
            name,
            code: code || name.substring(0, 3).toUpperCase()
        };
        schools.push(newSchool);
        localStorage.setItem('schools', JSON.stringify(schools));
        return newSchool;
    }

    // Logout
    logout() {
        this.currentUser = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('currentSession');
    }
}

// Export singleton instance
const authService = new AuthService();


// Authentication Service
class AuthService {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        // Initialize default school and users
        const defaultSchool = {
            id: 'abc-school',
            name: 'abc school',
            code: 'ABC'
        };

        // Initialize storage
        if (!localStorage.getItem('schools')) {
            localStorage.setItem('schools', JSON.stringify([defaultSchool]));
        }

        if (!localStorage.getItem('users')) {
            const defaultUsers = [
                {
                    id: '1',
                    email: 'principle@abc.com',
                    password: 'abc321',
                    role: 'Principal',
                    schoolId: 'abc-school',
                    name: 'Principal User'
                },
                {
                    id: '2',
                    email: 'teacher@abc.com',
                    password: 'abc321',
                    role: 'Teacher',
                    schoolId: 'abc-school',
                    name: 'Teacher User'
                },
                {
                    id: '3',
                    email: 'student@abc.com',
                    password: 'abc321',
                    role: 'Student',
                    schoolId: 'abc-school',
                    name: 'Student User'
                }
            ];
            localStorage.setItem('users', JSON.stringify(defaultUsers));
        }

        // Load current session
        const session = localStorage.getItem('currentSession');
        if (session) {
            this.currentUser = JSON.parse(session);
        }
    }

    // School Management
    getSchools() {
        return JSON.parse(localStorage.getItem('schools') || '[]');
    }

    addSchool(name, code) {
        const schools = this.getSchools();
        const newSchool = {
            id: code.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now(),
            name: name,
            code: code.toUpperCase()
        };
        schools.push(newSchool);
        localStorage.setItem('schools', JSON.stringify(schools));
        return newSchool;
    }

    getSchoolById(schoolId) {
        const schools = this.getSchools();
        return schools.find(s => s.id === schoolId);
    }

    // User Registration
    register(email, password, role, schoolId, name) {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        // Check if user already exists
        if (users.find(u => u.email === email && u.schoolId === schoolId)) {
            throw new Error('User already exists with this email in this school');
        }

        const newUser = {
            id: Date.now().toString(),
            email: email,
            password: password, // In production, hash this
            role: role,
            schoolId: schoolId,
            name: name
        };

        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        return newUser;
    }

    // User Login
    login(email, password, schoolId) {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => 
            u.email === email && 
            u.password === password && 
            u.schoolId === schoolId
        );

        if (!user) {
            throw new Error('Invalid credentials or school');
        }

        this.currentUser = { ...user };
        delete this.currentUser.password; // Don't store password in session
        localStorage.setItem('currentSession', JSON.stringify(this.currentUser));
        return this.currentUser;
    }

    // Get Current User
    getCurrentUser() {
        return this.currentUser;
    }

    // Check if user is authenticated
    isAuthenticated() {
        return this.currentUser !== null;
    }

    // Get user role
    getUserRole() {
        return this.currentUser ? this.currentUser.role : null;
    }

    // Check if user has permission
    hasPermission(requiredRole) {
        if (!this.currentUser) return false;
        
        const roleHierarchy = {
            'Student': 1,
            'Teacher': 2,
            'Principal': 3
        };

        return roleHierarchy[this.currentUser.role] >= roleHierarchy[requiredRole];
    }

    // Logout
    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentSession');
    }
}

// Export singleton instance
const authService = new AuthService();


// Authentication Page (Login/Register)
function renderAuth() {
    const app = document.getElementById('app');
    const schoolId = localStorage.getItem('selectedSchoolId');

    if (!schoolId) {
        router.navigate('/');
        return;
    }

    const school = authService.getSchoolById(schoolId);
    if (!school) {
        router.navigate('/');
        return;
    }

    app.innerHTML = `
        <div class="container">
            <div class="auth-card">
                <div class="auth-header">
                    <button class="back-btn" onclick="router.navigate('/')">← Back</button>
                    <h1>Welcome to ${school.name}</h1>
                    <p>Code: ${school.code}</p>
                </div>

                <div class="role-selection">

                    <div class="role-grid">
                        <div class="role-card" onclick="selectRoleAndShowLogin('Student')">
                            <div class="role-icon">👨‍🎓</div>
                            <h3>Student</h3>
                            <p>Access classes and submit assignments</p>
                        </div>
                        <div class="role-card" onclick="selectRoleAndShowLogin('Teacher')">
                            <div class="role-icon">👨‍🏫</div>
                            <h3>Teacher</h3>
                            <p>Create classes and manage assignments</p>
                        </div>
                        <div class="role-card" onclick="selectRoleAndShowLogin('Admin')">
                            <div class="role-icon">⚙️</div>
                            <h3>Admin</h3>
                            <p>System administration and management</p>
                        </div>
                    </div>

                    <div id="loginForm" class="auth-form" style="display: none; margin-top: 30px;">
                        <h3 id="selectedRoleTitle" style="text-align: center; margin-bottom: 20px;"></h3>
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" id="loginEmail" placeholder="your.email@example.com" required>
                        </div>
                        <div class="form-group">
                            <label>Password</label>
                            <input type="password" id="loginPassword" placeholder="Enter your password" required>
                        </div>
                        <button class="btn-primary" onclick="handleLogin()" style="width: 100%;">Login</button>
                        <p style="text-align: center; margin-top: 15px; color: var(--text-secondary); font-size: 14px;">
                            Don't have an account? 
                            <a href="#" onclick="showRegisterForm(); return false;" style="color: var(--primary-color);">Register here</a>
                        </p>
                    </div>

                    <div id="registerForm" class="auth-form" style="display: none; margin-top: 30px;">
                        <h3 id="registerRoleTitle" style="text-align: center; margin-bottom: 20px;"></h3>
                        <input type="hidden" id="registerRole" value="">
                        <div class="form-group">
                            <label>Full Name</label>
                            <input type="text" id="registerName" placeholder="Your full name" required>
                        </div>
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" id="registerEmail" placeholder="your.email@example.com" required>
                        </div>
                        <div class="form-group">
                            <label>Password</label>
                            <input type="password" id="registerPassword" placeholder="Create a password" required>
                        </div>
                        <button class="btn-primary" onclick="handleRegister()" style="width: 100%;">Register</button>
                        <p style="text-align: center; margin-top: 15px; color: var(--text-secondary); font-size: 14px;">
                            Already have an account? 
                            <a href="#" onclick="showLoginForm(); return false;" style="color: var(--primary-color);">Login here</a>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

let selectedRole = null;

function selectRoleAndShowLogin(role) {
    selectedRole = role;
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const roleTitle = document.getElementById('selectedRoleTitle');
    const roleGrid = document.querySelector('.role-grid');

    roleTitle.textContent = `Login as ${role}`;
    roleGrid.style.display = 'none';
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';

    // Scroll to form
    loginForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showRegisterForm() {
    if (!selectedRole) {
        helpers.showNotification('Please select a role first', 'error');
        return;
    }

    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const registerTitle = document.getElementById('registerRoleTitle');

    registerTitle.textContent = `Register as ${selectedRole}`;
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';

    // Set the role in the hidden field
    document.getElementById('registerRole').value = selectedRole;

    registerForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showLoginForm() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    loginForm.style.display = 'block';
    registerForm.style.display = 'none';

    loginForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

async function handleLogin() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const schoolId = localStorage.getItem('selectedSchoolId');

    if (!email || !password) {
        helpers.showNotification('Please fill in all fields', 'error');
        return;
    }

    try {
        const user = await authService.login(email, password, schoolId);
        helpers.showNotification(`Welcome back, ${user.name}!`, 'success');
        redirectToDashboard(authService.getUserRole());
    } catch (error) {
        helpers.showNotification(error.message, 'error');
    }
}

async function handleRegister() {
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const role = selectedRole || document.getElementById('registerRole').value;
    const schoolId = localStorage.getItem('selectedSchoolId');

    if (!name || !email || !password || !role) {
        helpers.showNotification('Please fill in all fields', 'error');
        return;
    }

    if (!helpers.validateEmail(email)) {
        helpers.showNotification('Please enter a valid email address', 'error');
        return;
    }

    try {
        const user = await authService.register(email, password, role, schoolId, name);
        helpers.showNotification('Registration successful! Please login.', 'success');
        showLoginForm();
        document.getElementById('loginEmail').value = email;
        // Clear register form
        document.getElementById('registerName').value = '';
        document.getElementById('registerPassword').value = '';
    } catch (error) {
        helpers.showNotification(error.message, 'error');
    }
}

function redirectToDashboard(role) {
    switch (role) {
        case 'Principal':
            router.navigate('/principal');
            break;
        case 'Teacher':
            router.navigate('/teacher');
            break;
        case 'Student':
            router.navigate('/student');
            break;
        case 'Admin':
            // Admin uses principal dashboard for now
            router.navigate('/principal');
            break;
    }
}


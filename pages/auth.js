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

                <div class="auth-tabs">
                    <button class="tab-btn active" onclick="switchAuthTab('login')">Login</button>
                    <button class="tab-btn" onclick="switchAuthTab('register')">Register</button>
                </div>

                <div id="loginForm" class="auth-form">
                    <div class="form-group">
                        <label>Email</label>
                        <input type="email" id="loginEmail" placeholder="your.email@example.com" required>
                    </div>
                    <div class="form-group">
                        <label>Password</label>
                        <input type="password" id="loginPassword" placeholder="Enter your password" required>
                    </div>
                    <button class="btn-primary" onclick="handleLogin()">Login</button>
                </div>

                <div id="registerForm" class="auth-form" style="display: none;">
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
                    <div class="form-group">
                        <label>Role</label>
                        <select id="registerRole" required>
                            <option value="">Select Role</option>
                            <option value="Student">Student</option>
                            <option value="Teacher">Teacher</option>
                            <option value="Principal">Principal</option>
                        </select>
                    </div>
                    <button class="btn-primary" onclick="handleRegister()">Register</button>
                </div>
            </div>
        </div>
    `;
}

function switchAuthTab(tab) {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const tabs = document.querySelectorAll('.tab-btn');

    tabs.forEach(t => t.classList.remove('active'));

    if (tab === 'login') {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
        tabs[0].classList.add('active');
    } else {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        tabs[1].classList.add('active');
    }
}

function handleLogin() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const schoolId = localStorage.getItem('selectedSchoolId');

    if (!email || !password) {
        helpers.showNotification('Please fill in all fields', 'error');
        return;
    }

    try {
        const user = authService.login(email, password, schoolId);
        helpers.showNotification(`Welcome back, ${user.name}!`, 'success');
        redirectToDashboard(user.role);
    } catch (error) {
        helpers.showNotification(error.message, 'error');
    }
}

function handleRegister() {
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const role = document.getElementById('registerRole').value;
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
        const user = authService.register(email, password, role, schoolId, name);
        helpers.showNotification('Registration successful! Please login.', 'success');
        switchAuthTab('login');
        document.getElementById('loginEmail').value = email;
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
    }
}


// Header Component - Google Classroom Style
function renderHeader(user) {
    return `
        <header class="app-header">
            <div class="header-content">
                <div class="header-left">
                    <div style="display: flex; align-items: center; justify-content: center; margin-right: 8px; flex-shrink: 0;">
                        <img src="assets/logo.png" alt="Google Classroom" style="width: 24px; height: 24px;">
                    </div>
                    <h2 style="color: #5f6368; font-size: 22px; font-weight: 400; margin: 0;">Classroom</h2>
                </div>
                <div class="header-right">
                    <span class="user-info">${user.name} (${user.role})</span>
                    <button class="btn-logout" onclick="handleLogout()">Logout</button>
                </div>
            </div>
        </header>
    `;
}

function handleLogout() {
    authService.logout();
    localStorage.removeItem('selectedSchoolId');
    helpers.showNotification('Logged out successfully', 'success');
    router.navigate('/');
}


// Header Component
function renderHeader(user) {
    return `
        <header class="app-header">
            <div class="header-content">
                <div class="header-left">
                    <h2>📚 LMS</h2>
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


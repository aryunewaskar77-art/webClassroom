// Main Application Entry Point
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded');
    // Ensure app element exists
    const appElement = document.getElementById('app');
    if (!appElement) {
        console.error('App element not found!');
        return;
    }
    console.log('App element found, initializing...');
    console.log('Router:', typeof router);
    console.log('AuthService:', typeof authService);
    console.log('DataService:', typeof dataService);
    initializeApp();
});

function initializeApp() {
    try {
        // Check if required services are loaded
        if (!router || !authService || !dataService) {
            console.error('Required services not loaded!');
            document.getElementById('app').innerHTML = `
                <div class="container">
                    <div style="text-align: center; padding: 40px;">
                        <h2>Error Loading Application</h2>
                        <p>Please check the browser console for details.</p>
                    </div>
                </div>
            `;
            return;
        }

        // Register routes
        router.register('/', () => {
            try {
                // Check if user is already logged in
                if (authService.isAuthenticated()) {
                    const role = authService.getUserRole();
                    switch(role) {
                        case 'Principal':
                        case 'Admin':
                            router.navigate('/principal');
                            return;
                        case 'Teacher':
                            router.navigate('/teacher');
                            return;
                        case 'Student':
                            router.navigate('/student');
                            return;
                    }
                }
                if (typeof renderSchoolSelection === 'function') {
                    renderSchoolSelection();
                } else {
                    console.error('renderSchoolSelection function not found!');
                }
            } catch (error) {
                console.error('Error in route handler:', error);
            }
        });

        router.register('/auth', () => {
            try {
                if (authService.isAuthenticated()) {
                    const role = authService.getUserRole();
                    switch(role) {
                        case 'Principal':
                        case 'Admin':
                            router.navigate('/principal');
                            return;
                        case 'Teacher':
                            router.navigate('/teacher');
                            return;
                        case 'Student':
                            router.navigate('/student');
                            return;
                    }
                }
                if (typeof renderAuth === 'function') {
                    renderAuth();
                } else {
                    console.error('renderAuth function not found!');
                }
            } catch (error) {
                console.error('Error in auth route:', error);
            }
        });

        router.register('/principal', () => {
            try {
                const userRole = authService.getUserRole();
                if (!authService.isAuthenticated() || (userRole !== 'Principal' && userRole !== 'Admin')) {
                    router.navigate('/');
                    return;
                }
                if (typeof renderPrincipalDashboard === 'function') {
                    renderPrincipalDashboard();
                }
            } catch (error) {
                console.error('Error in principal route:', error);
            }
        });

        router.register('/teacher', () => {
            try {
                if (!authService.isAuthenticated() || authService.getUserRole() !== 'Teacher') {
                    router.navigate('/');
                    return;
                }
                if (typeof renderTeacherDashboard === 'function') {
                    renderTeacherDashboard();
                }
            } catch (error) {
                console.error('Error in teacher route:', error);
            }
        });

        router.register('/student', () => {
            try {
                if (!authService.isAuthenticated() || authService.getUserRole() !== 'Student') {
                    router.navigate('/');
                    return;
                }
                if (typeof renderStudentDashboard === 'function') {
                    renderStudentDashboard();
                }
            } catch (error) {
                console.error('Error in student route:', error);
            }
        });

        // Initialize router
        router.init();
        router.handleRoute();
    } catch (error) {
        console.error('Error initializing app:', error);
        document.getElementById('app').innerHTML = `
            <div class="container">
                <div style="text-align: center; padding: 40px;">
                    <h2>Application Error</h2>
                    <p>${error.message}</p>
                    <p>Please check the browser console for details.</p>
                </div>
            </div>
        `;
    }
}

// Make everything globally accessible
window.router = router;
window.authService = authService;
window.dataService = dataService;
window.helpers = helpers;

// Make page rendering functions globally accessible
window.renderSchoolSelection = renderSchoolSelection;
window.renderAuth = renderAuth;
window.renderPrincipalDashboard = renderPrincipalDashboard;
window.renderTeacherDashboard = renderTeacherDashboard;
window.renderStudentDashboard = renderStudentDashboard;

// Make helper functions globally accessible from schoolSelection
window.selectSchool = selectSchool;
window.showAddSchoolForm = showAddSchoolForm;
window.hideAddSchoolForm = hideAddSchoolForm;
window.addNewSchool = addNewSchool;

// Make auth functions globally accessible
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.redirectToDashboard = redirectToDashboard;
window.selectRoleAndShowLogin = selectRoleAndShowLogin;
window.showRegisterForm = showRegisterForm;
window.showLoginForm = showLoginForm;


// Sidebar Component
function renderSidebar(role) {
    const routes = getRoutesForRole(role);
    
    return `
        <aside class="sidebar">
            <nav class="sidebar-nav">
                ${routes.map(route => `
                    <a href="#" class="nav-item ${isActiveRoute(route.path) ? 'active' : ''}" 
                       onclick="router.navigate('${route.path}'); return false;">
                        <span class="nav-icon">${route.icon}</span>
                        <span class="nav-label">${route.label}</span>
                    </a>
                `).join('')}
            </nav>
        </aside>
    `;
}

function getRoutesForRole(role) {
    const baseRoutes = [];
    
    switch(role) {
        case 'Principal':
            baseRoutes.push({ path: '/principal', label: 'Dashboard', icon: '📊' });
            break;
        case 'Teacher':
            baseRoutes.push({ path: '/teacher', label: 'Dashboard', icon: '📊' });
            break;
        case 'Student':
            baseRoutes.push({ path: '/student', label: 'Dashboard', icon: '📊' });
            break;
    }
    
    return baseRoutes;
}

function isActiveRoute(path) {
    return router.getCurrentRoute() === path;
}


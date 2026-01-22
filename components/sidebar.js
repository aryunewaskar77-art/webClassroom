// Sidebar Component
// Sidebar Component
async function renderSidebar(role) {
    const user = authService.getCurrentUser();
    const classes = await getClassesForSidebar(role, user);

    return `
        <aside class="sidebar">
            <nav class="sidebar-nav">
                <!-- Main Nav -->
                <a href="#" class="nav-item ${((isActiveRoute('/' + role.toLowerCase()) || isActiveRoute('/')) && (role !== 'Student' || (typeof getActiveStudentView === 'function' && getActiveStudentView() === 'home'))) ? 'active' : ''}" 
                   onclick="${role === 'Student' ? 'switchStudentView(\'home\')' : 'router.navigate(\'/' + role.toLowerCase() + '\')'}; return false;">
                    <span class="nav-icon">🏠</span>
                    <span class="nav-label">Home</span>
                </a>
                
                ${role === 'Admin' || role === 'Principal' ? `
                    <div class="nav-separator"></div>
                    <div class="nav-section-header">Manage</div>
                    
                    <a href="#" class="nav-item ${window.activeAdminTab === 'classes' ? 'active' : ''}" onclick="switchAdminTab('classes'); return false;">
                        <span class="nav-icon">🏠</span>
                        <span class="nav-label">Classes</span>
                    </a>
                    <a href="#" class="nav-item ${window.activeAdminTab === 'schedule' ? 'active' : ''}" onclick="switchAdminTab('schedule'); return false;">
                        <span class="nav-icon">📅</span>
                        <span class="nav-label">Schedule</span>
                    </a>
                    <a href="#" class="nav-item ${window.activeAdminTab === 'teachers' ? 'active' : ''}" onclick="switchAdminTab('teachers'); return false;">
                        <span class="nav-icon">👨‍🏫</span>
                        <span class="nav-label">Teachers</span>
                    </a>
                    <a href="#" class="nav-item ${window.activeAdminTab === 'students' ? 'active' : ''}" onclick="switchAdminTab('students'); return false;">
                        <span class="nav-icon">👨‍🎓</span>
                        <span class="nav-label">Students</span>
                    </a>
                    <a href="#" class="nav-item ${window.activeAdminTab === 'overview' ? 'active' : ''}" onclick="switchAdminTab('overview'); return false;">
                        <span class="nav-icon">📊</span>
                        <span class="nav-label">Analytics</span>
                    </a>
                     <a href="#" class="nav-item ${window.activeAdminTab === 'settings' ? 'active' : ''}" onclick="switchAdminTab('settings'); return false;">
                        <span class="nav-icon">⚙️</span>
                        <span class="nav-label">Settings</span>
                    </a>
                ` : ''}

                <a href="#" class="nav-item ${((isActiveRoute('/' + role.toLowerCase() + '/calendar')) || (role === 'Student' && (typeof getActiveStudentView === 'function' && getActiveStudentView() === 'calendar'))) ? 'active' : ''}" 
                   onclick="${role === 'Student' ? 'switchStudentView(\'calendar\')' : 'helpers.showNotification(\'Calendar feature coming soon\', \'info\')'}; return false;">
                    <span class="nav-icon">📅</span>
                    <span class="nav-label">Calendar</span>
                </a>

                <div class="nav-separator"></div>

                <!-- Teaching / Enrolled Section -->
                ${role === 'Teacher' ? `
                    <div class="nav-section-header">Teaching</div>
                    <a href="#" class="nav-item" onclick="helpers.showNotification('To review feature coming soon', 'info'); return false;">
                        <span class="nav-icon">📋</span>
                        <span class="nav-label">To review</span>
                    </a>
                    ${classes.map(c => `
                        <a href="#" class="nav-item class-link" onclick="switchTeacherView('class-details', '${c._id}'); return false;">
                            <span class="nav-icon user-avatar-xs" style="background: ${stringToColor(c.name)}">${c.name.charAt(0)}</span>
                            <div class="nav-label-group">
                                <span class="nav-label">${c.name}</span>
                                <span class="nav-sublabel">${c.subject || ''}</span>
                            </div>
                        </a>
                    `).join('')}
                ` : ''}

                ${role === 'Student' ? `
                    <div class="nav-section-header">Enrolled</div>
                    <a href="#" class="nav-item ${getActiveStudentView() === 'todo' ? 'active' : ''}" 
                       onclick="switchStudentView('todo'); return false;">
                        <span class="nav-icon">📋</span>
                        <span class="nav-label">To-do</span>
                    </a>
                    ${classes.map(c => `
                        <a href="#" class="nav-item class-link" onclick="switchStudentToClass('${c._id}'); return false;">
                            <span class="nav-icon user-avatar-xs" style="background: ${stringToColor(c.name)}">${c.name.charAt(0)}</span>
                            <div class="nav-label-group">
                                <span class="nav-label">${c.name}</span>
                                <span class="nav-sublabel">${c.subject || ''}</span>
                            </div>
                        </a>
                    `).join('')}
                ` : ''}

                <div class="nav-separator"></div>

                <a href="#" class="nav-item" onclick="helpers.showNotification('Archived classes coming soon', 'info'); return false;">
                    <span class="nav-icon">📦</span>
                    <span class="nav-label">Archived classes</span>
                </a>
                
                ${role !== 'Principal' && role !== 'Admin' ? `
                    <a href="#" class="nav-item" onclick="handleSettingsClick('${role}'); return false;">
                        <span class="nav-icon">⚙️</span>
                        <span class="nav-label">Settings</span>
                    </a>
                ` : ''}

            </nav>
        </aside>
    `;
}

async function getClassesForSidebar(role, user) {
    if (role === 'Teacher') {
        const classes = await dataService.getClasses();
        return classes.filter(c => (c.teacher._id || c.teacher) === user.id);
    } else if (role === 'Student') {
        return await dataService.getEnrolledClasses();
    } else if (role === 'Principal' || role === 'Admin') {
        return await dataService.getClasses();
    }
    return [];
}

function isActiveRoute(path) {
    const current = router.getCurrentRoute();
    return current === path || (path === '/' && current === '/index.html');
}

function handleSettingsClick(role) {
    if (role === 'Principal') {
        // Switch to settings tab if on principal dashboard
        if (window.activeAdminTab) {
            switchAdminTab('settings');
        } else {
            router.navigate('/principal');
            // Need a way to switch tab after nav, perhaps via URL param or localstorage
            setTimeout(() => switchAdminTab('settings'), 100);
        }
    } else {
        helpers.showNotification('Settings coming soon', 'info');
    }
}

// Helper to generate consistent colors from strings
function stringToColor(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
    return '#' + '00000'.substring(0, 6 - c.length) + c;
}


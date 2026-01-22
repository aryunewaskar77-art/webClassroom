
async function renderPrincipalDashboard() {
    const app = document.getElementById('app');
    const currentUser = authService.getCurrentUser();

    // Ensure schoolId is correct
    if (!currentUser.schoolId) currentUser.schoolId = 'abc-school';
    const schoolId = currentUser.schoolId;

    app.innerHTML = `
        ${renderHeader(currentUser)}
        <div class="dashboard-container">
            ${await renderSidebar(authService.getUserRole())}
            <main class="dashboard-content">
                <div class="admin-view-content" id="admin-view-content">
                    Loading content...
                </div>
            </main>
        </div>
        ${renderAdminModals()}
    `;

    // Render content separately to handle async
    const mainContent = document.getElementById('admin-view-content');
    mainContent.innerHTML = await renderActiveTabContent(currentUser, schoolId);

    // Setup event listeners for tabs
    setupTabListeners();
}


function switchAdminTab(tabId) {
    window.activeAdminTab = tabId;
    renderPrincipalDashboard();
}

async function renderActiveTabContent(user, schoolId) {
    switch (window.activeAdminTab) {
        case 'classes': return await renderClassManagement(schoolId);
        case 'overview': return renderAdminOverview(schoolId);
        case 'teachers': return await renderUserManagement('Teacher', schoolId);
        case 'students': return await renderUserManagement('Student', schoolId);
        case 'schedule': return await renderWeeklySchedule(schoolId);
        case 'settings': return renderSchoolSettings(schoolId);
        default: return await renderClassManagement(schoolId);
    }
}

// --- Tab Views ---

async function renderClassManagement(schoolId) {
    const classes = await dataService.getClasses(schoolId);
    const users = await authService.getAllUsers();
    const teachers = users.filter(u => u.role === 'teacher');

    return `
        <div class="section-header-actions">
            <h1>Class Management</h1>
            <button class="btn-primary" onclick="showCreateClassModal()">
                + Create Class
            </button>
        </div>

        <div class="classes-grid">
            ${classes.map(cls => `
                <div class="class-card">
                    <div class="class-header" style="background-color: ${stringToColor(cls.name)};">
                        <div class="class-header-content">
                            <h3>${cls.name}</h3>
                            <div class="class-subject">${cls.subject || ''}</div>
                        </div>
                    </div>
                    <div class="class-card-body">
                        <div class="teacher-reassign">
                            <label>Teacher</label>
                            <select onchange="reassignTeacher('${cls._id || cls.id}', this.value)">
                                <option value="">— No Teacher —</option>
                                ${teachers.map(t => `<option value="${t._id || t.id}" ${t._id === cls.teacher || t.id === cls.teacher ? 'selected' : ''}>${t.name}</option>`).join('')}
                            </select>
                        </div>
                        <div class="class-description">${cls.description || ''}</div>
                    </div>
                    <div class="class-card-footer">
                        <span class="badge">Code: ${cls.classCode}</span>
                        <button class="btn-icon delete" onclick="handleDeleteClass('${cls._id || cls.id}')" title="Delete Class">🗑️</button>
                    </div>
                </div>
            `).join('')}
        </div>
        ${classes.length === 0 ? '<div class="empty-state">No classes found.</div>' : ''}
    `;
}

async function renderUserManagement(role, schoolId) {
    const users = await authService.getAllUsers();
    const filteredUsers = users.filter(u => u.role === role.toLowerCase());

    return `
        <div class="section-header-actions">
            <h1>${role} Management</h1>
            <button class="btn-primary" onclick="showAddUserModal('${role}')">
                + Add ${role}
            </button>
        </div>

        <div class="table-container">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${filteredUsers.map(u => `
                        <tr>
                            <td>${u.name}</td>
                            <td>${u.email}</td>
                            <td>
                                <button class="btn-link delete" onclick="handleDeleteUser('${u._id || u.id}')">Remove</button>
                            </td>
                        </tr>
                    `).join('')}
                    ${filteredUsers.length === 0 ? `<tr><td colspan="3" class="text-center">No ${role.toLowerCase()}s found.</td></tr>` : ''}
                </tbody>
            </table>
        </div>
    `;
}

async function handleDeleteUser(userId) {
    if (confirm('Are you sure you want to remove this profile?')) {
        await authService.adminDeleteUser(userId);
        renderPrincipalDashboard();
    }
}

async function reassignTeacher(classId, newTeacherId) {
    await dataService.updateClass(classId, { teacher: newTeacherId });
    helpers.showNotification('Teacher reassigned successfully', 'success');
}

async function handleDeleteClass(classId) {
    if (confirm('Are you sure you want to delete this class? This will also remove matches from the schedule.')) {
        await dataService.deleteClass(classId);
        renderPrincipalDashboard();
    }
}

async function renderWeeklySchedule(schoolId) {
    const classes = await dataService.getClasses(schoolId);
    // Note: We need a classroomId for the schedule now in my backend implementation, 
    // but the vanilla JS frontend seems to have a global school schedule.
    // I'll use a dummy ID or handle it in dataService.
    const schedule = await dataService.getSchedule('global-school-schedule');

    return `
        <div class="schedule-view">
            <div class="section-header">
                <h1>Weekly Schedule</h1>
                <p>Assign classes to time slots</p>
            </div>
            
            <div class="schedule-grid-container">
                <table class="schedule-table">
                    <thead>
                        <tr>
                            <th>Time</th>
                            ${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => `<th>${day}</th>`).join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00'].map(slot => `
                            <tr>
                                <td class="time-slot">${slot}</td>
                                ${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => {
        const key = `${day}|${slot}`;
        const assignedClassId = schedule.grid?.[key];
        return `
                                        <td class="drop-zone" data-slot="${key}">
                                            <select onchange="assignToSchedule('global-school-schedule', '${key}', this.value)">
                                                <option value="">— Empty —</option>
                                                ${classes.map(c => `
                                                    <option value="${c._id || c.id}" ${(c._id === assignedClassId || c.id === assignedClassId) ? 'selected' : ''}>
                                                        ${c.name}
                                                    </option>
                                                `).join('')}
                                            </select>
                                        </td>
                                    `;
    }).join('')}
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

async function assignToSchedule(classroomId, slotKey, assignedClassId) {
    const schedule = await dataService.getSchedule(classroomId);
    if (!schedule.grid) schedule.grid = {};

    if (assignedClassId === "") {
        delete schedule.grid[slotKey];
    } else {
        schedule.grid[slotKey] = assignedClassId;
    }
    await dataService.updateSchedule(classroomId, schedule);
    helpers.showNotification('Schedule updated', 'success');
}

// Modal implementations for Add User and Create Class should be added here or in common components
function showAddUserModal(role) {
    const name = prompt(`Enter ${role} Name:`);
    const email = prompt(`Enter ${role} Email:`);
    const password = prompt(`Enter ${role} Password:`);
    if (name && email && password) {
        authService.adminCreateUser({ name, email, password, role: role.toLowerCase() })
            .then(() => renderPrincipalDashboard())
            .catch(err => alert(err.message));
    }
}

function showCreateClassModal() {
    const name = prompt("Enter Class Name:");
    const subject = prompt("Enter Subject:");
    if (name) {
        dataService.createClass(name, '', 'abc-school', subject, '')
            .then(() => renderPrincipalDashboard())
            .catch(err => alert(err.message));
    }
}

// Function to generate consistent colors
function stringToColor(str) {
    if (!str) return '#1a73e8';
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
    return '#' + '00000'.substring(0, 6 - c.length) + c;
}

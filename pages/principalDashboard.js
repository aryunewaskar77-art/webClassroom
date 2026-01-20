// Principal Dashboard
function renderPrincipalDashboard() {
    if (!authService.isAuthenticated() || authService.getUserRole() !== 'Principal') {
        router.navigate('/');
        return;
    }

    const user = authService.getCurrentUser();
    const school = authService.getSchoolById(user.schoolId);
    const classes = dataService.getClasses(user.schoolId);
    const allUsers = JSON.parse(localStorage.getItem('users') || '[]');
    const schoolUsers = allUsers.filter(u => u.schoolId === user.schoolId);
    
    const teachers = schoolUsers.filter(u => u.role === 'Teacher').length;
    const students = schoolUsers.filter(u => u.role === 'Student').length;

    const app = document.getElementById('app');
    app.innerHTML = `
        ${renderHeader(user)}
        <div class="dashboard-container">
            ${renderSidebar('principal')}
            <div class="dashboard-content">
                <div class="dashboard-header">
                    <h1>Principal Dashboard</h1>
                    <p>Welcome, ${user.name} - ${school.name}</p>
                </div>

                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">🏫</div>
                        <div class="stat-info">
                            <h3>${classes.length}</h3>
                            <p>Total Classes</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">👨‍🏫</div>
                        <div class="stat-info">
                            <h3>${teachers}</h3>
                            <p>Teachers</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">👨‍🎓</div>
                        <div class="stat-info">
                            <h3>${students}</h3>
                            <p>Students</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">📚</div>
                        <div class="stat-info">
                            <h3>${dataService.getAssignments().filter(a => {
                                const classData = dataService.getClassById(a.classId);
                                return classData && classData.schoolId === user.schoolId;
                            }).length}</h3>
                            <p>Assignments</p>
                        </div>
                    </div>
                </div>

                <div class="content-section">
                    <div class="section-header">
                        <h2>All Classes</h2>
                        <button class="btn-primary" onclick="showCreateClassModal()">+ Create Class</button>
                    </div>
                    <div class="classes-grid">
                        ${classes.map(cls => {
                            const teacher = allUsers.find(u => u.id === cls.teacherId);
                            const enrollments = dataService.getStudentsInClass(cls.id);
                            return `
                                <div class="class-card">
                                    <div class="class-header">
                                        <h3>${cls.name}</h3>
                                        <span class="class-subject">${cls.subject}</span>
                                    </div>
                                    <p class="class-description">${cls.description || 'No description'}</p>
                                    <div class="class-footer">
                                        <span>👨‍🏫 ${teacher ? teacher.name : 'Unknown'}</span>
                                        <span>👨‍🎓 ${enrollments.length} students</span>
                                    </div>
                                </div>
                            `;
                        }).join('') || '<p class="empty-state">No classes yet. Create one to get started!</p>'}
                    </div>
                </div>

                <div class="content-section">
                    <div class="section-header">
                        <h2>School Announcements</h2>
                        <button class="btn-primary" onclick="showCreateAnnouncementModal()">+ Create Announcement</button>
                    </div>
                    <div class="announcements-list">
                        ${dataService.getAnnouncements(user.schoolId).slice(0, 5).map(ann => `
                            <div class="announcement-card">
                                <h4>${ann.title}</h4>
                                <p>${ann.content}</p>
                                <span class="announcement-date">${helpers.formatDateTime(ann.createdAt)}</span>
                            </div>
                        `).join('') || '<p class="empty-state">No announcements yet.</p>'}
                    </div>
                </div>
            </div>
        </div>

        ${renderCreateClassModal()}
        ${renderCreateAnnouncementModal()}
    `;
}

function showCreateClassModal() {
    document.getElementById('createClassModal').style.display = 'flex';
}

function hideCreateClassModal() {
    document.getElementById('createClassModal').style.display = 'none';
    document.getElementById('className').value = '';
    document.getElementById('classSubject').value = '';
    document.getElementById('classDescription').value = '';
    document.getElementById('classTeacher').value = '';
}

function createClass() {
    const user = authService.getCurrentUser();
    const className = document.getElementById('className').value.trim();
    const subject = document.getElementById('classSubject').value.trim();
    const description = document.getElementById('classDescription').value.trim();
    const teacherId = document.getElementById('classTeacher').value;

    if (!className || !subject || !teacherId) {
        helpers.showNotification('Please fill in all required fields', 'error');
        return;
    }

    dataService.createClass(className, teacherId, user.schoolId, subject, description);
    helpers.showNotification('Class created successfully!', 'success');
    hideCreateClassModal();
    renderPrincipalDashboard();
}

function renderCreateClassModal() {
    const allUsers = JSON.parse(localStorage.getItem('users') || '[]');
    const user = authService.getCurrentUser();
    const teachers = allUsers.filter(u => u.role === 'Teacher' && u.schoolId === user.schoolId);

    return `
        <div id="createClassModal" class="modal" onclick="event.target.id === 'createClassModal' && hideCreateClassModal()">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Create New Class</h2>
                    <button class="close-btn" onclick="hideCreateClassModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label>Class Name *</label>
                        <input type="text" id="className" placeholder="e.g., Mathematics 101" required>
                    </div>
                    <div class="form-group">
                        <label>Subject *</label>
                        <input type="text" id="classSubject" placeholder="e.g., Mathematics" required>
                    </div>
                    <div class="form-group">
                        <label>Teacher *</label>
                        <select id="classTeacher" required>
                            <option value="">Select Teacher</option>
                            ${teachers.map(t => `<option value="${t.id}">${t.name} (${t.email})</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Description</label>
                        <textarea id="classDescription" placeholder="Class description..."></textarea>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn-secondary" onclick="hideCreateClassModal()">Cancel</button>
                    <button class="btn-primary" onclick="createClass()">Create Class</button>
                </div>
            </div>
        </div>
    `;
}

function showCreateAnnouncementModal() {
    document.getElementById('createAnnouncementModal').style.display = 'flex';
}

function hideCreateAnnouncementModal() {
    document.getElementById('createAnnouncementModal').style.display = 'none';
    document.getElementById('announcementTitle').value = '';
    document.getElementById('announcementContent').value = '';
}

function createAnnouncement() {
    const user = authService.getCurrentUser();
    const title = document.getElementById('announcementTitle').value.trim();
    const content = document.getElementById('announcementContent').value.trim();

    if (!title || !content) {
        helpers.showNotification('Please fill in all fields', 'error');
        return;
    }

    dataService.createAnnouncement(user.schoolId, null, title, content, user.id, user.role);
    helpers.showNotification('Announcement created successfully!', 'success');
    hideCreateAnnouncementModal();
    renderPrincipalDashboard();
}

function renderCreateAnnouncementModal() {
    return `
        <div id="createAnnouncementModal" class="modal" onclick="event.target.id === 'createAnnouncementModal' && hideCreateAnnouncementModal()">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Create Announcement</h2>
                    <button class="close-btn" onclick="hideCreateAnnouncementModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label>Title *</label>
                        <input type="text" id="announcementTitle" placeholder="Announcement title" required>
                    </div>
                    <div class="form-group">
                        <label>Content *</label>
                        <textarea id="announcementContent" placeholder="Announcement content..." rows="5" required></textarea>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn-secondary" onclick="hideCreateAnnouncementModal()">Cancel</button>
                    <button class="btn-primary" onclick="createAnnouncement()">Create</button>
                </div>
            </div>
        </div>
    `;
}


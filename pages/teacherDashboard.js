
async function renderTeacherDashboard() {
    if (!authService.isAuthenticated() || authService.getUserRole() !== 'Teacher') {
        router.navigate('/');
        return;
    }

    const user = authService.getCurrentUser();
    const app = document.getElementById('app');

    app.innerHTML = `
        ${renderHeader(user)}
        <div class="dashboard-container">
            ${await renderSidebar('Teacher')}
            <main class="dashboard-content" id="teacher-content">
                Loading content...
            </main>
        </div>
        ${renderTeacherModals()}
    `;

    const contentArea = document.getElementById('teacher-content');
    contentArea.innerHTML = await renderActiveTeacherView(user);
}

async function switchTeacherView(view, classId = null) {
    window.activeTeacherView = view;
    window.activeTeacherClassId = classId;
    if (view === 'class-details') window.activeTeacherTab = 'stream';
    await renderTeacherDashboard();
}

async function switchTeacherTab(tab) {
    window.activeTeacherTab = tab;
    await renderTeacherDashboard();
}
window.switchTeacherView = switchTeacherView;
window.switchTeacherTab = switchTeacherTab;

async function renderActiveTeacherView(user) {
    switch (activeTeacherView) {
        case 'home': return await renderTeacherHome(user);
        case 'class-details': return await renderTeacherClassDetails(user, activeTeacherClassId);
        default: return await renderTeacherHome(user);
    }
}

async function renderTeacherHome(user) {
    const classes = await dataService.getClasses();
    const myClasses = classes.filter(c => (c.teacher._id || c.teacher) === user.id);

    return `
        <div class="dashboard-header">
            <h1>Teacher Dashboard</h1>
            <p>Welcome, ${user.name}</p>
        </div>

        <div class="content-section">
            <div class="section-header">
                <h2>My Classes</h2>
            </div>
            <div class="classes-grid">
                ${myClasses.map(cls => {
        const studentCount = cls.students ? cls.students.length : 0;
        return `
                        <div class="class-card" onclick="switchTeacherView('class-details', '${cls._id}')">
                            <div class="class-header" style="background-color: ${stringToColor(cls.name)};">
                                <div class="class-header-content">
                                    <h3>${cls.name}</h3>
                                    <div class="class-subject">${cls.subject || ''}</div>
                                </div>
                            </div>
                            <div class="class-card-body">
                                <div class="enrollment-count">👨‍🎓 ${studentCount} students</div>
                                <div class="class-description">${cls.description || 'No description'}</div>
                            </div>
                        </div>
                    `;
    }).join('') || '<div class="empty-state">No classes assigned yet.</div>'}
            </div>
        </div>
    `;
}

async function renderTeacherClassDetails(user, classId) {
    const cls = await dataService.getClassById(classId);
    if (!cls) return '<div class="empty-state">Class not found.</div>';

    return `
        <div class="class-details-container">
            <div class="class-header-banner" style="background-color: ${stringToColor(cls.name)};">
                <button class="btn-back" onclick="switchTeacherView('home')">← All Classes</button>
                <div class="banner-content">
                    <h1>${cls.name}</h1>
                    <p>${cls.subject || ''}</p>
                    <span class="badge">Code: ${cls.classCode}</span>
                </div>
            </div>

            <nav class="class-tabs">
                <button class="class-tab-btn ${activeTeacherTab === 'stream' ? 'active' : ''}" onclick="switchTeacherTab('stream')">Stream</button>
                <button class="class-tab-btn ${activeTeacherTab === 'classwork' ? 'active' : ''}" onclick="switchTeacherTab('classwork')">Classwork</button>
                <button class="class-tab-btn ${activeTeacherTab === 'people' ? 'active' : ''}" onclick="switchTeacherTab('people')">People</button>
                <button class="class-tab-btn ${activeTeacherTab === 'grades' ? 'active' : ''}" onclick="switchTeacherTab('grades')">Grades</button>
            </nav>

            <div class="tab-content">
                ${await renderActiveTeacherTab(user, classId)}
            </div>
        </div>
    `;
}

async function renderActiveTeacherTab(user, classId) {
    switch (activeTeacherTab) {
        case 'stream': return await renderTeacherStream(user, classId);
        case 'classwork': return await renderTeacherClasswork(user, classId);
        case 'people': return await renderTeacherPeople(classId);
        case 'grades': return await renderTeacherGrades(classId);
        default: return await renderTeacherStream(user, classId);
    }
}

async function renderTeacherStream(user, classId) {
    const announcements = await dataService.getAnnouncements(null, classId);
    return `
        <div class="stream-container">
            <div class="announcement-input-card" onclick="showAnnouncementModal('${classId}')">
                <div class="user-avatar-sm" style="background: ${stringToColor(user.name)}">${user.name.charAt(0)}</div>
                <div class="input-placeholder">Announce something to your class</div>
            </div>
            
            <div class="announcements-feed">
                ${announcements.map(a => `
                    <div class="announcement-card">
                        <div class="announcement-header">
                            <div class="user-avatar-sm" style="background: ${stringToColor(a.author?.name || 'User')}">${(a.author?.name || '?').charAt(0)}</div>
                            <div class="announcement-meta">
                                <div class="author-name">${a.author?.name || 'Teacher'}</div>
                                <div class="post-date">${helpers.formatDate(a.createdAt)}</div>
                            </div>
                        </div>
                        <div class="announcement-content">
                            <p>${a.content}</p>
                        </div>
                    </div>
                `).join('') || '<div class="empty-state">No announcements yet.</div>'}
            </div>
        </div>
    `;
}

async function renderTeacherClasswork(user, classId) {
    const assignments = await dataService.getAssignments(classId);
    const materials = await dataService.getMaterials(classId);
    const cls = await dataService.getClassById(classId);
    const studentCount = cls.students.length;

    return `
        <div class="classwork-view">
            <div class="classwork-actions">
                <div class="dropdown">
                    <button class="btn-primary">+ Create</button>
                    <div class="dropdown-content">
                        <a href="#" onclick="showCreateAssignmentModal('${classId}')">📝 Assignment</a>
                        <a href="#" onclick="showCreateMaterialModal('${classId}')">📚 Material</a>
                    </div>
                </div>
            </div>

            <div class="classwork-sections">
                <div class="section">
                    <h3>Assignments</h3>
                    <div class="classwork-list">
                        ${assignments.map(a => `
                            <div class="classwork-item assignment" onclick="viewAssignmentSubmissions('${a._id}')">
                                <div class="classwork-icon">📝</div>
                                <div class="classwork-info">
                                    <div class="classwork-title">${a.title}</div>
                                    <div class="classwork-meta">Due ${helpers.formatDate(a.dueDate)}</div>
                                </div>
                                <div class="submission-stats">
                                    <div class="stat-item">
                                        <div class="count">${(a.submissions || []).length}</div>
                                        <div class="label">Turned in</div>
                                    </div>
                                    <div class="stat-item">
                                        <div class="count">${studentCount - (a.submissions || []).length}</div>
                                        <div class="label">Assigned</div>
                                    </div>
                                </div>
                            </div>
                        `).join('') || '<p class="empty-state">No assignments created.</p>'}
                    </div>
                </div>

                <div class="section">
                    <h3>Materials</h3>
                    <div class="classwork-list">
                        ${materials.map(m => `
                            <div class="classwork-item material">
                                <div class="classwork-icon">📚</div>
                                <div class="classwork-info">
                                    <div class="classwork-title">${m.title}</div>
                                    <div class="classwork-meta">Posted ${helpers.formatDate(m.createdAt)}</div>
                                </div>
                            </div>
                        `).join('') || '<p class="empty-state">No materials uploaded.</p>'}
                    </div>
                </div>
            </div>
        </div>
    `;
}

async function renderTeacherPeople(classId) {
    const cls = await dataService.getClassById(classId);
    const students = cls.students || [];

    return `
        <div class="people-view">
            <div class="people-section">
                <div class="section-header">
                    <h2>Teacher</h2>
                </div>
                <div class="people-list">
                    <div class="person-item">
                        <div class="user-avatar-sm" style="background: ${stringToColor(cls.teacher.name)}">${cls.teacher.name.charAt(0)}</div>
                        <span class="person-name">${cls.teacher.name}</span>
                    </div>
                </div>
            </div>

            <div class="people-section" style="margin-top: 40px;">
                <div class="section-header">
                    <h2>Students</h2>
                    <span class="count">${students.length} students</span>
                </div>
                <div class="people-list">
                    ${students.map(s => `
                        <div class="person-item">
                            <div class="user-avatar-sm" style="background: ${stringToColor(s.name)}">${s.name.charAt(0)}</div>
                            <span class="person-name">${s.name}</span>
                        </div>
                    `).join('') || '<p class="empty-state">No students enrolled.</p>'}
                </div>
            </div>
        </div>
    `;
}

async function renderTeacherGrades(classId) {
    const assignments = await dataService.getAssignments(classId);
    const cls = await dataService.getClassById(classId);
    const students = cls.students || [];

    return `
        <div class="grades-view">
            <div class="gradebook-container">
                <table class="gradebook-table">
                    <thead>
                        <tr>
                            <th class="sticky-col">Student Name</th>
                            ${assignments.map(a => `
                                <th class="assignment-col">
                                    <div class="assignment-header">
                                        <span class="due-date">${helpers.formatDate(a.dueDate)}</span>
                                        <span class="title">${a.title}</span>
                                        <span class="points">out of ${a.points}</span>
                                    </div>
                                </th>
                            `).join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${students.map(s => `
                            <tr>
                                <td class="sticky-col">
                                    <div class="student-cell">
                                        <div class="user-avatar-sm" style="background: ${stringToColor(s.name)}">${s.name.charAt(0)}</div>
                                        <span>${s.name}</span>
                                    </div>
                                </td>
                                ${assignments.map(a => {
        const submission = (a.submissions || []).find(sub => (sub.studentId || sub.student) === s._id);
        let content = '<span class="not-submitted">—</span>';
        if (submission) {
            content = submission.grade !== null ?
                `<span class="grade graded" onclick="viewAssignmentSubmissions('${a._id}')">${submission.grade}</span>` :
                `<span class="grade pending" onclick="viewAssignmentSubmissions('${a._id}')">Turned in</span>`;
        }
        return `<td><div class="grade-cell">${content}</div></td>`;
    }).join('')}
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderTeacherModals() {
    return `
        ${renderCreateAssignmentModal()}
        ${renderCreateMaterialModal()}
        ${renderAnnouncementModal()}
        ${renderAssignmentSubmissionsModal()}
    `;
}

// Modals Logic
function showAnnouncementModal(classId) {
    const modalId = 'announcementModal';
    const modal = document.getElementById(modalId);
    modal.style.display = 'flex';
    modal.dataset.classId = classId;
}

async function createAnnouncement() {
    const modal = document.getElementById('announcementModal');
    const classId = modal.dataset.classId;
    const content = document.getElementById('annContent').value.trim();
    const user = authService.getCurrentUser();

    if (!content) {
        helpers.showNotification('Please fill in the announcement content', 'error');
        return;
    }

    await dataService.createAnnouncement(null, classId, '', content);
    helpers.showNotification('Announcement posted!', 'success');
    closeModal('announcementModal');
    await renderTeacherDashboard();
}

function showCreateAssignmentModal(classId) {
    const modal = document.getElementById('createAssignmentModal');
    modal.style.display = 'flex';
    modal.dataset.classId = classId;
}

async function createAssignment() {
    const modal = document.getElementById('createAssignmentModal');
    const classId = modal.dataset.classId;
    const title = document.getElementById('assignmentTitle').value.trim();
    const description = document.getElementById('assignmentDescription').value.trim();
    const dueDate = document.getElementById('assignmentDueDate').value;
    const points = parseInt(document.getElementById('assignmentPoints').value);

    if (!title || !description || !dueDate || !points) {
        helpers.showNotification('Please fill in all fields', 'error');
        return;
    }

    await dataService.createAssignment(classId, title, description, dueDate, points);
    helpers.showNotification('Assignment created!', 'success');
    closeModal('createAssignmentModal');
    await renderTeacherDashboard();
}

function showCreateMaterialModal(classId) {
    const modal = document.getElementById('createMaterialModal');
    modal.style.display = 'flex';
    modal.dataset.classId = classId;
}

async function createMaterial() {
    const modal = document.getElementById('createMaterialModal');
    const classId = modal.dataset.classId;
    const title = document.getElementById('materialTitle').value.trim();
    const content = document.getElementById('materialContent').value.trim();

    if (!title || !content) {
        helpers.showNotification('Please fill in both fields', 'error');
        return;
    }

    await dataService.createMaterial(classId, title, content);
    helpers.showNotification('Material uploaded!', 'success');
    closeModal('createMaterialModal');
    await renderTeacherDashboard();
}

async function viewAssignmentSubmissions(assignmentId) {
    const assignments = await dataService.getAssignments();
    const assignment = assignments.find(a => a._id === assignmentId);
    if (!assignment) return;

    const cls = await dataService.getClassById(assignment.classroom);
    const students = cls.students || [];
    const submissions = await dataService.getSubmissions(assignmentId);

    const modal = document.getElementById('submissionsModal');
    const modalContent = modal.querySelector('.modal-content');

    modalContent.innerHTML = `
        <div class="modal-header">
            <h2>${assignment.title} - Submissions</h2>
            <button class="close-btn" onclick="closeModal('submissionsModal')">&times;</button>
        </div>
        <div class="modal-body">
            <div class="submissions-list">
                ${students.map(student => {
        const submission = submissions.find(s => (s.student._id || s.student) === student._id);
        return `
                        <div class="submission-item">
                            <div class="submission-header">
                                <div class="student-info">
                                    <div class="user-avatar-sm" style="background: ${stringToColor(student.name)}">${student.name.charAt(0)}</div>
                                    <strong>${student.name}</strong>
                                </div>
                                <span class="status-badge ${submission ? 'submitted' : 'pending'}">
                                    ${submission ? 'Submitted' : 'Assigned'}
                                </span>
                            </div>
                            ${submission ? `
                                <div class="submission-content">
                                    <div class="submission-text">${submission.content}</div>
                                    <div class="grading-form">
                                        <div class="grade-input-group">
                                            <input type="number" id="grade-${submission._id}" value="${submission.grade !== null ? submission.grade : ''}" 
                                                   placeholder="Grade" min="0" max="${assignment.points}">
                                            <span>/ ${assignment.points}</span>
                                        </div>
                                        <textarea id="feedback-${submission._id}" placeholder="Add private feedback">${submission.feedback || ''}</textarea>
                                        <button class="btn-primary" onclick="gradeSubmission('${assignmentId}', '${submission._id}', ${assignment.points})">Return / Grade</button>
                                    </div>
                                </div>
                            ` : '<p class="no-submission">No work turned in yet.</p>'}
                        </div>
                    `;
    }).join('')}
            </div>
        </div>
    `;
    modal.style.display = 'flex';
}

async function gradeSubmission(assignmentId, submissionId, maxPoints) {
    const grade = parseFloat(document.getElementById(`grade-${submissionId}`).value);
    const feedback = document.getElementById(`feedback-${submissionId}`).value.trim();

    if (isNaN(grade) || grade < 0 || grade > maxPoints) {
        helpers.showNotification(`Valid grade (0-${maxPoints}) required`, 'error');
        return;
    }

    await dataService.gradeAssignment(submissionId, grade, feedback);
    helpers.showNotification('Grade submitted!', 'success');
    await viewAssignmentSubmissions(assignmentId);
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function renderCreateAssignmentModal() {
    return `
        <div id="createAssignmentModal" class="modal" onclick="event.target.id === 'createAssignmentModal' && closeModal('createAssignmentModal')">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Create Assignment</h2>
                    <button class="close-btn" onclick="closeModal('createAssignmentModal')">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label>Title</label>
                        <input type="text" id="assignmentTitle" placeholder="Assignment title">
                    </div>
                    <div class="form-group">
                        <label>Instructions</label>
                        <textarea id="assignmentDescription" rows="4" placeholder="Add instructions..."></textarea>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Due Date</label>
                            <input type="date" id="assignmentDueDate">
                        </div>
                        <div class="form-group">
                            <label>Points</label>
                            <input type="number" id="assignmentPoints" value="100">
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn-secondary" onclick="closeModal('createAssignmentModal')">Cancel</button>
                    <button class="btn-primary" onclick="createAssignment()">Assign</button>
                </div>
            </div>
        </div>
    `;
}

function renderCreateMaterialModal() {
    return `
        <div id="createMaterialModal" class="modal" onclick="event.target.id === 'createMaterialModal' && closeModal('createMaterialModal')">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Create Material</h2>
                    <button class="close-btn" onclick="closeModal('createMaterialModal')">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label>Title</label>
                        <input type="text" id="materialTitle" placeholder="Material title">
                    </div>
                    <div class="form-group">
                        <label>Content / Description</label>
                        <textarea id="materialContent" rows="4" placeholder="Add content description..."></textarea>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn-secondary" onclick="closeModal('createMaterialModal')">Cancel</button>
                    <button class="btn-primary" onclick="createMaterial()">Post Material</button>
                </div>
            </div>
        </div>
    `;
}

function renderAnnouncementModal() {
    return `
        <div id="announcementModal" class="modal" onclick="event.target.id === 'announcementModal' && closeModal('announcementModal')">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Post Announcement</h2>
                    <button class="close-btn" onclick="closeModal('announcementModal')">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label>Announcement</label>
                        <textarea id="annContent" rows="4" placeholder="Share with your class..."></textarea>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn-secondary" onclick="closeModal('announcementModal')">Cancel</button>
                    <button class="btn-primary" onclick="createAnnouncement()">Post</button>
                </div>
            </div>
        </div>
    `;
}

function renderAssignmentSubmissionsModal() {
    return `
        <div id="submissionsModal" class="modal" onclick="event.target.id === 'submissionsModal' && closeModal('submissionsModal')">
            <div class="modal-content" style="max-width: 800px;"></div>
        </div>
    `;
}

function stringToColor(str) {
    if (!str) return '#1a73e8';
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const color = (hash & 0x00FFFFFF).toString(16).toUpperCase();
    return '#' + '00000'.substring(0, 6 - color.length) + color;
}


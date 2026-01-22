// Student Dashboard
let activeStudentView = 'home'; // 'home', 'class-details', 'calendar', or 'todo'
let activeClassId = null;
let activeClassTab = 'stream'; // 'stream', 'classwork', 'grades'
let todoFilter = 'assigned'; // 'assigned', 'missing', 'done'
let todoClassFilter = 'all';

async function renderStudentDashboard() {
    if (!authService.isAuthenticated() || authService.getUserRole() !== 'Student') {
        router.navigate('/');
        return;
    }

    const user = authService.getCurrentUser();
    const app = document.getElementById('app');

    app.innerHTML = `
        ${renderHeader(user)}
        <div class="dashboard-container">
            ${await renderSidebar('Student')}
            <main class="dashboard-content" id="student-content">
                Loading content...
            </main>
        </div>
        ${renderEnrollClassModal()}
        ${renderSubmitAssignmentModal()}
    `;

    const contentArea = document.getElementById('student-content');
    contentArea.innerHTML = await renderActiveView(user);
}

async function renderActiveView(user) {
    switch (activeStudentView) {
        case 'home': return await renderStudentHome(user);
        case 'class-details': return await renderStudentClassDetails(user, activeClassId);
        case 'calendar': return await renderStudentCalendarView(user);
        case 'todo': return await renderStudentTodoView(user);
        default: return await renderStudentHome(user);
    }
}

async function switchStudentView(view) {
    activeStudentView = view;
    await renderStudentDashboard();
}
window.switchStudentView = switchStudentView;
window.switchStudentToClass = switchStudentToClass;
window.switchStudentTab = switchStudentTab;
window.goBackToHome = goBackToHome;
window.getActiveStudentView = () => activeStudentView;

async function renderStudentHome(user) {
    const enrolledClasses = await dataService.getEnrolledClasses();

    return `
        <div class="dashboard-header">
            <h1>Classes</h1>
        </div>

        <div class="content-section">
            <div class="section-header">
                <h2>Enrolled Classes</h2>
                <button class="btn-primary" onclick="showEnrollClassModal()">+ Enroll in Class</button>
            </div>
            <div class="classes-grid">
                ${enrolledClasses.map(cls => `
                    <div class="class-card" onclick="switchStudentToClass('${cls._id}')">
                        <div class="class-header" style="background: ${stringToColor(cls.name)}">
                            <h3>${cls.name}</h3>
                            <div class="class-subject">${cls.subject || ''}</div>
                        </div>
                        <div class="class-card-body">
                            <p>${cls.description || 'No description'}</p>
                            <div class="teacher-info">Teacher: ${cls.teacher?.name || 'Unknown'}</div>
                        </div>
                    </div>
                `).join('') || '<p class="empty-state">No classes enrolled. Click the button above to join a class.</p>'}
            </div>
        </div>
    `;
}

async function renderStudentTodoView(user) {
    const enrolledClasses = await dataService.getEnrolledClasses();

    let allAssignments = [];
    for (const cls of enrolledClasses) {
        const assignments = await dataService.getAssignments(cls._id);
        allAssignments = allAssignments.concat(assignments.map(a => ({ ...a, className: cls.name, classId: cls._id })));
    }

    if (todoClassFilter !== 'all') {
        allAssignments = allAssignments.filter(a => a.classId === todoClassFilter);
    }

    const now = new Date();
    let filtered = [];

    if (todoFilter === 'assigned') {
        filtered = allAssignments.filter(a => {
            const submission = a.submissions?.find(s => (s.studentId || s.student) === user.id);
            return !submission && new Date(a.dueDate) >= now;
        });
    } else if (todoFilter === 'missing') {
        filtered = allAssignments.filter(a => {
            const submission = a.submissions?.find(s => (s.studentId || s.student) === user.id);
            return !submission && new Date(a.dueDate) < now;
        });
    } else if (todoFilter === 'done') {
        filtered = allAssignments.filter(a => {
            const submission = a.submissions?.find(s => (s.studentId || s.student) === user.id);
            return !!submission;
        });
    }

    return `
        <div class="dashboard-header">
            <h1>To-do</h1>
        </div>

        <div class="todo-filters-bar">
            <div class="class-selector">
                <select onchange="updateTodoClassFilter(this.value)">
                    <option value="all" ${todoClassFilter === 'all' ? 'selected' : ''}>All classes</option>
                    ${enrolledClasses.map(c => `<option value="${c._id}" ${todoClassFilter === c._id ? 'selected' : ''}>${c.name}</option>`).join('')}
                </select>
            </div>
            <div class="todo-status-tabs">
                <button class="tab-btn ${todoFilter === 'assigned' ? 'active' : ''}" onclick="updateTodoFilter('assigned')">Assigned</button>
                <button class="tab-btn ${todoFilter === 'missing' ? 'active' : ''}" onclick="updateTodoFilter('missing')">Missing</button>
                <button class="tab-btn ${todoFilter === 'done' ? 'active' : ''}" onclick="updateTodoFilter('done')">Done</button>
            </div>
        </div>

        <div class="todo-list">
            ${filtered.length > 0 ? filtered.map(a => {
        const submission = a.submissions?.find(s => (s.studentId || s.student) === user.id);
        return `
                    <div class="todo-item" onclick="showSubmitAssignmentModal('${a._id}')">
                        <div class="todo-item-info">
                            <span class="todo-date">${helpers.formatDate(a.dueDate)}</span>
                            <div class="todo-title-group">
                                <span class="todo-title">${a.title}</span>
                                <span class="todo-class">${a.className}</span>
                            </div>
                        </div>
                        <div class="todo-status">
                            ${submission ? '<span class="status-badge done">Turned in</span>' : (new Date(a.dueDate) < now ? '<span class="status-badge missing">Missing</span>' : '<span class="status-badge assigned">Assigned</span>')}
                        </div>
                    </div>
                `;
    }).join('') : `
                <div class="empty-state-container">
                    <img src="https://www.gstatic.com/classroom/empty_states_work_assigned.png" alt="Empty" style="width: 200px; margin-bottom: 20px;">
                    <p>Nothing on your to-do list right now. Check back later for new assignments.</p>
                </div>
            `}
        </div>
    `;
}

async function updateTodoFilter(filter) {
    todoFilter = filter;
    await renderStudentDashboard();
}
window.updateTodoFilter = updateTodoFilter;

async function updateTodoClassFilter(classId) {
    todoClassFilter = classId;
    await renderStudentDashboard();
}
window.updateTodoClassFilter = updateTodoClassFilter;

async function renderStudentCalendarView(user) {
    const enrolledClasses = await dataService.getEnrolledClasses();

    let allAssignments = [];
    for (const cls of enrolledClasses) {
        const assignments = await dataService.getAssignments(cls._id);
        allAssignments = allAssignments.concat(assignments);
    }

    const schedule = await dataService.getSchedule('global-school-schedule').catch(() => ({ days: [], timeSlots: [], grid: {} }));

    return `
        <div class="dashboard-header">
            <h1>Calendar</h1>
        </div>
        <div class="content-section">
            <div class="section-header">
                <h2>Weekly Workload</h2>
            </div>
            ${renderWeeklyCalendar(allAssignments, user.id)}
        </div>

        <div class="content-section" style="margin-top: 40px;">
            <div class="section-header">
                <h2>Class Schedule</h2>
                <p>Your weekly timetable</p>
            </div>
            <div class="schedule-grid-container">
                <table class="schedule-table">
                    <thead>
                        <tr>
                            <th>Time</th>
                            ${(schedule.days || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']).map(day => `<th>${day}</th>`).join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${(schedule.timeSlots || ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00']).map(slot => `
                            <tr>
                                <td class="time-slot">${slot}</td>
                                ${(schedule.days || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']).map(day => {
        const key = `${day}|${slot}`;
        const classId = schedule.grid?.[key];
        const cls = enrolledClasses.find(c => c._id === classId);

        return `
                                        <td class="drop-zone">
                                            ${cls ? `
                                                <div class="calendar-event-pill" style="background: ${stringToColor(cls.name)}">
                                                    <span class="event-title">${cls.name}</span>
                                                    <span class="event-subject">${cls.subject || ''}</span>
                                                </div>
                                            ` : '<span class="empty-slot">—</span>'}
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

function renderWeeklyCalendar(assignments, studentId) {
    const today = new Date();
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
    const days = [];

    for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(date.getDate() + i);
        days.push(new Date(date));
    }

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return `
        <div class="weekly-calendar">
            ${days.map((date, index) => {
        const dateStr = date.toISOString().split('T')[0];
        const dayAssignments = assignments.filter(a => a.dueDate.startsWith(dateStr));
        const count = dayAssignments.length;

        let workloadClass = 'workload-low';
        if (count >= 4) workloadClass = 'workload-high';
        else if (count >= 2) workloadClass = 'workload-medium';

        return `
                    <div class="calendar-day ${date.toDateString() === new Date().toDateString() ? 'today' : ''}">
                        <div class="day-label">${dayNames[index]}</div>
                        <div class="day-number">${date.getDate()}</div>
                        ${count > 0 ? `<div class="workload-dot ${workloadClass}"></div>` : ''}
                        ${dayAssignments.slice(0, 2).map(a => `
                            <div class="calendar-event" title="${a.title}">${a.title}</div>
                        `).join('')}
                        ${count > 2 ? `<div class="calendar-event">+${count - 2} more</div>` : ''}
                    </div>
                `;
    }).join('')}
        </div>
    `;
}

async function switchStudentToClass(classId) {
    activeStudentView = 'class-details';
    activeClassId = classId;
    activeClassTab = 'stream';
    await renderStudentDashboard();
}

async function switchStudentTab(tab) {
    activeClassTab = tab;
    await renderStudentDashboard();
}

async function goBackToHome() {
    activeStudentView = 'home';
    await renderStudentDashboard();
}

async function renderStudentClassDetails(user, classId) {
    const cls = await dataService.getClassById(classId);
    if (!cls) return '<p>Class not found</p>';

    return `
        <div class="class-detail-header">
            <div style="display: flex; align-items: center; gap: 16px;">
                <button class="btn-icon" onclick="goBackToHome()" title="Back to Home">⬅️</button>
                <h1>${cls.name}</h1>
            </div>
        </div>

        <div class="class-tabs">
            <button class="class-tab-btn ${activeClassTab === 'stream' ? 'active' : ''}" onclick="switchStudentTab('stream')">Stream</button>
            <button class="class-tab-btn ${activeClassTab === 'classwork' ? 'active' : ''}" onclick="switchStudentTab('classwork')">Classwork</button>
            <button class="class-tab-btn ${activeClassTab === 'grades' ? 'active' : ''}" onclick="switchStudentTab('grades')">Grades</button>
        </div>

        <div class="tab-content">
            ${await renderActiveStudentTabContent(user, classId)}
        </div>
    `;
}

async function renderActiveStudentTabContent(user, classId) {
    switch (activeClassTab) {
        case 'stream': return await renderClassStream(classId);
        case 'classwork': return await renderClasswork(classId, user.id);
        case 'grades': return await renderStudentGrades(classId, user.id);
        default: return '';
    }
}

async function renderClassStream(classId) {
    const announcements = await dataService.getAnnouncements(null, classId);
    return `
        <div class="announcements-list">
            ${announcements.map(a => `
                <div class="announcement-card">
                    <div class="announcement-header">
                        <div class="user-avatar-sm" style="background: ${stringToColor(a.author?.name || 'User')}">${(a.author?.name || '?').charAt(0)}</div>
                        <div class="announcement-meta">
                            <strong>${a.author?.name || 'Teacher'}</strong>
                            <span>${helpers.formatDate(a.createdAt)}</span>
                        </div>
                    </div>
                    <div class="announcement-content">
                        ${a.content}
                    </div>
                </div>
            `).join('') || '<p class="empty-state">No announcements yet.</p>'}
        </div>
    `;
}

async function renderClasswork(classId, studentId) {
    const assignments = await dataService.getAssignments(classId);
    const materials = await dataService.getMaterials(classId);

    return `
        <div class="classwork-header-actions">
            <button class="btn-outline" onclick="switchStudentView('todo')">
                <span style="font-size: 18px; margin-right: 8px;">📋</span> View your work
            </button>
        </div>

        <div class="classwork-container">
            <div class="classwork-section">
                <h3>Materials</h3>
                ${materials.map(m => `
                    <div class="classwork-item" onclick="helpers.showNotification('Topic: ${m.title}\\n\\n${m.content}', 'info')">
                        <div class="classwork-icon material">📚</div>
                        <div class="classwork-info">
                            <div class="classwork-title">${m.title}</div>
                            <div class="classwork-meta">Posted ${helpers.formatDate(m.createdAt)}</div>
                        </div>
                    </div>
                `).join('') || '<p class="empty-state">No materials yet.</p>'}
            </div>

            <div class="classwork-section" style="margin-top: 24px;">
                <h3>Assignments</h3>
                ${assignments.map(a => {
        const submission = a.submissions?.find(s => (s.studentId || s.student) === studentId);
        return `
                        <div class="classwork-item" onclick="showSubmitAssignmentModal('${a._id}')">
                            <div class="classwork-icon assignment">📝</div>
                            <div class="classwork-info">
                                <div class="classwork-title">${a.title}</div>
                                <div class="classwork-meta">Due ${helpers.formatDate(a.dueDate)} • ${a.points} points</div>
                            </div>
                            ${submission ? '<span class="status-badge submitted">Turned in</span>' : '<span class="status-badge pending">Assigned</span>'}
                        </div>
                    `;
    }).join('') || '<p class="empty-state">No assignments yet.</p>'}
            </div>
        </div>
    `;
}

async function renderStudentGrades(classId, studentId) {
    const assignments = await dataService.getAssignments(classId);
    return `
        <div class="grades-container">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Assignment</th>
                        <th>Status</th>
                        <th>Grade</th>
                        <th>Feedback</th>
                    </tr>
                </thead>
                <tbody>
                    ${assignments.map(a => {
        const submission = a.submissions?.find(s => (s.studentId || s.student) === studentId);
        const isGraded = submission && submission.grade !== null;
        return `
                            <tr>
                                <td>${a.title}</td>
                                <td>${submission ? (isGraded ? '<span class="status-badge graded">Graded</span>' : '<span class="status-badge submitted">Submitted</span>') : '<span class="status-badge pending">Missing</span>'}</td>
                                <td>${isGraded ? `${submission.grade} / ${a.points}` : '-'}</td>
                                <td>${(submission && submission.feedback) || '-'}</td>
                            </tr>
                        `;
    }).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function showEnrollClassModal() {
    const modal = document.getElementById('enrollClassModal');
    const modalContent = modal.querySelector('.modal-content');

    modalContent.innerHTML = `
        <div class="modal-header">
            <h2>Enroll in Class</h2>
            <button class="close-btn" onclick="document.getElementById('enrollClassModal').style.display='none'">&times;</button>
        </div>
        <div class="modal-body">
            <div class="form-group">
                <label>Class Code</label>
                <input type="text" id="enrollClassCode" placeholder="Ask your teacher for the class code, then enter it here.">
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn-secondary" onclick="document.getElementById('enrollClassModal').style.display='none'">Cancel</button>
            <button class="btn-primary" onclick="enrollInClass()">Join</button>
        </div>
    `;
    modal.style.display = 'flex';
}

async function enrollInClass() {
    const classCode = document.getElementById('enrollClassCode').value.trim();
    if (!classCode) return helpers.showNotification('Please enter a class code', 'error');

    try {
        await dataService.enrollStudent(classCode);
        helpers.showNotification('Successfully joined the class!', 'success');
        document.getElementById('enrollClassModal').style.display = 'none';
        await renderStudentDashboard();
    } catch (err) {
        helpers.showNotification(err.message, 'error');
    }
}

function renderEnrollClassModal() {
    return `<div id="enrollClassModal" class="modal"><div class="modal-content"></div></div>`;
}

async function showSubmitAssignmentModal(assignmentId) {
    const assignments = await dataService.getAssignments(); // Fetch all assignments to find by _id
    const assignment = assignments.find(a => a._id === assignmentId);
    if (!assignment) return;
    const user = authService.getCurrentUser();
    const submission = assignment.submissions?.find(s => (s.studentId || s.student) === user.id);

    const modal = document.getElementById('submitAssignmentModal');
    const modalContent = modal.querySelector('.modal-content');

    modalContent.innerHTML = `
        <div class="modal-header">
            <h2>${assignment.title}</h2>
            <button class="close-btn" onclick="document.getElementById('submitAssignmentModal').style.display='none'">&times;</button>
        </div>
        <div class="modal-body">
            <p>${assignment.description}</p>
            <div class="form-group">
                <label>Your Work</label>
                <textarea id="submissionText" rows="6" placeholder="Type your submission here...">${submission ? submission.content : ''}</textarea>
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn-primary" onclick="submitWork('${assignmentId}')">${submission ? 'Resubmit' : 'Turn in'}</button>
        </div>
    `;
    modal.style.display = 'flex';
}

async function submitWork(assignmentId) {
    const text = document.getElementById('submissionText').value.trim();
    if (!text) return helpers.showNotification('Please enter some text', 'error');
    const user = authService.getCurrentUser();
    await dataService.submitAssignment(assignmentId, user.id, text);
    helpers.showNotification('Assignment turned in!', 'success');
    document.getElementById('submitAssignmentModal').style.display = 'none';
    await renderStudentDashboard();
}

function renderSubmitAssignmentModal() {
    return `<div id="submitAssignmentModal" class="modal"><div class="modal-content"></div></div>`;
}

function stringToColor(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
    const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
    return '#' + '00000'.substring(0, 6 - c.length) + c;
}


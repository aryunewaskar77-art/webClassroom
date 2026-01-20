// Student Dashboard
function renderStudentDashboard() {
    if (!authService.isAuthenticated() || authService.getUserRole() !== 'Student') {
        router.navigate('/');
        return;
    }

    const user = authService.getCurrentUser();
    const school = authService.getSchoolById(user.schoolId);
    const enrollments = dataService.getEnrolledClasses(user.id);
    const enrolledClasses = enrollments.map(e => e.class).filter(Boolean);
    
    // Get all assignments from enrolled classes
    const allAssignments = enrolledClasses.flatMap(cls => {
        return dataService.getAssignments(cls.id).map(assignment => ({
            ...assignment,
            className: cls.name
        }));
    });

    // Get pending assignments (not submitted yet)
    const pendingAssignments = allAssignments.filter(assignment => {
        const submission = assignment.submissions.find(s => s.studentId === user.id);
        return !submission;
    });

    // Get submitted assignments
    const submittedAssignments = allAssignments.filter(assignment => {
        const submission = assignment.submissions.find(s => s.studentId === user.id);
        return !!submission;
    });

    const app = document.getElementById('app');
    app.innerHTML = `
        ${renderHeader(user)}
        <div class="dashboard-container">
            ${renderSidebar('student')}
            <div class="dashboard-content">
                <div class="dashboard-header">
                    <h1>Student Dashboard</h1>
                    <p>Welcome, ${user.name} - ${school.name}</p>
                </div>

                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">📚</div>
                        <div class="stat-info">
                            <h3>${enrolledClasses.length}</h3>
                            <p>My Classes</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">📝</div>
                        <div class="stat-info">
                            <h3>${pendingAssignments.length}</h3>
                            <p>Pending Assignments</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">✅</div>
                        <div class="stat-info">
                            <h3>${submittedAssignments.length}</h3>
                            <p>Submitted Assignments</p>
                        </div>
                    </div>
                </div>

                <div class="content-section">
                    <div class="section-header">
                        <h2>My Classes</h2>
                        <button class="btn-primary" onclick="showEnrollClassModal()">+ Enroll in Class</button>
                    </div>
                    <div class="classes-grid">
                        ${enrolledClasses.map(cls => {
                            const classAssignments = allAssignments.filter(a => a.classId === cls.id);
                            const allUsers = JSON.parse(localStorage.getItem('users') || '[]');
                            const teacher = allUsers.find(u => u.id === cls.teacherId);
                            return `
                                <div class="class-card">
                                    <div class="class-header">
                                        <h3>${cls.name}</h3>
                                        <span class="class-subject">${cls.subject}</span>
                                    </div>
                                    <p class="class-description">${cls.description || 'No description'}</p>
                                    <div class="class-footer">
                                        <span>👨‍🏫 ${teacher ? teacher.name : 'Unknown'}</span>
                                        <span>📝 ${classAssignments.length} assignments</span>
                                    </div>
                                    <div class="class-actions">
                                        <button class="btn-primary" onclick="viewClassAssignments('${cls.id}')">View Assignments</button>
                                    </div>
                                </div>
                            `;
                        }).join('') || '<p class="empty-state">You are not enrolled in any classes yet.</p>'}
                    </div>
                </div>

                <div class="content-section">
                    <div class="section-header">
                        <h2>Pending Assignments</h2>
                    </div>
                    <div class="assignments-list">
                        ${pendingAssignments.slice(0, 5).map(assignment => {
                            const dueDate = new Date(assignment.dueDate);
                            const isOverdue = dueDate < new Date();
                            return `
                                <div class="assignment-card ${isOverdue ? 'overdue' : ''}">
                                    <div class="assignment-header">
                                        <h4>${assignment.title}</h4>
                                        <span class="assignment-class">${assignment.className}</span>
                                    </div>
                                    <p>${assignment.description}</p>
                                    <div class="assignment-footer">
                                        <span class="${isOverdue ? 'overdue-text' : ''}">Due: ${helpers.formatDate(assignment.dueDate)}</span>
                                        <span>Points: ${assignment.points}</span>
                                    </div>
                                    <button class="btn-primary" onclick="showSubmitAssignmentModal('${assignment.id}')">Submit Assignment</button>
                                </div>
                            `;
                        }).join('') || '<p class="empty-state">No pending assignments!</p>'}
                    </div>
                </div>

                <div class="content-section">
                    <div class="section-header">
                        <h2>Submitted Assignments</h2>
                    </div>
                    <div class="assignments-list">
                        ${submittedAssignments.slice(0, 5).map(assignment => {
                            const submission = assignment.submissions.find(s => s.studentId === user.id);
                            return `
                                <div class="assignment-card submitted">
                                    <div class="assignment-header">
                                        <h4>${assignment.title}</h4>
                                        <span class="status-badge submitted">Submitted</span>
                                    </div>
                                    <p>${assignment.description}</p>
                                    <div class="submission-details">
                                        <p><strong>Your Submission:</strong> ${submission.submissionText}</p>
                                        ${submission.grade !== null ? `
                                            <div class="grade-section">
                                                <p><strong>Grade:</strong> ${submission.grade} / ${assignment.points}</p>
                                                ${submission.feedback ? `<p><strong>Feedback:</strong> ${submission.feedback}</p>` : ''}
                                            </div>
                                        ` : '<p class="pending-grade">Grading pending...</p>'}
                                    </div>
                                    <span class="submission-date">Submitted: ${helpers.formatDateTime(submission.submittedAt)}</span>
                                </div>
                            `;
                        }).join('') || '<p class="empty-state">No submitted assignments yet.</p>'}
                    </div>
                </div>
            </div>
        </div>

        ${renderEnrollClassModal()}
        ${renderSubmitAssignmentModal()}
        ${renderClassAssignmentsModal()}
    `;
}

function showEnrollClassModal() {
    const user = authService.getCurrentUser();
    const allClasses = dataService.getClasses(user.schoolId);
    const enrollments = dataService.getEnrolledClasses(user.id);
    const enrolledClassIds = enrollments.map(e => e.classId);
    const availableClasses = allClasses.filter(c => !enrolledClassIds.includes(c.id));

    const modal = document.getElementById('enrollClassModal');
    const modalContent = modal.querySelector('.modal-content');
    
    if (availableClasses.length === 0) {
        modalContent.innerHTML = `
            <div class="modal-header">
                <h2>Enroll in Class</h2>
                <button class="close-btn" onclick="document.getElementById('enrollClassModal').style.display='none'">&times;</button>
            </div>
            <div class="modal-body">
                <p class="empty-state">No available classes to enroll in.</p>
            </div>
        `;
    } else {
        modalContent.innerHTML = `
            <div class="modal-header">
                <h2>Enroll in Class</h2>
                <button class="close-btn" onclick="document.getElementById('enrollClassModal').style.display='none'">&times;</button>
            </div>
            <div class="modal-body">
                <div class="form-group">
                    <label>Select Class</label>
                    <select id="enrollClassSelect">
                        <option value="">Select a class</option>
                        ${availableClasses.map(c => `<option value="${c.id}">${c.name} - ${c.subject}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-secondary" onclick="document.getElementById('enrollClassModal').style.display='none'">Cancel</button>
                <button class="btn-primary" onclick="enrollInClass()">Enroll</button>
            </div>
        `;
    }
    modal.style.display = 'flex';
}

function enrollInClass() {
    const classId = document.getElementById('enrollClassSelect').value;
    const user = authService.getCurrentUser();

    if (!classId) {
        helpers.showNotification('Please select a class', 'error');
        return;
    }

    const enrollment = dataService.enrollStudent(classId, user.id);
    if (enrollment) {
        helpers.showNotification('Successfully enrolled in class!', 'success');
        document.getElementById('enrollClassModal').style.display = 'none';
        renderStudentDashboard();
    } else {
        helpers.showNotification('You are already enrolled in this class', 'error');
    }
}

function renderEnrollClassModal() {
    return `
        <div id="enrollClassModal" class="modal" onclick="event.target.id === 'enrollClassModal' && (this.style.display='none')">
            <div class="modal-content"></div>
        </div>
    `;
}

function showSubmitAssignmentModal(assignmentId) {
    const assignment = dataService.getAssignments().find(a => a.id === assignmentId);
    if (!assignment) return;

    const modal = document.getElementById('submitAssignmentModal');
    const modalContent = modal.querySelector('.modal-content');
    
    modalContent.innerHTML = `
        <div class="modal-header">
            <h2>Submit Assignment: ${assignment.title}</h2>
            <button class="close-btn" onclick="document.getElementById('submitAssignmentModal').style.display='none'">&times;</button>
        </div>
        <div class="modal-body">
            <div class="assignment-info">
                <p><strong>Due Date:</strong> ${helpers.formatDate(assignment.dueDate)}</p>
                <p><strong>Points:</strong> ${assignment.points}</p>
                <p><strong>Description:</strong> ${assignment.description}</p>
            </div>
            <div class="form-group">
                <label>Your Submission *</label>
                <textarea id="submissionText" placeholder="Enter your submission here..." rows="6" required></textarea>
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn-secondary" onclick="document.getElementById('submitAssignmentModal').style.display='none'">Cancel</button>
            <button class="btn-primary" onclick="submitAssignment('${assignmentId}')">Submit</button>
        </div>
    `;
    modal.style.display = 'flex';
}

function submitAssignment(assignmentId) {
    const user = authService.getCurrentUser();
    const submissionText = document.getElementById('submissionText').value.trim();

    if (!submissionText) {
        helpers.showNotification('Please enter your submission', 'error');
        return;
    }

    dataService.submitAssignment(assignmentId, user.id, submissionText);
    helpers.showNotification('Assignment submitted successfully!', 'success');
    document.getElementById('submitAssignmentModal').style.display = 'none';
    renderStudentDashboard();
}

function renderSubmitAssignmentModal() {
    return `
        <div id="submitAssignmentModal" class="modal" onclick="event.target.id === 'submitAssignmentModal' && (this.style.display='none')">
            <div class="modal-content"></div>
        </div>
    `;
}

function viewClassAssignments(classId) {
    const cls = dataService.getClassById(classId);
    const assignments = dataService.getAssignments(classId);
    const user = authService.getCurrentUser();

    const modal = document.getElementById('classAssignmentsModal');
    const modalContent = modal.querySelector('.modal-content');
    
    modalContent.innerHTML = `
        <div class="modal-header">
            <h2>${cls.name} - Assignments</h2>
            <button class="close-btn" onclick="document.getElementById('classAssignmentsModal').style.display='none'">&times;</button>
        </div>
        <div class="modal-body">
            <div class="assignments-list">
                ${assignments.map(assignment => {
                    const submission = assignment.submissions.find(s => s.studentId === user.id);
                    return `
                        <div class="assignment-item-detailed">
                            <div class="assignment-item-header">
                                <h4>${assignment.title}</h4>
                                ${submission ? '<span class="status-badge submitted">Submitted</span>' : '<span class="status-badge pending">Pending</span>'}
                            </div>
                            <p>${assignment.description}</p>
                            <div class="assignment-item-footer">
                                <span>Due: ${helpers.formatDate(assignment.dueDate)}</span>
                                <span>Points: ${assignment.points}</span>
                            </div>
                            ${!submission ? `
                                <button class="btn-primary" onclick="document.getElementById('classAssignmentsModal').style.display='none'; showSubmitAssignmentModal('${assignment.id}')">Submit</button>
                            ` : `
                                <div class="submission-info">
                                    <p>Submitted: ${helpers.formatDateTime(submission.submittedAt)}</p>
                                    ${submission.grade !== null ? `
                                        <p><strong>Grade:</strong> ${submission.grade} / ${assignment.points}</p>
                                        ${submission.feedback ? `<p><strong>Feedback:</strong> ${submission.feedback}</p>` : ''}
                                    ` : '<p>Grading pending...</p>'}
                                </div>
                            `}
                        </div>
                    `;
                }).join('') || '<p class="empty-state">No assignments in this class yet.</p>'}
            </div>
        </div>
    `;
    modal.style.display = 'flex';
}

function renderClassAssignmentsModal() {
    return `
        <div id="classAssignmentsModal" class="modal" onclick="event.target.id === 'classAssignmentsModal' && (this.style.display='none')">
            <div class="modal-content"></div>
        </div>
    `;
}


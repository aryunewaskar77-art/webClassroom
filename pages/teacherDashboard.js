// Teacher Dashboard
function renderTeacherDashboard() {
    if (!authService.isAuthenticated() || authService.getUserRole() !== 'Teacher') {
        router.navigate('/');
        return;
    }

    const user = authService.getCurrentUser();
    const school = authService.getSchoolById(user.schoolId);
    const myClasses = dataService.getClasses(user.schoolId).filter(c => c.teacherId === user.id);
    const allAssignments = dataService.getAssignments().filter(a => {
        const classData = dataService.getClassById(a.classId);
        return classData && classData.teacherId === user.id;
    });

    const app = document.getElementById('app');
    app.innerHTML = `
        ${renderHeader(user)}
        <div class="dashboard-container">
            ${renderSidebar('teacher')}
            <div class="dashboard-content">
                <div class="dashboard-header">
                    <h1>Teacher Dashboard</h1>
                    <p>Welcome, ${user.name} - ${school.name}</p>
                </div>

                <div class="content-section">
                    <div class="section-header">
                        <h2>My Classes</h2>
                        <button class="btn-primary" onclick="showCreateAssignmentModal()">+ Create Assignment</button>
                    </div>
                    <div class="classes-grid">
                        ${myClasses.map(cls => {
                            const enrollments = dataService.getStudentsInClass(cls.id);
                            const classAssignments = allAssignments.filter(a => a.classId === cls.id);
                            return `
                                <div class="class-card">
                                    <div class="class-header">
                                        <h3>${cls.name}</h3>
                                        <span class="class-subject">${cls.subject}</span>
                                    </div>
                                    <p class="class-description">${cls.description || 'No description'}</p>
                                    <div class="class-footer">
                                        <span>👨‍🎓 ${enrollments.length} students</span>
                                        <span>📝 ${classAssignments.length} assignments</span>
                                    </div>
                                    <div class="class-actions">
                                        <button class="btn-secondary" onclick="viewClassDetails('${cls.id}')">View Details</button>
                                    </div>
                                </div>
                            `;
                        }).join('') || '<p class="empty-state">You have no classes yet.</p>'}
                    </div>
                </div>

                <div class="content-section">
                    <div class="section-header">
                        <h2>Recent Assignments</h2>
                    </div>
                    <div class="assignments-list">
                        ${allAssignments.slice(0, 5).map(assignment => {
                            const classData = dataService.getClassById(assignment.classId);
                            const submissions = assignment.submissions || [];
                            return `
                                <div class="assignment-card">
                                    <div class="assignment-header">
                                        <h4>${assignment.title}</h4>
                                        <span class="assignment-class">${classData ? classData.name : 'Unknown'}</span>
                                    </div>
                                    <p>${assignment.description}</p>
                                    <div class="assignment-footer">
                                        <span>Due: ${helpers.formatDate(assignment.dueDate)}</span>
                                        <span>Points: ${assignment.points}</span>
                                        <span>Submissions: ${submissions.length}</span>
                                    </div>
                                    <button class="btn-secondary" onclick="viewAssignmentSubmissions('${assignment.id}')">View Submissions</button>
                                </div>
                            `;
                        }).join('') || '<p class="empty-state">No assignments yet.</p>'}
                    </div>
                </div>
            </div>
        </div>

        ${renderCreateAssignmentModal(myClasses)}
        ${renderAssignmentSubmissionsModal()}
        ${renderClassDetailsModal()}
    `;
}

function viewClassDetails(classId) {
    const cls = dataService.getClassById(classId);
    const enrollments = dataService.getStudentsInClass(classId);
    const allUsers = JSON.parse(localStorage.getItem('users') || '[]');
    const students = enrollments.map(e => allUsers.find(u => u.id === e.studentId)).filter(Boolean);
    const assignments = dataService.getAssignments(classId);

    const modal = document.getElementById('classDetailsModal');
    const modalContent = modal.querySelector('.modal-content');
    
    modalContent.innerHTML = `
        <div class="modal-header">
            <h2>${cls.name}</h2>
            <button class="close-btn" onclick="document.getElementById('classDetailsModal').style.display='none'">&times;</button>
        </div>
        <div class="modal-body">
            <p><strong>Subject:</strong> ${cls.subject}</p>
            <p><strong>Description:</strong> ${cls.description || 'No description'}</p>
            <h3>Enrolled Students (${students.length})</h3>
            <div class="students-list">
                ${students.map(s => `<div class="student-item">${s.name} (${s.email})</div>`).join('')}
            </div>
            <h3>Assignments (${assignments.length})</h3>
            <div class="assignments-list">
                ${assignments.map(a => `
                    <div class="assignment-item">
                        <strong>${a.title}</strong>
                        <span>Due: ${helpers.formatDate(a.dueDate)}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    modal.style.display = 'flex';
}

function renderClassDetailsModal() {
    return `
        <div id="classDetailsModal" class="modal" onclick="event.target.id === 'classDetailsModal' && (this.style.display='none')">
            <div class="modal-content"></div>
        </div>
    `;
}

function showCreateAssignmentModal() {
    document.getElementById('createAssignmentModal').style.display = 'flex';
}

function hideCreateAssignmentModal() {
    document.getElementById('createAssignmentModal').style.display = 'none';
    document.getElementById('assignmentTitle').value = '';
    document.getElementById('assignmentDescription').value = '';
    document.getElementById('assignmentDueDate').value = '';
    document.getElementById('assignmentPoints').value = '';
    document.getElementById('assignmentClass').value = '';
}

function createAssignment() {
    const classId = document.getElementById('assignmentClass').value;
    const title = document.getElementById('assignmentTitle').value.trim();
    const description = document.getElementById('assignmentDescription').value.trim();
    const dueDate = document.getElementById('assignmentDueDate').value;
    const points = parseInt(document.getElementById('assignmentPoints').value);

    if (!classId || !title || !description || !dueDate || !points) {
        helpers.showNotification('Please fill in all fields', 'error');
        return;
    }

    dataService.createAssignment(classId, title, description, dueDate, points);
    helpers.showNotification('Assignment created successfully!', 'success');
    hideCreateAssignmentModal();
    renderTeacherDashboard();
}

function renderCreateAssignmentModal(myClasses) {
    return `
        <div id="createAssignmentModal" class="modal" onclick="event.target.id === 'createAssignmentModal' && hideCreateAssignmentModal()">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Create Assignment</h2>
                    <button class="close-btn" onclick="hideCreateAssignmentModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label>Class *</label>
                        <select id="assignmentClass" required>
                            <option value="">Select Class</option>
                            ${myClasses.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Title *</label>
                        <input type="text" id="assignmentTitle" placeholder="Assignment title" required>
                    </div>
                    <div class="form-group">
                        <label>Description *</label>
                        <textarea id="assignmentDescription" placeholder="Assignment description..." rows="4" required></textarea>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Due Date *</label>
                            <input type="date" id="assignmentDueDate" required>
                        </div>
                        <div class="form-group">
                            <label>Points *</label>
                            <input type="number" id="assignmentPoints" placeholder="100" min="1" required>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn-secondary" onclick="hideCreateAssignmentModal()">Cancel</button>
                    <button class="btn-primary" onclick="createAssignment()">Create Assignment</button>
                </div>
            </div>
        </div>
    `;
}

function viewAssignmentSubmissions(assignmentId) {
    const assignment = dataService.getAssignments().find(a => a.id === assignmentId);
    if (!assignment) return;

    const classData = dataService.getClassById(assignment.classId);
    const enrollments = dataService.getStudentsInClass(assignment.classId);
    const allUsers = JSON.parse(localStorage.getItem('users') || '[]');
    const submissions = assignment.submissions || [];

    const modal = document.getElementById('submissionsModal');
    const modalContent = modal.querySelector('.modal-content');
    
    modalContent.innerHTML = `
        <div class="modal-header">
            <h2>${assignment.title} - Submissions</h2>
            <button class="close-btn" onclick="document.getElementById('submissionsModal').style.display='none'">&times;</button>
        </div>
        <div class="modal-body">
            <p><strong>Class:</strong> ${classData ? classData.name : 'Unknown'}</p>
            <p><strong>Due Date:</strong> ${helpers.formatDate(assignment.dueDate)}</p>
            <p><strong>Points:</strong> ${assignment.points}</p>
            
            <h3>Student Submissions</h3>
            <div class="submissions-list">
                ${enrollments.map(enrollment => {
                    const student = allUsers.find(u => u.id === enrollment.studentId);
                    const submission = submissions.find(s => s.studentId === enrollment.studentId);
                    return `
                        <div class="submission-item">
                            <div class="submission-header">
                                <strong>${student ? student.name : 'Unknown'}</strong>
                                <span class="status-badge ${submission ? 'submitted' : 'pending'}">
                                    ${submission ? 'Submitted' : 'Not Submitted'}
                                </span>
                            </div>
                            ${submission ? `
                                <div class="submission-content">
                                    <p>${submission.submissionText}</p>
                                    <p class="submission-date">Submitted: ${helpers.formatDateTime(submission.submittedAt)}</p>
                                    <div class="grading-section">
                                        <input type="number" id="grade-${submission.id}" placeholder="Grade" 
                                               value="${submission.grade || ''}" min="0" max="${assignment.points}">
                                        <textarea id="feedback-${submission.id}" placeholder="Feedback">${submission.feedback || ''}</textarea>
                                        <button class="btn-primary" onclick="gradeSubmission('${assignment.id}', '${submission.id}', ${assignment.points})">Grade</button>
                                    </div>
                                </div>
                            ` : '<p class="no-submission">No submission yet</p>'}
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;
    modal.style.display = 'flex';
}

function gradeSubmission(assignmentId, submissionId, maxPoints) {
    const grade = parseFloat(document.getElementById(`grade-${submissionId}`).value);
    const feedback = document.getElementById(`feedback-${submissionId}`).value.trim();

    if (grade === '' || isNaN(grade) || grade < 0 || grade > maxPoints) {
        helpers.showNotification(`Please enter a valid grade between 0 and ${maxPoints}`, 'error');
        return;
    }

    const assignment = dataService.getAssignments().find(a => a.id === assignmentId);
    const submission = assignment.submissions.find(s => s.id === submissionId);
    
    if (submission) {
        dataService.gradeAssignment(assignmentId, submission.studentId, grade, feedback);
        helpers.showNotification('Grade submitted successfully!', 'success');
        viewAssignmentSubmissions(assignmentId);
    }
}

function renderAssignmentSubmissionsModal() {
    return `
        <div id="submissionsModal" class="modal" onclick="event.target.id === 'submissionsModal' && (this.style.display='none')">
            <div class="modal-content"></div>
        </div>
    `;
}


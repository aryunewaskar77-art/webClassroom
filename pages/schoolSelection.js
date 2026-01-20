// School Selection Page
function renderSchoolSelection() {
    const app = document.getElementById('app');
    const schools = authService.getSchools();
    
    app.innerHTML = `
        <div class="container">
            <div class="school-selection-card">
                <div class="logo-section">
                    <h1>📚 Learning Management System</h1>
                    <p>Select your school to continue</p>
                </div>
                
                <div class="school-list">
                    ${schools.map(school => `
                        <div class="school-card" onclick="selectSchool('${school.id}')">
                            <div class="school-icon">🏫</div>
                            <div class="school-info">
                                <h3>${school.name}</h3>
                                <p>Code: ${school.code}</p>
                            </div>
                            <div class="school-arrow">→</div>
                        </div>
                    `).join('')}
                </div>

                <div class="divider">
                    <span>OR</span>
                </div>

                <button class="btn-secondary" onclick="showAddSchoolForm()">
                    + Add New School
                </button>

                <div id="addSchoolForm" class="add-school-form" style="display: none;">
                    <h3>Add New School</h3>
                    <input type="text" id="newSchoolName" placeholder="School Name" required>
                    <input type="text" id="newSchoolCode" placeholder="School Code (e.g., XYZ)" required>
                    <div class="form-actions">
                        <button class="btn-primary" onclick="addNewSchool()">Add School</button>
                        <button class="btn-secondary" onclick="hideAddSchoolForm()">Cancel</button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function selectSchool(schoolId) {
    localStorage.setItem('selectedSchoolId', schoolId);
    router.navigate('/auth');
}

function showAddSchoolForm() {
    document.getElementById('addSchoolForm').style.display = 'block';
}

function hideAddSchoolForm() {
    document.getElementById('addSchoolForm').style.display = 'none';
    document.getElementById('newSchoolName').value = '';
    document.getElementById('newSchoolCode').value = '';
}

function addNewSchool() {
    const name = document.getElementById('newSchoolName').value.trim();
    const code = document.getElementById('newSchoolCode').value.trim();

    if (!name || !code) {
        helpers.showNotification('Please fill in all fields', 'error');
        return;
    }

    const newSchool = authService.addSchool(name, code);
    helpers.showNotification('School added successfully!', 'success');
    hideAddSchoolForm();
    renderSchoolSelection();
}


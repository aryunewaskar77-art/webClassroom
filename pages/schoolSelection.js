// School Selection Page
function renderSchoolSelection() {
    try {
        const app = document.getElementById('app');
        if (!app) {
            console.error('App element not found in renderSchoolSelection');
            return;
        }

        if (!authService) {
            console.error('AuthService not available');
            app.innerHTML = '<div class="container"><p>Error: Services not loaded</p></div>';
            return;
        }

        const schools = authService.getSchools();

        app.innerHTML = `
        <div class="container">
            <div class="school-selection-card">
                <div class="logo-section">
                    <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 24px;">
                        <img src="assets/logo.png" alt="Google Classroom" style="width: 48px; height: 48px; margin-right: 16px;">
                        <h1 style="color: #5f6368; font-size: 32px; font-weight: 400; margin: 0;">Classroom</h1>
                    </div>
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

                <div class="add-school-form">
                    <h3>Register Your School</h3>
                    <p style="color: var(--text-secondary); margin-bottom: 20px;">Enter your school name or code to register</p>
                    <div class="form-group">
                        <label>School Name</label>
                        <input type="text" id="newSchoolName" placeholder="Enter your school name" required>
                    </div>
                    <div class="form-group">
                        <label>School Code (Optional)</label>
                        <input type="text" id="newSchoolCode" placeholder="e.g., XYZ (will be auto-generated if empty)">
                    </div>
                    <button class="btn-primary" onclick="addNewSchool()" style="width: 100%;">Register School</button>
                </div>
            </div>
        </div>
    `;
    } catch (error) {
        console.error('Error rendering school selection:', error);
        const app = document.getElementById('app');
        if (app) {
            app.innerHTML = `
                <div class="container">
                    <div style="padding: 40px; text-align: center;">
                        <h2>Error Loading Page</h2>
                        <p>${error.message}</p>
                    </div>
                </div>
            `;
        }
    }
}

function selectSchool(schoolId) {
    localStorage.setItem('selectedSchoolId', schoolId);
    router.navigate('/auth');
}

function addNewSchool() {
    const name = document.getElementById('newSchoolName').value.trim();
    let code = document.getElementById('newSchoolCode').value.trim();

    if (!name) {
        helpers.showNotification('Please enter your school name', 'error');
        return;
    }

    // Auto-generate code if not provided
    if (!code) {
        code = name.substring(0, 3).toUpperCase().replace(/\s+/g, '');
        if (code.length < 3) {
            code = name.replace(/\s+/g, '').substring(0, 3).toUpperCase();
        }
    }

    const newSchool = authService.addSchool(name, code);
    helpers.showNotification('School registered successfully!', 'success');
    document.getElementById('newSchoolName').value = '';
    document.getElementById('newSchoolCode').value = '';

    // Auto-select the newly registered school
    setTimeout(() => {
        selectSchool(newSchool.id);
    }, 500);
}


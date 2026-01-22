
// Data Service for managing classes, assignments, etc.
class DataService {
    constructor() {
        this.apiUrl = 'http://localhost:5001/api';
    }

    getHeaders() {
        const token = localStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    }

    // Classes Management
    async getClasses(schoolId) {
        const response = await fetch(`${this.apiUrl}/classrooms`, {
            headers: this.getHeaders()
        });
        const data = await response.json();
        return data.data || [];
    }

    async createClass(className, teacherId, schoolId, subject, description) {
        const response = await fetch(`${this.apiUrl}/classrooms`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify({ name: className, teacher: teacherId, subject, description })
        });
        const data = await response.json();
        return data.data;
    }

    async getClassById(classId) {
        const response = await fetch(`${this.apiUrl}/classrooms/${classId}`, {
            headers: this.getHeaders()
        });
        const data = await response.json();
        return data.data;
    }

    async updateClass(classId, updates) {
        const response = await fetch(`${this.apiUrl}/classrooms/${classId}`, {
            method: 'PUT',
            headers: this.getHeaders(),
            body: JSON.stringify(updates)
        });
        const data = await response.json();
        return data.data;
    }

    async deleteClass(classId) {
        const response = await fetch(`${this.apiUrl}/classrooms/${classId}`, {
            method: 'DELETE',
            headers: this.getHeaders()
        });
        const data = await response.json();
        return data.success;
    }

    // Assignments Management
    async getAssignments(classId = null) {
        let url = `${this.apiUrl}/assignments`;
        if (classId) {
            url = `${this.apiUrl}/assignments/classroom/${classId}`;
        }
        const response = await fetch(url, {
            headers: this.getHeaders()
        });
        const data = await response.json();
        return data.data || [];
    }

    async createAssignment(classId, title, description, dueDate, points) {
        const response = await fetch(`${this.apiUrl}/assignments`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify({ classroom: classId, title, description, dueDate, points })
        });
        const data = await response.json();
        return data.data;
    }

    // Submissions
    async getSubmissions(assignmentId) {
        const response = await fetch(`${this.apiUrl}/submissions/assignment/${assignmentId}`, {
            headers: this.getHeaders()
        });
        const data = await response.json();
        return data.data || [];
    }

    async submitAssignment(assignmentId, studentId, submissionText, attachments = []) {
        const response = await fetch(`${this.apiUrl}/submissions`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify({ assignment: assignmentId, content: submissionText, attachments })
        });
        const data = await response.json();
        return data.data;
    }

    async gradeAssignment(submissionId, grade, feedback) {
        const response = await fetch(`${this.apiUrl}/submissions/${submissionId}/grade`, {
            method: 'PUT',
            headers: this.getHeaders(),
            body: JSON.stringify({ grade, feedback })
        });
        const data = await response.json();
        return data.data;
    }

    // Schedule Management
    async getSchedule(classroomId) {
        const response = await fetch(`${this.apiUrl}/schedules/${classroomId}`, {
            headers: this.getHeaders()
        });
        const data = await response.json();
        return data.data;
    }

    async updateSchedule(classroomId, scheduleData) {
        const response = await fetch(`${this.apiUrl}/schedules/${classroomId}`, {
            method: 'PUT',
            headers: this.getHeaders(),
            body: JSON.stringify(scheduleData)
        });
        const data = await response.json();
        return data.data;
    }


    // Materials Management
    async getMaterials(classId) {
        const response = await fetch(`${this.apiUrl}/materials/classroom/${classId}`, {
            headers: this.getHeaders()
        });
        const data = await response.json();
        return data.data || [];
    }

    async createMaterial(classId, title, content, attachments = []) {
        const response = await fetch(`${this.apiUrl}/materials`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify({ classroom: classId, title, content, attachments })
        });
        const data = await response.json();
        return data.data;
    }

    // Announcements Management
    async getAnnouncements(schoolId, classId) {
        const response = await fetch(`${this.apiUrl}/announcements/classroom/${classId}`, {
            headers: this.getHeaders()
        });
        const data = await response.json();
        return data.data || [];
    }

    async createAnnouncement(schoolId, classId, title, content, authorId, authorRole) {
        const response = await fetch(`${this.apiUrl}/announcements`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify({ classroom: classId, title, content })
        });
        const data = await response.json();
        return data.data;
    }


    // Enrollment / Students in Class
    async getStudentsInClass(classId) {
        const classroom = await this.getClassById(classId);
        if (!classroom || !classroom.students) return [];
        return classroom.students.map(id => ({ studentId: id }));
    }

    async enrollStudent(classCode) {
        const response = await fetch(`${this.apiUrl}/classrooms/join`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify({ classCode })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to join class');
        return data.data;
    }

    async getEnrolledClasses() {
        // Backend's getClasses already returns only enrolled classes for students
        return await this.getClasses();
    }
}

const dataService = new DataService();


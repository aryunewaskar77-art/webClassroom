// Data Service for managing classes, assignments, etc.
class DataService {
    constructor() {
        this.init();
    }

    init() {
        // Initialize data structures
        if (!localStorage.getItem('classes')) {
            localStorage.setItem('classes', JSON.stringify([]));
        }
        if (!localStorage.getItem('assignments')) {
            localStorage.setItem('assignments', JSON.stringify([]));
        }
        if (!localStorage.getItem('enrollments')) {
            localStorage.setItem('enrollments', JSON.stringify([]));
        }
        if (!localStorage.getItem('announcements')) {
            localStorage.setItem('announcements', JSON.stringify([]));
        }
    }

    // Classes Management
    getClasses(schoolId) {
        const classes = JSON.parse(localStorage.getItem('classes') || '[]');
        return classes.filter(c => c.schoolId === schoolId);
    }

    createClass(className, teacherId, schoolId, subject, description) {
        const classes = JSON.parse(localStorage.getItem('classes') || '[]');
        const newClass = {
            id: Date.now().toString(),
            name: className,
            teacherId: teacherId,
            schoolId: schoolId,
            subject: subject,
            description: description,
            createdAt: new Date().toISOString()
        };
        classes.push(newClass);
        localStorage.setItem('classes', JSON.stringify(classes));
        return newClass;
    }

    getClassById(classId) {
        const classes = JSON.parse(localStorage.getItem('classes') || '[]');
        return classes.find(c => c.id === classId);
    }

    // Assignments Management
    getAssignments(classId = null) {
        const assignments = JSON.parse(localStorage.getItem('assignments') || '[]');
        if (classId) {
            return assignments.filter(a => a.classId === classId);
        }
        return assignments;
    }

    createAssignment(classId, title, description, dueDate, points) {
        const assignments = JSON.parse(localStorage.getItem('assignments') || '[]');
        const newAssignment = {
            id: Date.now().toString(),
            classId: classId,
            title: title,
            description: description,
            dueDate: dueDate,
            points: points,
            createdAt: new Date().toISOString(),
            submissions: []
        };
        assignments.push(newAssignment);
        localStorage.setItem('assignments', JSON.stringify(assignments));
        return newAssignment;
    }

    // Enrollments
    enrollStudent(classId, studentId) {
        const enrollments = JSON.parse(localStorage.getItem('enrollments') || '[]');
        if (enrollments.find(e => e.classId === classId && e.studentId === studentId)) {
            return null; // Already enrolled
        }
        const enrollment = {
            id: Date.now().toString(),
            classId: classId,
            studentId: studentId,
            enrolledAt: new Date().toISOString()
        };
        enrollments.push(enrollment);
        localStorage.setItem('enrollments', JSON.stringify(enrollments));
        return enrollment;
    }

    getEnrolledClasses(studentId) {
        const enrollments = JSON.parse(localStorage.getItem('enrollments') || '[]');
        const studentEnrollments = enrollments.filter(e => e.studentId === studentId);
        return studentEnrollments.map(e => {
            const classData = this.getClassById(e.classId);
            return { ...e, class: classData };
        });
    }

    getStudentsInClass(classId) {
        const enrollments = JSON.parse(localStorage.getItem('enrollments') || '[]');
        return enrollments.filter(e => e.classId === classId);
    }

    // Announcements
    createAnnouncement(schoolId, classId, title, content, authorId, authorRole) {
        const announcements = JSON.parse(localStorage.getItem('announcements') || '[]');
        const announcement = {
            id: Date.now().toString(),
            schoolId: schoolId,
            classId: classId,
            title: title,
            content: content,
            authorId: authorId,
            authorRole: authorRole,
            createdAt: new Date().toISOString()
        };
        announcements.push(announcement);
        localStorage.setItem('announcements', JSON.stringify(announcements));
        return announcement;
    }

    getAnnouncements(schoolId, classId = null) {
        const announcements = JSON.parse(localStorage.getItem('announcements') || '[]');
        let filtered = announcements.filter(a => a.schoolId === schoolId);
        if (classId) {
            filtered = filtered.filter(a => a.classId === classId || !a.classId);
        }
        return filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    // Submissions
    submitAssignment(assignmentId, studentId, submissionText, attachments = []) {
        const assignments = JSON.parse(localStorage.getItem('assignments') || '[]');
        const assignment = assignments.find(a => a.id === assignmentId);
        if (!assignment) return null;

        const submission = {
            id: Date.now().toString(),
            studentId: studentId,
            submissionText: submissionText,
            attachments: attachments,
            submittedAt: new Date().toISOString(),
            grade: null,
            feedback: null
        };

        assignment.submissions = assignment.submissions || [];
        const existingIndex = assignment.submissions.findIndex(s => s.studentId === studentId);
        if (existingIndex >= 0) {
            assignment.submissions[existingIndex] = submission;
        } else {
            assignment.submissions.push(submission);
        }

        localStorage.setItem('assignments', JSON.stringify(assignments));
        return submission;
    }

    gradeAssignment(assignmentId, studentId, grade, feedback) {
        const assignments = JSON.parse(localStorage.getItem('assignments') || '[]');
        const assignment = assignments.find(a => a.id === assignmentId);
        if (!assignment) return null;

        const submission = assignment.submissions.find(s => s.studentId === studentId);
        if (submission) {
            submission.grade = grade;
            submission.feedback = feedback;
            localStorage.setItem('assignments', JSON.stringify(assignments));
            return submission;
        }
        return null;
    }
}

const dataService = new DataService();


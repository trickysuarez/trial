/**
 * DB Module - Handlers for Local Storage Database for SMK Electronics
 */

const DB_KEYS = {
    INQUIRIES: 'smk_inquiries',
    APPLICATIONS: 'smk_applications',
    SETTINGS: 'smk_settings'
};

// Safe LocalStorage Wrapper to prevent SecurityErrors when running from file:// protocol
const safeStorage = {
    _data: {},
    getItem(key) {
        try {
            return localStorage.getItem(key);
        } catch (e) {
            console.warn('localStorage access is restricted. Using in-memory fallback.', e);
            return this._data[key] || null;
        }
    },
    setItem(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (e) {
            console.warn('localStorage access is restricted. Using in-memory fallback.', e);
            this._data[key] = String(value);
        }
    },
    removeItem(key) {
        try {
            localStorage.removeItem(key);
        } catch (e) {
            delete this._data[key];
        }
    }
};

// Initial Mock Seed Data
const MOCK_INQUIRIES = [
    {
        id: 'inq_1717382400000',
        name: 'Juan Dela Cruz',
        companyName: 'JDC Tech Solutions',
        email: 'juan.delacruz@jdctech.com.ph',
        phone: '0917-123-4567',
        subject: 'Inquiry on Custom RF Modules Manufacturing',
        message: 'Good day! We are looking for a local manufacturing partner in the Philippines for our upcoming RF transceiver board. We need about 5,000 units for our initial run. Do you have high-frequency testing capabilities in your Cavite facility?',
        date: '2026-06-01T14:30:00.000Z',
        status: 'Unread'
    },
    {
        id: 'inq_1717382500000',
        name: 'Maria Santos',
        companyName: 'Apex Medical Systems',
        email: 'msantos@apexmed.com',
        phone: '0918-987-6543',
        subject: 'EMS Partnership for SMT Assembly',
        message: 'Dear SMK Sales Team, we would like to request an audit of your SMT production lines for a medical control board assembly. Please let us know the available dates for this month. Thank you.',
        date: '2026-06-02T09:15:00.000Z',
        status: 'Read'
    }
];

const MOCK_APPLICATIONS = [
    {
        id: 'app_1717382600000',
        name: 'Carlos Yulo',
        email: 'carlos.yulo@gmail.com',
        phone: '0905-111-2222',
        position: 'Quality Assurance Engineer',
        message: 'I have 4 years of experience as a QA Engineer in semiconductor and electronics assembly. I am certified in IPC-A-610 and familiar with ISO 9001 and ISO 14001 standards.',
        resumeName: 'carlos_yulo_resume.pdf',
        resumeSize: '1.2 MB',
        date: '2026-06-01T10:00:00.000Z',
        status: 'Pending'
    },
    {
        id: 'app_1717382700000',
        name: 'Samantha Bernardo',
        email: 'samantha.b@outlook.com',
        phone: '0922-333-4444',
        position: 'SMT Operator',
        message: 'Experienced SMT machine operator skilled in Fuji and Yamaha pick-and-place systems. Willing to work in shifting schedules at Cavite Economic Zone.',
        resumeName: 'samantha_bernardo_cv.docx',
        resumeSize: '850 KB',
        date: '2026-06-02T16:45:00.000Z',
        status: 'Reviewed'
    }
];

// Initialize DB if empty
function initDatabase() {
    if (!safeStorage.getItem(DB_KEYS.INQUIRIES)) {
        safeStorage.setItem(DB_KEYS.INQUIRIES, JSON.stringify(MOCK_INQUIRIES));
    }
    if (!safeStorage.getItem(DB_KEYS.APPLICATIONS)) {
        safeStorage.setItem(DB_KEYS.APPLICATIONS, JSON.stringify(MOCK_APPLICATIONS));
    }
}

// Inquiries API
function getInquiries() {
    initDatabase();
    return JSON.parse(safeStorage.getItem(DB_KEYS.INQUIRIES)) || [];
}

function addInquiry(inquiry) {
    initDatabase();
    const inquiries = getInquiries();
    const newInquiry = {
        id: 'inq_' + Date.now(),
        date: new Date().toISOString(),
        status: 'Unread',
        ...inquiry
    };
    inquiries.unshift(newInquiry); // Add to the top
    safeStorage.setItem(DB_KEYS.INQUIRIES, JSON.stringify(inquiries));
    return newInquiry;
}

function updateInquiryStatus(id, status) {
    const inquiries = getInquiries();
    const updated = inquiries.map(inq => {
        if (inq.id === id) {
            return { ...inq, status };
        }
        return inq;
    });
    safeStorage.setItem(DB_KEYS.INQUIRIES, JSON.stringify(updated));
}

function deleteInquiry(id) {
    const inquiries = getInquiries();
    const filtered = inquiries.filter(inq => inq.id !== id);
    safeStorage.setItem(DB_KEYS.INQUIRIES, JSON.stringify(filtered));
    return filtered;
}

// Applications API
function getApplications() {
    initDatabase();
    return JSON.parse(safeStorage.getItem(DB_KEYS.APPLICATIONS)) || [];
}

function addApplication(app) {
    initDatabase();
    const apps = getApplications();
    const newApp = {
        id: 'app_' + Date.now(),
        date: new Date().toISOString(),
        status: 'Pending',
        ...app
    };
    apps.unshift(newApp);
    safeStorage.setItem(DB_KEYS.APPLICATIONS, JSON.stringify(apps));
    return newApp;
}

// Update application reviewed statuses
function updateApplicationStatus(id, status) {
    const apps = getApplications();
    const updated = apps.map(app => {
        if (app.id === id) {
            return { ...app, status };
        }
        return app;
    });
    safeStorage.setItem(DB_KEYS.APPLICATIONS, JSON.stringify(updated));
}

function deleteApplication(id) {
    const apps = getApplications();
    const filtered = apps.filter(app => app.id !== id);
    safeStorage.setItem(DB_KEYS.APPLICATIONS, JSON.stringify(filtered));
    return filtered;
}

// Export functions to window namespace
window.SMK_DB = {
    getInquiries,
    addInquiry,
    updateInquiryStatus,
    deleteInquiry,
    getApplications,
    addApplication,
    updateApplicationStatus,
    deleteApplication
};

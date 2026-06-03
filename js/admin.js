/**
 * Admin Dashboard Logic for SMK Electronics
 * File: js/admin.js
 */

document.addEventListener('DOMContentLoaded', () => {
    // Check if database functions are available
    if (!window.SMK_DB) {
        console.error('SMK Database module not found!');
        return;
    }

    // Safe SessionStorage Wrapper to prevent SecurityErrors when running from file:// protocol
    const safeSessionStorage = {
        _data: {},
        getItem(key) {
            try {
                return sessionStorage.getItem(key);
            } catch (e) {
                console.warn('sessionStorage access is restricted. Using in-memory fallback.', e);
                return this._data[key] || null;
            }
        },
        setItem(key, value) {
            try {
                sessionStorage.setItem(key, value);
            } catch (e) {
                console.warn('sessionStorage access is restricted. Using in-memory fallback.', e);
                this._data[key] = String(value);
            }
        },
        removeItem(key) {
            try {
                sessionStorage.removeItem(key);
            } catch (e) {
                delete this._data[key];
            }
        }
    };

    let activeTab = 'inquiries'; // 'inquiries' or 'applications'
    let searchQuery = '';

    // Auth Elements
    const loginSection = document.getElementById('loginSection');
    const adminDashboard = document.getElementById('adminDashboard');
    const loginForm = document.getElementById('loginForm');
    const loginErrorBanner = document.getElementById('loginErrorBanner');
    const adminLogoutBtn = document.getElementById('adminLogoutBtn');

    // Elements
    const tabInquiries = document.getElementById('tabInquiries');
    const tabApplications = document.getElementById('tabApplications');
    const metricTotalInq = document.getElementById('metricTotalInquiries');
    const metricUnreadInq = document.getElementById('metricUnreadInquiries');
    const metricTotalApp = document.getElementById('metricTotalApplications');
    const metricPendingApp = document.getElementById('metricPendingApplications');
    
    const searchInput = document.getElementById('adminSearch');
    const exportBtn = document.getElementById('adminExport');
    
    const tableHeaderRow = document.getElementById('tableHeaderRow');
    const tableBody = document.getElementById('tableBody');
    
    // Modal Elements
    const detailsModal = document.getElementById('detailsModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalContent = document.getElementById('modalDetailsGrid');
    const modalClose = document.getElementById('modalClose');

    // Authentication Guard Logic
    function checkAuthentication() {
        const isAuth = safeSessionStorage.getItem('smk_admin_auth') === 'true';
        if (isAuth) {
            if (loginSection) loginSection.style.display = 'none';
            if (adminDashboard) adminDashboard.style.display = 'block';
            updateMetrics();
            renderTable();
        } else {
            if (loginSection) loginSection.style.display = 'flex';
            if (adminDashboard) adminDashboard.style.display = 'none';
        }
    }

    // 1. Authenticate & Setup Initials
    checkAuthentication();

    // Login Form Submission
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            try {
                const userEl = document.getElementById('loginUser');
                const passEl = document.getElementById('loginPass');
                
                if (!userEl || !passEl) {
                    throw new Error('Username or Password input element not found in DOM.');
                }
                
                const user = userEl.value.trim();
                const pass = passEl.value.trim();

                console.log('Admin login attempt: username="' + user + '"');

                if (user.toLowerCase() === 'admin' && pass === 'admin') {
                    safeSessionStorage.setItem('smk_admin_auth', 'true');
                    if (loginErrorBanner) loginErrorBanner.style.display = 'none';
                    checkAuthentication();
                    if (window.logAnalyticsEvent) window.logAnalyticsEvent('admin_login_success');
                } else {
                    if (loginErrorBanner) loginErrorBanner.style.display = 'block';
                    if (window.logAnalyticsEvent) window.logAnalyticsEvent('admin_login_failed', { username: user });
                }
            } catch (err) {
                console.error('Login submit error:', err);
                alert('System Error during login validation:\n' + err.message + '\n\nPlease check console logs for stack trace.');
            }
        });
    }

    // Logout Action
    if (adminLogoutBtn) {
        adminLogoutBtn.addEventListener('click', () => {
            safeSessionStorage.removeItem('smk_admin_auth');
            if (loginForm) loginForm.reset();
            checkAuthentication();
            if (window.logAnalyticsEvent) window.logAnalyticsEvent('admin_logout');
        });
    }

    // 2. Tab Toggles
    if (tabInquiries && tabApplications) {
        tabInquiries.addEventListener('click', () => {
            activeTab = 'inquiries';
            tabInquiries.classList.add('active');
            tabApplications.classList.remove('active');
            searchInput.value = '';
            searchQuery = '';
            renderTable();
        });

        tabApplications.addEventListener('click', () => {
            activeTab = 'applications';
            tabApplications.classList.add('active');
            tabInquiries.classList.remove('active');
            searchInput.value = '';
            searchQuery = '';
            renderTable();
        });
    }

    // 3. Search Handler
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase().trim();
            renderTable();
        });
    }

    // 4. Modal Close Handlers
    if (modalClose) {
        modalClose.addEventListener('click', () => {
            detailsModal.classList.remove('open');
        });
    }
    window.addEventListener('click', (e) => {
        if (e.target === detailsModal) {
            detailsModal.classList.remove('open');
        }
    });

    // 5. Excel Export Handler
    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            exportToCSV();
        });
    }

    // --- Core Functions ---

    function updateMetrics() {
        const inquiries = window.SMK_DB.getInquiries();
        const applications = window.SMK_DB.getApplications();

        const unreadCount = inquiries.filter(inq => inq.status === 'Unread').length;
        const pendingCount = applications.filter(app => app.status === 'Pending').length;

        if (metricTotalInq) metricTotalInq.textContent = inquiries.length;
        if (metricUnreadInq) metricUnreadInq.textContent = unreadCount;
        if (metricTotalApp) metricTotalApp.textContent = applications.length;
        if (metricPendingApp) metricPendingApp.textContent = pendingCount;
    }

    function renderTable() {
        tableBody.innerHTML = '';
        
        if (activeTab === 'inquiries') {
            // Render Inquiry Headers
            tableHeaderRow.innerHTML = `
                <th>Date</th>
                <th>Sender Name</th>
                <th>Company</th>
                <th>Subject</th>
                <th>Status</th>
                <th>Actions</th>
            `;

            let inquiries = window.SMK_DB.getInquiries();
            
            // Apply Search
            if (searchQuery) {
                inquiries = inquiries.filter(inq => 
                    inq.name.toLowerCase().includes(searchQuery) ||
                    (inq.companyName && inq.companyName.toLowerCase().includes(searchQuery)) ||
                    inq.email.toLowerCase().includes(searchQuery) ||
                    inq.subject.toLowerCase().includes(searchQuery)
                );
            }

            if (inquiries.length === 0) {
                renderEmptyState('No inquiries found.');
                return;
            }

            inquiries.forEach(inq => {
                const tr = document.createElement('tr');
                const dateStr = new Date(inq.date).toLocaleDateString('en-PH', {
                    month: 'short', day: 'numeric', year: 'numeric'
                });
                
                tr.innerHTML = `
                    <td>${dateStr}</td>
                    <td><strong>${escapeHTML(inq.name)}</strong><br><small style="color:var(--text-muted)">${escapeHTML(inq.email)}</small></td>
                    <td>${escapeHTML(inq.companyName || 'N/A')}</td>
                    <td>${escapeHTML(inq.subject)}</td>
                    <td><span class="badge-status ${inq.status.toLowerCase()}">${inq.status}</span></td>
                    <td>
                        <div class="action-btn-group">
                            <button class="action-btn btn-view" data-id="${inq.id}">View</button>
                            <button class="action-btn btn-delete" data-id="${inq.id}">Delete</button>
                        </div>
                    </td>
                `;

                // Bind Row Buttons
                tr.querySelector('.btn-view').addEventListener('click', () => openInquiryDetails(inq.id));
                tr.querySelector('.btn-delete').addEventListener('click', () => deleteInquiryRow(inq.id));

                tableBody.appendChild(tr);
            });

        } else {
            // Render Applications Headers
            tableHeaderRow.innerHTML = `
                <th>Date</th>
                <th>Applicant</th>
                <th>Position</th>
                <th>Resume / CV</th>
                <th>Status</th>
                <th>Actions</th>
            `;

            let applications = window.SMK_DB.getApplications();

            // Apply Search
            if (searchQuery) {
                applications = applications.filter(app => 
                    app.name.toLowerCase().includes(searchQuery) ||
                    app.email.toLowerCase().includes(searchQuery) ||
                    app.position.toLowerCase().includes(searchQuery)
                );
            }

            if (applications.length === 0) {
                renderEmptyState('No job applications found.');
                return;
            }

            applications.forEach(app => {
                const tr = document.createElement('tr');
                const dateStr = new Date(app.date).toLocaleDateString('en-PH', {
                    month: 'short', day: 'numeric', year: 'numeric'
                });
                
                tr.innerHTML = `
                    <td>${dateStr}</td>
                    <td><strong>${escapeHTML(app.name)}</strong><br><small style="color:var(--text-muted)">${escapeHTML(app.email)}</small></td>
                    <td>${escapeHTML(app.position)}</td>
                    <td><span style="color: #ff3b30; font-weight: 600;">📄</span> <a href="#" class="resume-download-mock" data-name="${escapeHTML(app.resumeName)}">${escapeHTML(app.resumeName)}</a><br><small style="color:var(--text-muted)">(${app.resumeSize})</small></td>
                    <td><span class="badge-status ${app.status.toLowerCase()}">${app.status}</span></td>
                    <td>
                        <div class="action-btn-group">
                            <button class="action-btn btn-view" data-id="${app.id}">View</button>
                            <button class="action-btn btn-delete" data-id="${app.id}">Delete</button>
                        </div>
                    </td>
                `;

                // Bind Row Buttons
                tr.querySelector('.btn-view').addEventListener('click', () => openApplicationDetails(app.id));
                tr.querySelector('.btn-delete').addEventListener('click', () => deleteApplicationRow(app.id));
                tr.querySelector('.resume-download-mock').addEventListener('click', (e) => {
                    e.preventDefault();
                    alert(`Downloading simulated file: ${app.resumeName} (${app.resumeSize})`);
                });

                tableBody.appendChild(tr);
            });
        }
    }

    function renderEmptyState(message) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="${activeTab === 'inquiries' ? 6 : 6}">
                    <div class="admin-table-empty">
                        <span style="font-size:32px">📂</span>
                        <p style="margin-top:8px">${message}</p>
                    </div>
                </td>
            </tr>
        `;
    }

    function deleteInquiryRow(id) {
        if (confirm('Are you sure you want to delete this inquiry?')) {
            window.SMK_DB.deleteInquiry(id);
            updateMetrics();
            renderTable();
            if (window.logAnalyticsEvent) window.logAnalyticsEvent('admin_inquiry_deleted', { id });
        }
    }

    function deleteApplicationRow(id) {
        if (confirm('Are you sure you want to delete this job application?')) {
            window.SMK_DB.deleteApplication(id);
            updateMetrics();
            renderTable();
            if (window.logAnalyticsEvent) window.logAnalyticsEvent('admin_application_deleted', { id });
        }
    }

    function openInquiryDetails(id) {
        // Mark as Read
        window.SMK_DB.updateInquiryStatus(id, 'Read');
        updateMetrics();
        renderTable();

        const inquiries = window.SMK_DB.getInquiries();
        const inq = inquiries.find(item => item.id === id);
        if (!inq) return;

        modalTitle.textContent = 'Customer Inquiry Details';
        modalContent.innerHTML = `
            <div class="modal-details-label">Date Received</div>
            <div class="modal-details-val">${new Date(inq.date).toLocaleString()}</div>
            
            <div class="modal-details-label">Sender Name</div>
            <div class="modal-details-val">${escapeHTML(inq.name)}</div>
            
            <div class="modal-details-label">Company</div>
            <div class="modal-details-val">${escapeHTML(inq.companyName || 'N/A')}</div>
            
            <div class="modal-details-label">Email Address</div>
            <div class="modal-details-val"><a href="mailto:${inq.email}">${escapeHTML(inq.email)}</a></div>
            
            <div class="modal-details-label">Phone Number</div>
            <div class="modal-details-val">${escapeHTML(inq.phone || 'N/A')}</div>
            
            <div class="modal-details-label">Subject</div>
            <div class="modal-details-val" style="font-weight: 700;">${escapeHTML(inq.subject)}</div>
            
            <div class="modal-details-label">Message Content</div>
            <div class="modal-details-msg">${escapeHTML(inq.message)}</div>
        `;

        detailsModal.classList.add('open');
    }

    function openApplicationDetails(id) {
        // Mark as Reviewed
        window.SMK_DB.updateApplicationStatus(id, 'Reviewed');
        updateMetrics();
        renderTable();

        const applications = window.SMK_DB.getApplications();
        const app = applications.find(item => item.id === id);
        if (!app) return;

        modalTitle.textContent = 'Job Application Details';
        modalContent.innerHTML = `
            <div class="modal-details-label">Date Applied</div>
            <div class="modal-details-val">${new Date(app.date).toLocaleString()}</div>
            
            <div class="modal-details-label">Applicant Name</div>
            <div class="modal-details-val">${escapeHTML(app.name)}</div>
            
            <div class="modal-details-label">Position Applied</div>
            <div class="modal-details-val" style="font-weight:700">${escapeHTML(app.position)}</div>
            
            <div class="modal-details-label">Email Address</div>
            <div class="modal-details-val"><a href="mailto:${app.email}">${escapeHTML(app.email)}</a></div>
            
            <div class="modal-details-label">Contact Number</div>
            <div class="modal-details-val">${escapeHTML(app.phone)}</div>
            
            <div class="modal-details-label">Resume Attached</div>
            <div class="modal-details-val">
                <a href="#" class="modal-resume-link" id="modalResumeDl">
                    <span>📄</span> ${escapeHTML(app.resumeName)} (${app.resumeSize})
                </a>
            </div>
            
            <div class="modal-details-label">Cover Letter</div>
            <div class="modal-details-msg">${escapeHTML(app.message || 'No cover letter provided.')}</div>
        `;

        // Bind download helper inside modal
        document.getElementById('modalResumeDl').addEventListener('click', (e) => {
            e.preventDefault();
            alert(`Downloading simulated file: ${app.resumeName}`);
        });

        detailsModal.classList.add('open');
    }

    // 6. Export data to standard Excel-compatible CSV file
    function exportToCSV() {
        let csvContent = '\uFEFF'; // Add UTF-8 BOM so Excel opens it with correct encoding
        let filename = '';

        if (activeTab === 'inquiries') {
            filename = 'SMK_Inquiries_' + new Date().toISOString().slice(0, 10) + '.csv';
            // Headers
            csvContent += 'Date,Name,Email,Company,Phone,Subject,Message,Status\r\n';
            
            const inquiries = window.SMK_DB.getInquiries();
            inquiries.forEach(inq => {
                const row = [
                    new Date(inq.date).toLocaleString(),
                    inq.name,
                    inq.email,
                    inq.companyName || '',
                    inq.phone || '',
                    inq.subject,
                    inq.message.replace(/\r?\n/g, ' '), // replace line breaks with spaces
                    inq.status
                ];
                // Quote items and join
                const csvRow = row.map(val => `"${val.replace(/"/g, '""')}"`).join(',');
                csvContent += csvRow + '\r\n';
            });
        } else {
            filename = 'SMK_Applicants_' + new Date().toISOString().slice(0, 10) + '.csv';
            // Headers
            csvContent += 'Date,Name,Email,Phone,Position,Resume File,Resume Size,Message,Status\r\n';
            
            const applications = window.SMK_DB.getApplications();
            applications.forEach(app => {
                const row = [
                    new Date(app.date).toLocaleString(),
                    app.name,
                    app.email,
                    app.phone,
                    app.position,
                    app.resumeName,
                    app.resumeSize,
                    (app.message || '').replace(/\r?\n/g, ' '),
                    app.status
                ];
                // Quote items and join
                const csvRow = row.map(val => `"${val.replace(/"/g, '""')}"`).join(',');
                csvContent += csvRow + '\r\n';
            });
        }

        // Trigger file download in browser
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        if (navigator.msSaveBlob) { // IE 10+
            navigator.msSaveBlob(blob, filename);
        } else {
            const link = document.createElement('a');
            if (link.download !== undefined) {
                const url = URL.createObjectURL(blob);
                link.setAttribute('href', url);
                link.setAttribute('download', filename);
                link.style.visibility = 'hidden';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
        }
        if (window.logAnalyticsEvent) window.logAnalyticsEvent('admin_data_exported', { type: activeTab });
    }

    function escapeHTML(str) {
        if (!str) return '';
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
});

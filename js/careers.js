/**
 * Careers Page Logic for SMK Electronics
 * File: js/careers.js
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Position selection from cards
    const applyButtons = document.querySelectorAll('.btn-apply-job');
    const positionSelect = document.getElementById('position');
    const appFormSection = document.getElementById('application-form-section');

    applyButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const jobCard = e.target.closest('.job-card');
            const jobTitle = jobCard.querySelector('.job-title').textContent;
            
            // Highlight active job card
            document.querySelectorAll('.job-card').forEach(card => card.classList.remove('active'));
            jobCard.classList.add('active');

            // Set select value
            if (positionSelect) {
                positionSelect.value = jobTitle;
            }

            // Scroll to form smoothly
            if (appFormSection) {
                appFormSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // 2. Custom File Upload & Drag-and-Drop
    const dropzone = document.getElementById('resumeDropzone');
    const fileInput = document.getElementById('resumeUpload');
    const selectedBadge = document.getElementById('fileSelectedBadge');
    const selectedInfo = document.getElementById('fileSelectedInfo');
    const removeBtn = document.getElementById('fileRemoveBtn');
    
    let uploadedFileData = null; // Stores file metadata for DB & Simulator

    if (dropzone && fileInput) {
        // Drag events
        ['dragenter', 'dragover'].forEach(eventName => {
            dropzone.addEventListener(eventName, (e) => {
                e.preventDefault();
                dropzone.classList.add('dragover');
            }, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            dropzone.addEventListener(eventName, (e) => {
                e.preventDefault();
                dropzone.classList.remove('dragover');
            }, false);
        });

        // Drop event
        dropzone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            if (files.length) {
                handleFileSelection(files[0]);
            }
        });

        // File input click change
        fileInput.addEventListener('change', (e) => {
            if (fileInput.files.length) {
                handleFileSelection(fileInput.files[0]);
            }
        });

        // Remove selected file
        if (removeBtn) {
            removeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                clearFileSelection();
            });
        }
    }

    function handleFileSelection(file) {
        const allowedExtensions = /(\.pdf|\.doc|\.docx)$/i;
        const maxSize = 5 * 1024 * 1024; // 5 MB

        if (!allowedExtensions.exec(file.name)) {
            alert('Invalid file format. Please upload PDF, DOC, or DOCX files only.');
            clearFileSelection();
            return;
        }

        if (file.size > maxSize) {
            alert('File size exceeds the 5MB limit. Please upload a smaller file.');
            clearFileSelection();
            return;
        }

        // Format size
        const sizeKB = (file.size / 1024).toFixed(0);
        const sizeStr = sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`;

        // Save data URL or name
        uploadedFileData = {
            name: file.name,
            size: sizeStr,
            type: file.type
        };

        // Render badge
        if (selectedInfo && selectedBadge) {
            selectedInfo.innerHTML = `
                <span class="file-selected-icon">📄</span>
                <span>${file.name} (${sizeStr})</span>
            `;
            selectedBadge.classList.add('show');
            dropzone.style.display = 'none';
        }
    }

    function clearFileSelection() {
        uploadedFileData = null;
        if (fileInput) fileInput.value = '';
        if (selectedBadge) selectedBadge.classList.remove('show');
        if (dropzone) dropzone.style.display = 'flex';
    }

    // 3. Form Submission
    const careerForm = document.getElementById('careerForm');
    const formCard = document.getElementById('formCardContent');
    const successMsg = document.getElementById('careersSuccessMsg');

    if (careerForm) {
        careerForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Validate fields
            const name = document.getElementById('fullName').value.trim();
            const email = document.getElementById('email').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const position = document.getElementById('position').value;
            const message = document.getElementById('message').value.trim();

            if (!name || !email || !phone || !position) {
                alert('Please fill out all required fields.');
                return;
            }

            if (!uploadedFileData) {
                alert('Please upload your Resume/CV.');
                return;
            }

            // Save to LocalStorage Database
            const applicationRecord = {
                name,
                email,
                phone,
                position,
                message,
                resumeName: uploadedFileData.name,
                resumeSize: uploadedFileData.size
            };

            if (window.SMK_DB) {
                window.SMK_DB.addApplication(applicationRecord);
            }

            // Google Analytics Event
            if (window.logAnalyticsEvent) {
                window.logAnalyticsEvent('career_application_submitted', { position });
            }

            // Simulate SMTP email transmission
            if (window.EmailSimulator) {
                const mailBody = `
=========================================
EMPLOYMENT INQUIRY RECEIVED
=========================================
SMK Electronics (Phils.) Corporation
Career Portal Submission
Date: ${new Date().toLocaleString()}

APPLICANT PROFILE:
-----------------------------------------
Full Name       : ${name}
Email Address   : ${email}
Contact Number  : ${phone}
Position Applied: ${position}

COVER LETTER / MESSAGE:
-----------------------------------------
${message || 'No cover letter message provided.'}

ATTACHMENT:
-----------------------------------------
File: ${uploadedFileData.name}
Size: ${uploadedFileData.size}

-----------------------------------------
This message was auto-routed to: careers@smk.com.ph
                `.trim();

                window.EmailSimulator.sendMailMock({
                    from: email,
                    to: 'careers@smk.com.ph',
                    subject: `Job Application: ${position} - ${name}`,
                    body: mailBody,
                    attachment: uploadedFileData
                });
            }

            // Slide out form and show success message
            if (formCard && successMsg) {
                formCard.style.display = 'none';
                successMsg.style.display = 'block';
            }
        });
    }
});

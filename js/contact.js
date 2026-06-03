/**
 * Contact Us Page Logic for SMK Electronics
 * File: js/contact.js
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize reCAPTCHA Simulation
    const captchaContainerId = 'recaptchaContainer';
    let captchaAPI = null;
    let isCaptchaVerified = false;

    if (document.getElementById(captchaContainerId)) {
        captchaAPI = window.initReCaptchaMock(captchaContainerId, (status) => {
            isCaptchaVerified = status;
        });
    }

    // 2. Map Mock Controls Interactions
    const zoomInBtn = document.getElementById('zoomIn');
    const zoomOutBtn = document.getElementById('zoomOut');
    const mapPin = document.getElementById('mapPin');
    const mapPinLabel = document.getElementById('mapPinLabel');

    if (zoomInBtn && zoomOutBtn) {
        zoomInBtn.addEventListener('click', () => {
            alert('Mock Map Zoom In clicked. Coordinates: Cavite Economic Zone.');
        });
        zoomOutBtn.addEventListener('click', () => {
            alert('Mock Map Zoom Out clicked. Coordinates: Cavite Economic Zone.');
        });
    }

    if (mapPin && mapPinLabel) {
        mapPin.addEventListener('click', () => {
            alert('SMK Electronics (Phils.) Corp.\nAddress: Lot 14, Block 2, Phase II, Cavite Economic Zone, Tejeros Mansion, Rosario, Cavite');
        });
    }

    // 3. Contact Form Submission
    const contactForm = document.getElementById('contactForm');
    const successBanner = document.getElementById('formSuccessBanner');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Validate reCAPTCHA
            if (captchaAPI && !isCaptchaVerified) {
                alert('Please verify the reCAPTCHA to confirm you are not a robot.');
                return;
            }

            // Gather inputs
            const name = document.getElementById('name').value.trim();
            const companyName = document.getElementById('companyName').value.trim();
            const email = document.getElementById('email').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const subject = document.getElementById('subject').value.trim();
            const message = document.getElementById('message').value.trim();

            if (!name || !email || !subject || !message) {
                alert('Please fill in all required fields.');
                return;
            }

            // Save inquiry to LocalStorage database
            const inquiryRecord = {
                name,
                companyName,
                email,
                phone,
                subject,
                message
            };

            if (window.SMK_DB) {
                window.SMK_DB.addInquiry(inquiryRecord);
            }

            // Google Analytics Event
            if (window.logAnalyticsEvent) {
                window.logAnalyticsEvent('contact_inquiry_submitted', { subject });
            }

            // Trigger Email Simulation (Dual emails: notification & acknowledgment)
            if (window.EmailSimulator) {
                // Email 1: Notification to SMK (inquiry@smk.com.ph)
                const notificationMail = `
=========================================
INCOMING INQUIRY RECEIVED
=========================================
SMK Electronics (Phils.) Corporation
Customer Support & Sales Portal
Date: ${new Date().toLocaleString()}

CUSTOMER PROFILE:
-----------------------------------------
Sender Name     : ${name}
Company Name    : ${companyName || 'Not Provided'}
Email Address   : ${email}
Contact Number  : ${phone || 'Not Provided'}

INQUIRY DETAILS:
-----------------------------------------
Subject: ${subject}

MESSAGE:
-----------------------------------------
${message}

-----------------------------------------
This message was auto-routed to: inquiry@smk.com.ph
                `.trim();

                window.EmailSimulator.sendMailMock({
                    from: email,
                    to: 'inquiry@smk.com.ph',
                    subject: `[Website Inquiry] ${subject} - ${name}`,
                    body: notificationMail
                });

                // Email 2: Auto-Acknowledgment back to Customer
                setTimeout(() => {
                    const acknowledgmentMail = `
=========================================
AUTO-ACKNOWLEDGMENT
=========================================
Thank you for contacting SMK Electronics!

Dear ${name},

We have successfully received your inquiry regarding "${subject}".
Our Sales and Technical teams in the Cavite office are reviewing your message.
We will get back to you within 1-2 business days.

For urgent concerns, please call us directly at:
Phone: +63-46-437-6401

-----------------------------------------
YOUR MESSAGE COPY:
-----------------------------------------
Company Name : ${companyName || 'N/A'}
Subject      : ${subject}
Message      : ${message}

-----------------------------------------
Sincerely,

SMK Electronics (Phils.) Corporation
Lot 14, Block 2, Phase II, Cavite Economic Zone
Tejeros Mansion, Rosario, Cavite
http://www.smk.com.ph
                    `.trim();

                    window.EmailSimulator.sendMailMock({
                        from: 'inquiry@smk.com.ph',
                        to: email,
                        subject: `Acknowledgment: Re: ${subject}`,
                        body: acknowledgmentMail
                    });
                }, 3000); // Trigger 3 seconds after the first email
            }

            // Show Inline Success Banner
            if (successBanner) {
                successBanner.classList.add('show');
                successBanner.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }

            // Reset Form and Captcha
            contactForm.reset();
            if (captchaAPI) {
                captchaAPI.reset();
                isCaptchaVerified = false;
            }
        });
    }
});

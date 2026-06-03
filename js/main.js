/**
 * Global JavaScript Logic for SMK Electronics
 * File: js/main.js
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Mobile Menu Navigation
    const menuToggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.nav');

    if (menuToggle && nav) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('open');
            nav.classList.toggle('open');
        });
        
        // Close menu if a link is clicked
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('open');
                nav.classList.remove('open');
            });
        });
    }

    // 2. Header Scroll Effect
    const header = document.querySelector('.header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 20) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
    }

    // 3. Highlight Active Navigation Item
    const currentPath = window.location.pathname;
    const pageName = currentPath.substring(currentPath.lastIndexOf('/') + 1) || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        const hrefAttr = link.getAttribute('href');
        if (hrefAttr === pageName) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    // 4. Data Privacy Consent Banner (Data Privacy Act Compliance)
    initPrivacyConsent();

    // 5. Google Analytics Mock Initialization
    initGoogleAnalytics();
});

/**
 * Cookie/Data Privacy Consent Setup
 */
function initPrivacyConsent() {
    // Check if consent already given
    let consent = null;
    try {
        consent = localStorage.getItem('smk_privacy_consent');
    } catch (e) {
        console.warn('localStorage is restricted. Skipping persistent consent check.', e);
    }
    
    if (consent) return;

    // Create banner markup dynamically if it doesn't exist
    let banner = document.querySelector('.privacy-banner');
    if (!banner) {
        banner = document.createElement('div');
        banner.className = 'privacy-banner';
        banner.innerHTML = `
            <div class="privacy-banner-title">🛡️ Data Privacy Notice</div>
            <div class="privacy-banner-text">
                SMK Electronics (Phils.) Corporation is committed to protecting your privacy. In compliance with the 
                <strong>Philippines Data Privacy Act of 2012 (R.A. 10173)</strong>, we use cookies and store form inputs 
                to ensure a functional website experience. Read our <a href="privacy.html" style="text-decoration: underline; font-weight: 600;">Privacy Policy</a>.
            </div>
            <div class="privacy-banner-btns">
                <button class="privacy-btn-decline">Decline</button>
                <button class="privacy-btn-accept">Accept & Agree</button>
            </div>
        `;
        document.body.appendChild(banner);
    }

    // Show banner with animation delay
    setTimeout(() => {
        banner.classList.add('show');
    }, 1500);

    // Event listeners
    const acceptBtn = banner.querySelector('.privacy-btn-accept');
    const declineBtn = banner.querySelector('.privacy-btn-decline');

    if (acceptBtn) {
        acceptBtn.addEventListener('click', () => {
            try {
                localStorage.setItem('smk_privacy_consent', 'accepted');
            } catch (e) {}
            banner.classList.remove('show');
            logAnalyticsEvent('privacy_consent', { status: 'accepted' });
        });
    }

    if (declineBtn) {
        declineBtn.addEventListener('click', () => {
            try {
                localStorage.setItem('smk_privacy_consent', 'declined');
            } catch (e) {}
            banner.classList.remove('show');
            logAnalyticsEvent('privacy_consent', { status: 'declined' });
        });
    }
}

/**
 * reCAPTCHA Mock Simulator Helper
 */
window.initReCaptchaMock = function(elementId, onVerifyCallback) {
    const container = document.getElementById(elementId);
    if (!container) return;

    container.innerHTML = `
        <div class="recaptcha-box">
            <div class="recaptcha-left">
                <div class="recaptcha-check" id="recaptchaCheck"></div>
                <span class="recaptcha-label">I'm not a robot</span>
            </div>
            <div class="recaptcha-right">
                <div class="recaptcha-logo"></div>
                <span class="recaptcha-brand">reCAPTCHA</span>
                <div class="recaptcha-links">
                    <span style="cursor:pointer">Privacy</span> &bull; 
                    <span style="cursor:pointer">Terms</span>
                </div>
            </div>
        </div>
    `;

    const checkbox = container.querySelector('#recaptchaCheck');
    let verified = false;

    checkbox.addEventListener('click', () => {
        if (verified) return;

        // Visual loading spinner simulation
        checkbox.style.borderStyle = 'dashed';
        checkbox.style.animation = 'rotateCircle 1s linear infinite';
        
        setTimeout(() => {
            checkbox.style.borderStyle = 'solid';
            checkbox.style.animation = 'none';
            checkbox.classList.add('verified');
            verified = true;
            logAnalyticsEvent('recaptcha_verified');
            if (onVerifyCallback) onVerifyCallback(true);
        }, 800);
    });

    return {
        isVerified: () => verified,
        reset: () => {
            verified = false;
            checkbox.classList.remove('verified');
            checkbox.style.animation = 'none';
        }
    };
};

/**
 * Google Analytics Simulator
 */
function initGoogleAnalytics() {
    console.log('%c[Google Analytics] Mock Tracker Initialized (Property ID: UA-11824709-1)', 'color: #ea4335; font-weight: bold;');
    logAnalyticsPageview();
}

function logAnalyticsPageview() {
    const page = window.location.pathname.split('/').pop() || 'index.html';
    console.log(`%c[Google Analytics] Pageview recorded for: ${page}`, 'color: #fbbc05;');
}

window.logAnalyticsEvent = function(eventName, eventParams = {}) {
    console.log(`%c[Google Analytics] Event recorded: "${eventName}"`, 'color: #34a853;', eventParams);
};

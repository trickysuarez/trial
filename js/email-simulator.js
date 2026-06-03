/**
 * Email & Server Simulator for SMK Electronics (Phils.) Corporation
 * Embeds a beautiful developer panel to see emails sent in real-time.
 */

class EmailSimulator {
    constructor() {
        this.emails = [];
        this.logs = [];
        this.isOpen = false;
        this.unreadCount = 0;
        this.activeTab = 'logs'; // 'logs' or 'mailbox'

        this.init();
    }

    init() {
        // Create CSS for simulator
        const style = document.createElement('style');
        style.textContent = `
            .smk-sim-btn {
                position: fixed;
                bottom: 24px;
                right: 24px;
                background: linear-gradient(135deg, #0f52ba, #002244);
                color: #fff;
                border: none;
                border-radius: 50px;
                padding: 12px 24px;
                font-family: 'Inter', system-ui, -apple-system, sans-serif;
                font-size: 14px;
                font-weight: 600;
                cursor: pointer;
                box-shadow: 0 4px 20px rgba(0,0,0,0.3);
                z-index: 9999;
                display: flex;
                align-items: center;
                gap: 8px;
                transition: transform 0.3s ease, box-shadow 0.3s ease;
            }
            .smk-sim-btn:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 24px rgba(15, 82, 186, 0.4);
            }
            .smk-sim-badge {
                background: #ff3b30;
                color: white;
                font-size: 11px;
                border-radius: 10px;
                padding: 2px 6px;
                font-weight: 700;
            }
            .smk-sim-drawer {
                position: fixed;
                bottom: 0;
                right: 24px;
                width: 480px;
                height: 500px;
                max-height: 80vh;
                background: #111b27;
                border-radius: 12px 12px 0 0;
                box-shadow: 0 -8px 32px rgba(0,0,0,0.4);
                z-index: 9998;
                transform: translateY(105%);
                transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.1);
                display: flex;
                flex-direction: column;
                font-family: 'Consolas', 'Courier New', monospace;
                color: #e2e8f0;
                border: 1px solid #1e293b;
                overflow: hidden;
            }
            .smk-sim-drawer.open {
                transform: translateY(0);
            }
            .smk-sim-header {
                background: #1e293b;
                padding: 16px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid #334155;
            }
            .smk-sim-title-area {
                display: flex;
                align-items: center;
                gap: 10px;
            }
            .smk-sim-title {
                font-weight: 700;
                font-size: 14px;
                font-family: 'Inter', sans-serif;
                color: #fff;
            }
            .smk-sim-status {
                width: 8px;
                height: 8px;
                background: #10b981;
                border-radius: 50%;
                display: inline-block;
                box-shadow: 0 0 8px #10b981;
                animation: blink 2s infinite;
            }
            @keyframes blink {
                0%, 100% { opacity: 0.5; }
                50% { opacity: 1; }
            }
            .smk-sim-close-btn {
                background: none;
                border: none;
                color: #94a3b8;
                font-size: 20px;
                cursor: pointer;
                padding: 0;
                line-height: 1;
            }
            .smk-sim-close-btn:hover {
                color: #fff;
            }
            .smk-sim-tabs {
                display: flex;
                background: #0f172a;
                border-bottom: 1px solid #1e293b;
            }
            .smk-sim-tab {
                flex: 1;
                padding: 12px;
                text-align: center;
                background: none;
                border: none;
                color: #64748b;
                font-family: 'Inter', sans-serif;
                font-size: 12px;
                font-weight: 600;
                cursor: pointer;
                border-bottom: 2px solid transparent;
                transition: all 0.3s ease;
            }
            .smk-sim-tab.active {
                color: #3b82f6;
                border-bottom-color: #3b82f6;
                background: #111b27;
            }
            .smk-sim-tab:hover:not(.active) {
                color: #94a3b8;
                background: rgba(255,255,255,0.02);
            }
            .smk-sim-content {
                flex: 1;
                overflow-y: auto;
                padding: 16px;
                background: #090d16;
            }
            .smk-sim-logs {
                font-size: 12px;
                line-height: 1.6;
                white-space: pre-wrap;
            }
            .smk-sim-log-line {
                margin-bottom: 4px;
            }
            .smk-sim-log-time {
                color: #64748b;
            }
            .smk-sim-log-info {
                color: #38bdf8;
            }
            .smk-sim-log-success {
                color: #4ade80;
            }
            .smk-sim-log-warn {
                color: #facc15;
            }
            .smk-sim-mail-item {
                background: #111b27;
                border: 1px solid #1e293b;
                border-radius: 6px;
                padding: 12px;
                margin-bottom: 12px;
                transition: border-color 0.3s;
            }
            .smk-sim-mail-item:hover {
                border-color: #3b82f6;
            }
            .smk-sim-mail-hdr {
                font-size: 11px;
                border-bottom: 1px dashed #334155;
                padding-bottom: 8px;
                margin-bottom: 8px;
                color: #94a3b8;
            }
            .smk-sim-mail-val {
                color: #fff;
                font-weight: bold;
            }
            .smk-sim-mail-body {
                font-size: 12px;
                color: #cbd5e1;
                white-space: pre-wrap;
                background: #0f172a;
                padding: 10px;
                border-radius: 4px;
                border: 1px solid #1e293b;
            }
            .smk-sim-empty {
                text-align: center;
                padding: 40px 0;
                color: #64748b;
                font-family: 'Inter', sans-serif;
                font-size: 13px;
            }
            @media (max-width: 540px) {
                .smk-sim-drawer {
                    width: calc(100% - 32px);
                    right: 16px;
                    left: 16px;
                }
                .smk-sim-btn {
                    right: 16px;
                    bottom: 16px;
                    padding: 10px 18px;
                    font-size: 13px;
                }
            }
        `;
        document.head.appendChild(style);

        // Create elements
        this.btn = document.createElement('button');
        this.btn.className = 'smk-sim-btn';
        this.btn.innerHTML = `
            <span>📧</span> Mail Simulator
            <span class="smk-sim-badge" style="display:none">0</span>
        `;
        document.body.appendChild(this.btn);

        this.drawer = document.createElement('div');
        this.drawer.className = 'smk-sim-drawer';
        this.drawer.innerHTML = `
            <div class="smk-sim-header">
                <div class="smk-sim-title-area">
                    <span class="smk-sim-status"></span>
                    <span class="smk-sim-title">SMK SMTP & Notification Server</span>
                </div>
                <button class="smk-sim-close-btn">&times;</button>
            </div>
            <div class="smk-sim-tabs">
                <button class="smk-sim-tab active" data-tab="logs">SMTP Server Logs</button>
                <button class="smk-sim-tab" data-tab="mailbox">Outbox / Sent Mails (0)</button>
            </div>
            <div class="smk-sim-content">
                <div class="smk-sim-logs"></div>
            </div>
        `;
        document.body.appendChild(this.drawer);

        this.contentArea = this.drawer.querySelector('.smk-sim-content');
        this.logsTabBtn = this.drawer.querySelector('[data-tab="logs"]');
        this.mailboxTabBtn = this.drawer.querySelector('[data-tab="mailbox"]');
        this.closeBtn = this.drawer.querySelector('.smk-sim-close-btn');
        this.badge = this.btn.querySelector('.smk-sim-badge');

        // Wire events
        this.btn.addEventListener('click', () => this.toggleDrawer());
        this.closeBtn.addEventListener('click', () => this.closeDrawer());
        this.logsTabBtn.addEventListener('click', () => this.switchTab('logs'));
        this.mailboxTabBtn.addEventListener('click', () => this.switchTab('mailbox'));

        // Log system start
        this.log('SMTP Server initialized on port 25 (SSL Enabled)', 'info');
        this.log('Local mailbox service status: IDLE, waiting for triggers.', 'info');
    }

    toggleDrawer() {
        if (this.isOpen) {
            this.closeDrawer();
        } else {
            this.openDrawer();
        }
    }

    openDrawer() {
        this.isOpen = true;
        this.drawer.classList.add('open');
        this.unreadCount = 0;
        this.badge.style.display = 'none';
    }

    closeDrawer() {
        this.isOpen = false;
        this.drawer.classList.remove('open');
    }

    switchTab(tab) {
        this.activeTab = tab;
        this.logsTabBtn.classList.toggle('active', tab === 'logs');
        this.mailboxTabBtn.classList.toggle('active', tab === 'mailbox');
        this.renderContent();
    }

    log(message, type = 'info') {
        const time = new Date().toLocaleTimeString();
        this.logs.push({ time, message, type });
        if (this.activeTab === 'logs') {
            this.renderContent();
        }
        // Auto scroll
        if (this.activeTab === 'logs') {
            setTimeout(() => {
                this.contentArea.scrollTop = this.contentArea.scrollHeight;
            }, 50);
        }
    }

    addEmail(email) {
        this.emails.unshift(email); // newest first
        this.unreadCount++;
        this.mailboxTabBtn.textContent = `Outbox / Sent Mails (${this.emails.length})`;
        
        if (!this.isOpen) {
            this.badge.textContent = this.unreadCount;
            this.badge.style.display = 'inline-block';
        }

        if (this.activeTab === 'mailbox') {
            this.renderContent();
        }
    }

    renderContent() {
        this.contentArea.innerHTML = '';
        if (this.activeTab === 'logs') {
            const logsDiv = document.createElement('div');
            logsDiv.className = 'smk-sim-logs';
            this.logs.forEach(log => {
                const logLine = document.createElement('div');
                logLine.className = 'smk-sim-log-line';
                let typeClass = 'smk-sim-log-info';
                if (log.type === 'success') typeClass = 'smk-sim-log-success';
                if (log.type === 'warn') typeClass = 'smk-sim-log-warn';

                logLine.innerHTML = `
                    <span class="smk-sim-log-time">[${log.time}]</span>
                    <span class="${typeClass}">${log.message}</span>
                `;
                logsDiv.appendChild(logLine);
            });
            this.contentArea.appendChild(logsDiv);
        } else {
            if (this.emails.length === 0) {
                const empty = document.createElement('div');
                empty.className = 'smk-sim-empty';
                empty.textContent = 'No emails sent yet. Submit a contact or job application form to test!';
                this.contentArea.appendChild(empty);
            } else {
                this.emails.forEach(email => {
                    const item = document.createElement('div');
                    item.className = 'smk-sim-mail-item';
                    item.innerHTML = `
                        <div class="smk-sim-mail-hdr">
                            <div>From: <span class="smk-sim-mail-val">${email.from}</span></div>
                            <div>To: <span class="smk-sim-mail-val">${email.to}</span></div>
                            <div>Subject: <span class="smk-sim-mail-val">${email.subject}</span></div>
                            <div>Time: <span>${new Date(email.time).toLocaleString()}</span></div>
                        </div>
                        <div class="smk-sim-mail-body">${email.body}</div>
                    `;
                    this.contentArea.appendChild(item);
                });
            }
        }
    }

    // Trigger SMTP Mail Send simulation
    sendMailMock({ from, to, subject, body, attachment = null }) {
        this.log(`Incoming connection request from Client...`, 'info');
        
        setTimeout(() => {
            this.log(`HELO client.smk.com.ph`, 'info');
            this.log(`250-mail.smk.com.ph Hello client.smk.com.ph, pleased to meet you`, 'success');
        }, 300);

        setTimeout(() => {
            this.log(`MAIL FROM:<${from}>`, 'info');
            this.log(`250 2.1.0 <${from}>... Sender ok`, 'success');
        }, 700);

        setTimeout(() => {
            this.log(`RCPT TO:<${to}>`, 'info');
            this.log(`250 2.1.5 <${to}>... Recipient ok`, 'success');
        }, 1100);

        setTimeout(() => {
            this.log(`DATA`, 'info');
            this.log(`354 Enter mail, end with "." on a line by itself`, 'success');
            this.log(`Transmission of message headers (Subject: ${subject})`, 'info');
            if (attachment) {
                this.log(`Attaching file: ${attachment.name} (${attachment.size})`, 'warn');
            }
        }, 1500);

        setTimeout(() => {
            this.log(`Message payload received (Bytes: ${body.length + (attachment ? 5000 : 0)})`, 'info');
            this.log(`.`, 'info');
            this.log(`250 2.0.0 OK Message accepted for delivery. Message ID: msg_${Date.now()}`, 'success');
            
            // Add email to inbox
            const emailObj = {
                from,
                to,
                subject,
                body,
                time: new Date().toISOString(),
                attachment
            };
            this.addEmail(emailObj);
            
            // Slide open the drawer automatically so user notices the sent email
            this.openDrawer();
            this.switchTab('mailbox');
        }, 2200);
    }
}

// Instantiate globally
window.EmailSimulator = new EmailSimulator();

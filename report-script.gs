/*
  MSP Vocalist: "Report a problem" email sender (Google Apps Script)

  This runs in MSP's own Google account. The app sends each report here,
  and this script emails it to you. Setup steps: see README.md,
  section "Report a problem: Google script setup".

  1. Type the email address that should receive reports between the quotes below.
     (If you leave it empty, reports go to the Google account that owns this script.)
*/
const SEND_TO = '';

// Limits so nobody can flood your inbox.
const MAX_PER_HOUR = 20;

function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.hp) return ok_();                                  // filled-in hidden box = a spam bot
    const what = clip_(d.what, 3000);
    if (!what) return ok_();

    const cache = CacheService.getScriptCache();
    const key = 'n' + Utilities.formatDate(new Date(), 'GMT', 'yyyyMMddHH');
    const n = Number(cache.get(key) || 0);
    if (n >= MAX_PER_HOUR) return ok_();
    cache.put(key, String(n + 1), 3700);

    const where = clip_(d.where, 60) || 'Somewhere else';
    const email = clip_(d.email, 120);
    const goodEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const body =
      'MSP Vocalist problem report\n\n' +
      'Where: ' + where + '\n' +
      'What happened: ' + what + '\n' +
      'Doing just before: ' + (clip_(d.doing, 1000) || '-') + '\n' +
      'From: ' + (clip_(d.name, 120) || '-') + '\n' +
      'Reply to: ' + (goodEmail ? email : '-') + '\n\n' +
      '--- Details ---\n' + clip_(d.info, 4000);

    const msg = {
      to: SEND_TO || Session.getEffectiveUser().getEmail(),
      subject: 'MSP Vocalist problem: ' + where,
      body: body,
      name: 'MSP Vocalist'
    };
    if (goodEmail) msg.replyTo = email;                     // so you can just press Reply
    MailApp.sendEmail(msg);
  } catch (err) {
    console.error(err);
  }
  return ok_();
}

// Open the web app address in a browser to check it is running.
function doGet() {
  return ContentService.createTextOutput('MSP Vocalist report sender is running.');
}

// Run this once from the editor to allow email sending and get a test email.
function sendTestEmail() {
  MailApp.sendEmail(SEND_TO || Session.getEffectiveUser().getEmail(),
    'MSP Vocalist: test report', 'If you can read this, the Report a problem script works.');
}

function clip_(v, n) { return String(v == null ? '' : v).trim().slice(0, n); }
function ok_() { return ContentService.createTextOutput('ok'); }

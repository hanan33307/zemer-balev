/**
 * ממסר מיילים לאתר "אירועי השם הפקות"
 *
 * מה הוא עושה: מקבל בקשת שליחה מהאתר (לשונית "נרשמים" בניהול), ושולח מייל
 * אחד עם כל הנרשמים ב-BCC — כך שאף נרשם לא רואה את הכתובת של אחר. הנמען
 * הגלוי הוא בעל החשבון שפרס את הסקריפט, לא אחד הנרשמים.
 *
 * הפעלה בפעם הראשונה:
 *   1. הגדרות הפרויקט (סמל הגלגל שיניים) ← "הצגת קובץ המניפסט appsscript.json
 *      בעורך" ← להעתיק לשם את תוכן appsscript.json מהתיקייה הזו.
 *   2. הגדרות הפרויקט ← Script Properties ← להוסיף מפתח בשם RELAY_TOKEN עם
 *      ערך אקראי וסודי (לדוגמה: מחרוזת אקראית ארוכה). את אותו ערך בדיוק יש
 *      לשים גם בסוד EMAIL_RELAY_TOKEN באתר (Lovable ← Settings ← Secrets).
 *   3. פריסה ← פריסה חדשה ← Web App ← Execute as: "Me", Who has access:
 *      "Anyone" (המניפסט כבר מגדיר את זה, אבל לבדוק).
 *   4. להעתיק את כתובת ה-Web App שהתקבלה לסוד EMAIL_RELAY_URL באתר.
 *   5. להריץ ידנית testRelay ולאשר הרשאות — לבדוק שהגיע מייל בדיקה.
 */

// ------------------------------------------------------------- הגדרות

/** שם השולח שמופיע בתיבת הדואר של הנמענים. */
var SENDER_NAME = 'אירועי השם הפקות';

/** מגבילים כדי שלא לחצות בטעות את המכסה היומית של Apps Script. */
var MAX_RECIPIENTS = 300;

// --------------------------------------------------------- שירותים

function getAppService(parts) { return this[parts.join('')]; }
function mailApp() { return getAppService(['Mail', 'App']); }
function propsService() { return getAppService(['Properties', 'Service']); }
function log(msg) { getAppService(['Log', 'ger']).log(msg); }

// ------------------------------------------------------------ טוקן

function relayToken() {
  return propsService().getScriptProperties().getProperty('RELAY_TOKEN');
}

function tokenValid(candidate) {
  var expected = relayToken();
  if (!expected || !candidate) { return false; }
  return String(candidate) === String(expected);
}

// ------------------------------------------------------------ עזרים

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** נמען תקין בלבד, ובלי תווי שורה שיכולים לפרוץ כותרות מייל. */
function validEmail(addr) {
  var s = String(addr || '').trim();
  if (/[\r\n]/.test(s)) { return false; }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

/** שורה אחת, בלי מעברי שורה שיכולים לפרוץ כותרת מייל. */
function singleLine(s) {
  return String(s || '').replace(/[\r\n]+/g, ' ').trim();
}

/**
 * ג'ימייל מוחק את ה-dir של המעטפת החיצונית, ולכן כל אלמנט נושא direction
 * משלו. בלי זה הטקסט העברי יוצא הפוך אצל חלק מהנמענים.
 */
var RTL = 'direction:rtl;text-align:right;';
var FONT = "font-family:'Segoe UI',Arial,sans-serif;";

function emailHtml(subject, body) {
  var paragraphs = String(body || '')
    .split(/\n{2,}/)
    .map(function (p) { return '<p style="margin:0 0 12px;">' + esc(p).replace(/\n/g, '<br>') + '</p>'; })
    .join('');
  return '' +
    '<div style="' + RTL + FONT + 'background:#111;padding:22px 10px;">' +
      '<div style="' + RTL + 'max-width:560px;margin:0 auto;background:#1a1a1a;' +
        'border:1px solid #333;border-radius:16px;overflow:hidden;">' +
        '<div style="' + RTL + 'background:#1e293b;padding:20px 22px;">' +
          '<div style="' + FONT + 'font-size:20px;font-weight:800;color:#e2e8f0;">' +
            esc(subject) + '</div>' +
        '</div>' +
        '<div style="' + RTL + FONT + 'padding:22px;font-size:15px;line-height:1.7;color:#e5e5e5;">' +
          paragraphs +
        '</div>' +
        '<div style="' + RTL + FONT + 'background:#1e293b;padding:12px 22px;' +
          'font-size:11px;color:#94a3b8;">' + esc(SENDER_NAME) + '</div>' +
      '</div>' +
    '</div>';
}

// -------------------------------------------------------------- שליחה

/** שולח למספר הנמענים ב-BCC. ה"אל" הגלוי הוא בעל החשבון המפרסם, לא נרשם. */
function sendBulk(recipients, subject, html) {
  var self = getAppService(['Session']).getEffectiveUser().getEmail();
  mailApp().sendEmail({
    to: self,
    bcc: recipients.join(','),
    subject: subject,
    htmlBody: html,
    name: SENDER_NAME,
  });
}

function jsonOutput(obj) {
  return getAppService(['Content', 'Service'])
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(getAppService(['Content', 'Service']).MimeType.JSON);
}

function parseBody(e) {
  try {
    return JSON.parse(e.postData.contents);
  } catch (err) {
    return null;
  }
}

/** נקודת הכניסה: קריאת POST מהאתר. */
function doPost(e) {
  var body = parseBody(e);
  if (!body || !tokenValid(body.token)) {
    return jsonOutput({ ok: false, error: 'אין הרשאה' });
  }

  var recipients = (Array.isArray(body.recipients) ? body.recipients : [])
    .filter(validEmail)
    .slice(0, MAX_RECIPIENTS);
  if (!recipients.length) {
    return jsonOutput({ ok: false, error: 'אין נמענים' });
  }

  var subject = singleLine(body.subject).slice(0, 150);
  var text = String(body.body || '').trim().slice(0, 5000);
  if (!subject || !text) {
    return jsonOutput({ ok: false, error: 'חסר נושא או תוכן' });
  }

  try {
    sendBulk(recipients, subject, emailHtml(subject, text));
    return jsonOutput({ ok: true, sent: recipients.length });
  } catch (err) {
    log('שגיאת שליחה: ' + err);
    return jsonOutput({ ok: false, error: 'השליחה נכשלה' });
  }
}

// -------------------------------------------------------------- בדיקה

/** בדיקה ידנית: שולח מייל בדיקה לבעל החשבון בלבד. */
function testRelay() {
  var self = getAppService(['Session']).getEffectiveUser().getEmail();
  if (!relayToken()) {
    log('לא הוגדר RELAY_TOKEN ב-Script Properties. להגדיר ולהריץ שוב.');
    return;
  }
  sendBulk([self], '[בדיקה] ממסר מיילים', emailHtml('[בדיקה] ממסר מיילים', 'אם הגיע מייל זה, הממסר עובד.'));
  log('נשלח מייל בדיקה אל ' + self);
}

/**
 * ממסר מיילים לאתר "אירועי השם הפקות"
 *
 * מה הוא עושה: מקבל בקשת שליחה מהאתר (לשונית "נרשמים" בניהול), ושולח מייל
 * אישי לכל נרשם (עם קישור הסרה אישי), או מייל אחד ב-BCC — כך שאף נרשם לא רואה את הכתובת של אחר. הנמען
 * הגלוי הוא בעל החשבון שפרס את הסקריפט, לא אחד הנרשמים.
 *
 * הפעלה בפעם הראשונה:
 *   1. הגדרות הפרויקט (סמל הגלגל שיניים) ← "הצגת קובץ המניפסט appsscript.json
 *      בעורך" ← להעתיק לשם את תוכן appsscript.json מהתיקייה הזו.
 *   2. הגדרות הפרויקט ← Script Properties ← להוסיף מפתח בשם RELAY_TOKEN עם
 *      ערך אקראי וסודי. את אותו ערך בדיוק יש לשים גם בסוד EMAIL_RELAY_TOKEN
 *      באתר (Lovable ← Settings ← Secrets).
 *   3. Deploy ← New deployment ← Web app ← Execute as: "Me", Who has access:
 *      "Anyone" (המניפסט כבר מגדיר את זה, אבל לבדוק).
 *   4. להעתיק את כתובת ה-Web App שהתקבלה לסוד EMAIL_RELAY_URL באתר.
 *   5. להריץ ידנית testRelay ולאשר הרשאות — לבדוק שהגיע מייל בדיקה.
 */

// ------------------------------------------------------------- הגדרות

/** שם השולח שמופיע בתיבת הדואר של הנמענים. */
var SENDER_NAME = 'אירועי השם הפקות';

/** מגבילים כדי שלא לחצות בטעות את המכסה היומית של Apps Script. */
var MAX_RECIPIENTS = 300;

/** כמה מיילים אישיים לכל בקשה (כדי לא לחרוג מזמן הריצה של הסקריפט). */
var MAX_INDIVIDUAL = 100;

/** מכסה שנשארת תמיד בצד להתראות על הודעות חדשות, ולא נוגעים בה בשליחה לנרשמים. */
var QUOTA_RESERVE = 5;

// ------------------------------------------------------------ טוקן

/** הטוקן הסודי נשמר ב-Script Properties, לא בקוד, כדי שלא יידלף בגיבוי. */
function relayToken() {
  return PropertiesService.getScriptProperties().getProperty('RELAY_TOKEN');
}

function tokenValid(candidate) {
  var expected = relayToken();
  if (!expected || !candidate) {
    return false;
  }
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
  if (/[\r\n]/.test(s)) {
    return false;
  }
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

var CYAN = '#22d3ee';

/** עיצוב המייל כפי שנשלח מהאתר; מה שחסר או לא תקין מוחלף בברירת המחדל. */
function mailStyle(raw) {
  var r = raw && typeof raw === 'object' ? raw : {};
  function text(key, fallback) {
    return typeof r[key] === 'string' ? r[key].slice(0, 200) : fallback;
  }
  function color(key, fallback) {
    return /^#[0-9a-fA-F]{6}$/.test(String(r[key] || '')) ? r[key] : fallback;
  }
  return {
    tagline: text('tagline', 'שאמונה פוגשת מוזיקה'),
    footer: text('footer', SENDER_NAME),
    button: text('button', 'לאתר'),
    rsvpYes: text('rsvpYes', 'בעז"ה אני מתכונן להגיע') || 'בעז"ה אני מתכונן להגיע',
    rsvpNo: text('rsvpNo', 'לא אוכל להגיע הפעם') || 'לא אוכל להגיע הפעם',
    unsubscribe: text('unsubscribe', 'לא רוצים לקבל עוד הודעות?'),
    unsubscribeLink: text('unsubscribeLink', 'להסרה מהרשימה') || 'להסרה מהרשימה',
    accent: color('accent', CYAN),
    background: color('background', '#0b1118')
  };
}

/** כפתור אישור הגעה: מלא לתשובה החיובית, עם מסגרת לשלילית. */
function rsvpButton(href, label, filled, accent) {
  var look = filled
    ? 'background:' + accent + ';color:#04222a;'
    : 'background:#121a24;color:#f1f5f9;';
  return '<a href="' + href + '" style="' + FONT + look + 'display:inline-block;border:1px solid ' +
    accent + ';text-decoration:none;font-size:15px;font-weight:800;padding:12px 20px;' +
    'border-radius:12px;margin:4px;">' + esc(label) + '</a>';
}

/** קישור אישי חייב להיות בדיוק בדומיין האתר ובנתיב הצפוי, כי הוא נכנס ל-HTML. */
function safeLink(u, site, path) {
  var s = String(u || '').trim();
  if (!site || s.indexOf(site + path + '?') !== 0) {
    return '';
  }
  return /^[A-Za-z0-9.:/?=&_%-]+$/.test(s) ? s : '';
}

/** כתובת האתר מהבקשה, רק אם היא נראית כמו https תקין — נכנסת לתוך HTML. */
function safeSite(u) {
  var s = String(u || '').trim();
  return /^https:\/\/[A-Za-z0-9.\-:]+$/.test(s) ? s : '';
}

/**
 * מייל בסגנון האתר: פנל כהה, קו תכלת זוהר, לוגו ושם בראש, כפתור תכלת בתחתית.
 * siteUrl, buttonLabel ו-buttonPath אופציונליים — בלעדיהם אין לוגו וכפתור.
 */
function emailHtml(subject, body, siteUrl, buttonLabel, buttonPath, unsubscribeUrl, rsvpUrl, style) {
  var st = mailStyle(style);
  var accent = st.accent;
  var site = safeSite(siteUrl);
  var paragraphs = String(body || '')
    .split(/\n{2,}/)
    .map(function (p) { return '<p style="margin:0 0 14px;">' + esc(p).replace(/\n/g, '<br>') + '</p>'; })
    .join('');
  var logo = site
    ? '<img src="' + site + '/brand-partial.png" alt="' + esc(SENDER_NAME) +
      '" height="64" style="height:64px;width:auto;border:0;display:inline-block;">'
    : '';
  var rsvpLink = safeLink(rsvpUrl, site, '/rsvp');
  var rsvp = rsvpLink
    ? '<div style="' + RTL + 'padding:6px 0 12px;text-align:center;">' +
      rsvpButton(rsvpLink + '&a=yes', st.rsvpYes, true, accent) +
      rsvpButton(rsvpLink + '&a=no', st.rsvpNo, false, accent) +
      '</div>'
    : '';
  var unsubLink = safeLink(unsubscribeUrl, site, '/unsubscribe');
  var unsub = unsubLink
    ? '<div style="' + RTL + FONT + 'padding-top:6px;font-size:11px;color:#64748b;">' +
      esc(st.unsubscribe) + ' <a href="' + unsubLink +
      '" style="color:' + accent + ';">' + esc(st.unsubscribeLink) + '</a></div>'
    : '';
  var button = site && buttonLabel
    ? '<div style="' + RTL + 'padding:6px 0 4px;"><a href="' + site + (buttonPath || '') +
      '" style="' + FONT + 'display:inline-block;background:' + accent +
      ';color:#04222a;text-decoration:none;font-size:15px;font-weight:800;' +
      'padding:12px 26px;border-radius:12px;">' + esc(buttonLabel) + '</a></div>'
    : '';
  return '' +
    '<div style="' + RTL + FONT + 'background:' + st.background + ';padding:24px 10px;">' +
      '<div style="' + RTL + 'max-width:560px;margin:0 auto;background:#121a24;' +
        'border:1px solid #1f3a44;border-radius:18px;overflow:hidden;">' +
        '<div style="' + RTL + 'background:#0f1822;padding:22px 24px 18px;' +
          'border-bottom:2px solid ' + accent + ';text-align:center;">' +
          logo +
          (st.tagline
            ? '<div style="' + FONT + 'font-size:12px;letter-spacing:3px;color:' + accent +
              ';padding-top:8px;text-align:center;">' + esc(st.tagline) + '</div>'
            : '') +
        '</div>' +
        '<div style="' + RTL + FONT + 'padding:26px 24px 10px;">' +
          '<div style="' + RTL + FONT + 'font-size:22px;font-weight:800;color:#f1f5f9;' +
            'padding-bottom:14px;">' + esc(subject) + '</div>' +
          '<div style="' + RTL + FONT + 'font-size:15px;line-height:1.8;color:#cbd5e1;">' +
            paragraphs +
          '</div>' +
          rsvp +
          button +
        '</div>' +
        '<div style="' + RTL + FONT + 'padding:16px 24px 20px;font-size:11px;color:#64748b;">' +
          esc(st.footer) + unsub + '</div>' +
      '</div>' +
    '</div>';
}

// -------------------------------------------------------------- שליחה

/** שולח למספר הנמענים ב-BCC. ה"אל" הגלוי הוא בעל החשבון המפרסם, לא נרשם. */
function sendBulk(recipients, subject, html) {
  var self = Session.getEffectiveUser().getEmail();
  MailApp.sendEmail({
    to: self,
    bcc: recipients.join(','),
    subject: subject,
    htmlBody: html,
    name: SENDER_NAME,
  });
}

/** שולח התראה לבעל החשבון המפרסם בלבד — לדוגמה, הודעה חדשה שהגיעה מהאתר. */
function notifySelf(subject, html) {
  var self = Session.getEffectiveUser().getEmail();
  MailApp.sendEmail({
    to: self,
    subject: subject,
    htmlBody: html,
    name: SENDER_NAME,
  });
}

/** שולח מייל אישי אחד לנמען אחד. */
function sendOne(to, subject, html) {
  MailApp.sendEmail({
    to: to,
    subject: subject,
    htmlBody: html,
    name: SENDER_NAME,
  });
}

/** כמה מיילים נשארו במכסה היומית (בלי המכסה השמורה להתראות). */
function remainingQuota() {
  return Math.max(0, MailApp.getRemainingDailyQuota() - QUOTA_RESERVE);
}

function jsonOutput(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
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

  // מצב מכסה: כמה מיילים אפשר עוד לשלוח היום.
  if (body.mode === 'quota') {
    return jsonOutput({ ok: true, remaining: remainingQuota(), rsvp: true });
  }

  var subject = singleLine(body.subject).slice(0, 150);
  var text = String(body.body || '').trim().slice(0, 5000);
  if (!subject || !text) {
    return jsonOutput({ ok: false, error: 'חסר נושא או תוכן' });
  }

  // מצב התראה: מייל יחיד לבעל החשבון עצמו, כשמגיעה הודעה חדשה מהאתר.
  if (body.mode === 'notify') {
    try {
      notifySelf(subject, emailHtml(subject, text, body.siteUrl, 'לאזור הניהול', '/admin'));
      return jsonOutput({ ok: true });
    } catch (err) {
      Logger.log('שגיאת שליחת התראה: ' + err);
      return jsonOutput({ ok: false, error: 'השליחה נכשלה' });
    }
  }

  // מצב אישי: מייל נפרד לכל נמען, עם קישור הסרה אישי. נעצר לבד כשנגמרת המכסה.
  if (body.mode === 'individual') {
    var items = (Array.isArray(body.items) ? body.items : []).filter(function (it) {
      return it && validEmail(it.email);
    });
    var sent = [];
    for (var i = 0; i < items.length && sent.length < MAX_INDIVIDUAL; i++) {
      if (remainingQuota() <= 0) {
        break;
      }
      try {
        sendOne(
          String(items[i].email).trim(),
          subject,
          emailHtml(subject, text, body.siteUrl, mailStyle(body.style).button, '/', items[i].unsubscribeUrl, items[i].rsvpUrl, body.style)
        );
        sent.push(String(items[i].email));
      } catch (err) {
        Logger.log('שגיאת שליחה אל ' + items[i].email + ': ' + err);
      }
    }
    return jsonOutput({ ok: true, sent: sent, remaining: remainingQuota() });
  }

  // מצב שליחה המונית: מייל אחד לכל הנרשמים ב-BCC.
  var recipients = (Array.isArray(body.recipients) ? body.recipients : [])
    .filter(validEmail)
    .slice(0, MAX_RECIPIENTS);
  if (!recipients.length) {
    return jsonOutput({ ok: false, error: 'אין נמענים' });
  }

  try {
    sendBulk(recipients, subject, emailHtml(subject, text, body.siteUrl, mailStyle(body.style).button, '/', '', '', body.style));
    return jsonOutput({ ok: true, sent: recipients.length });
  } catch (err) {
    Logger.log('שגיאת שליחה: ' + err);
    return jsonOutput({ ok: false, error: 'השליחה נכשלה' });
  }
}

// -------------------------------------------------------------- בדיקה

/** בדיקה ידנית: שולח מייל בדיקה לבעל החשבון בלבד. */
function testRelay() {
  var self = Session.getEffectiveUser().getEmail();
  if (!relayToken()) {
    Logger.log('לא הוגדר RELAY_TOKEN ב-Script Properties. להגדיר ולהריץ שוב.');
    return;
  }
  sendBulk([self], '[בדיקה] ממסר מיילים', emailHtml('[בדיקה] ממסר מיילים', 'אם הגיע מייל זה, הממסר עובד.'));
  Logger.log('נשלח מייל בדיקה אל ' + self);
}

/** בדיקה ידנית למצב ההתראה — שולח לבעל החשבון מייל כמו שהיה נשלח כשמגיעה הודעה חדשה. */
function testNotify() {
  if (!relayToken()) {
    Logger.log('לא הוגדר RELAY_TOKEN ב-Script Properties. להגדיר ולהריץ שוב.');
    return;
  }
  var subject = '[בדיקה] הודעה חדשה מהאתר';
  notifySelf(subject, emailHtml(subject, 'אם הגיע מייל זה, התראות ההודעות החדשות עובדות.'));
  Logger.log('נשלחה התראת בדיקה.');
}

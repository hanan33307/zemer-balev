# מה שצריך לעשות ב-Lovable

## אין כרגע שום דבר ממתין

כל המיגרציות שהיו צריכות רצו בהצלחה (כולל טבלת ההמלצות ועמודות אופציונליות
בהודעות). **אין צורך בשום פעולה ב-Lovable כרגע** — כל מה שבהמשך הקובץ הזה הוא
תיעוד של מה שכבר בוצע.

## מה עובד כרגע בזכות זה

- **בקשות שיר** יגיעו לאזור הניהול בלשונית "הודעות", עם תגית "בקשת שיר".
- **המלצות** יגיעו ללשונית "המלצות". כל המלצה מגיעה **ממתינה לאישור** ולא מופיעה
  באתר עד שתאשר אותה. מספר הממתינות מופיע על הלשונית.
- כל עוד אין המלצות מאושרות, האתר מציג את שלוש ההמלצות הקבועות שבקוד.

# מה שכבר בוצע ב-Lovable

(שמור לתיעוד — אין צורך להריץ שוב.)

## ארבע הטבלאות הראשונות

```
Create database tables only. Do not change any code, do not touch any file in
src/, and do not redesign anything. Only run the migration.

Create these four tables in the public schema:

1. `site_messages`
   - id uuid primary key default gen_random_uuid()
   - name text not null, between 1 and 100 characters
   - phone text not null, matching `^[0-9+\- ]{9,15}$`
   - email text null, at most 150 characters
   - kind text null, at most 60 characters
   - body text not null, between 1 and 2000 characters
   - handled boolean not null default false
   - created_at timestamptz not null default now()

2. `site_events`
   - id uuid primary key default gen_random_uuid()
   - title text not null, at most 160 characters
   - kicker text null, description text null
   - starts timestamptz not null
   - date_label text null, time_label text null, doors text null
   - venue text null, address text null, city text null, price text null
   - lineup text null, note text null
   - published boolean not null default true
   - created_at timestamptz not null default now()

3. `site_videos`
   - id uuid primary key default gen_random_uuid()
   - title text not null, at most 160 characters
   - youtube_id text not null, matching `^[A-Za-z0-9_-]{11}$`
   - sort_order integer not null default 0
   - published boolean not null default true
   - created_at timestamptz not null default now()

4. `site_settings`
   - key text primary key
   - value text not null

Security: enable row level security on all four tables and create NO policies
for anon or authenticated. Grant nothing to anon or authenticated. Grant all
on the four tables to service_role only.
```

## עמודת מייל להרשמה לעדכונים

```
Alter the existing table `public.update_subscribers`:
- Add a column `email text` with a check that its length is at most 150.
- Make the existing `phone` column nullable (drop its NOT NULL).
- Grant all on the table to service_role.
```

## המלצות ובקשות שיר (ריצה אחרונה)

```
Database migration only. Do not change any code and do not touch any file in src/.
Do not redesign anything. Only run the migration.

1. Alter the existing table `public.site_messages`:
   - Make the `name` column nullable (drop its NOT NULL).
   - Make the `phone` column nullable (drop its NOT NULL).
   Keep every existing check constraint and grant as they are.

2. Create a new table `public.site_testimonials`:
   - id uuid primary key default gen_random_uuid()
   - name text not null, between 1 and 80 characters
   - role text null, at most 80 characters
   - quote text not null, between 1 and 600 characters
   - approved boolean not null default false
   - created_at timestamptz not null default now()

   Security for the new table: enable row level security, create NO policies for
   anon or authenticated, grant nothing to anon or authenticated, and grant all
   to service_role only.
```

## קוד הניהול

ב-Lovable: **Settings ← Secrets** ← סוד בשם **`ADMIN_CODE`** עם קוד שרק אתה יודע,
ואז **Publish**. הקוד לא נמצא בשום מקום בקוד המקור.

## מה שהושלם מחוץ למסד הנתונים

- **מחיקת נרשמים** — כפתור מחיקה ליד כל נרשם בלשונית "נרשמים".
- **שליחת מייל מהאתר** — "שליחה מהאתר לכולם" שולחת דרך ממסר Google Apps Script
  (`scripts/email-relay/`). הסודות `EMAIL_RELAY_URL` ו-`EMAIL_RELAY_TOKEN` מוגדרים
  ב-Lovable, והשליחה אומתה כעובדת. אותו ממסר שולח לבעל החשבון התראה על כל הודעה
  חדשה. על בקשות שיר לא נשלח מייל.

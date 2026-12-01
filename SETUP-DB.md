# מה שצריך לעשות ב-Lovable

## עדכון: בקשות שיר נשלחות בלי טלפון

בקשת שיר מהאתר נשמרת עכשיו כהודעה נפרדת, בלי שם ובלי טלפון חובה.
מדביקים ב-Lovable ושולחים:

---

Database migration only. Do not change any code and do not touch any file in src/.

Alter the existing table `public.site_messages`:
- Make the `name` column nullable (drop its NOT NULL).
- Make the `phone` column nullable (drop its NOT NULL).

Keep every existing check constraint and grant as they are.

---


## עדכון: עמודת מייל להרשמה לעדכונים

ההרשמה לעדכונים אוספת עכשיו **מייל** במקום טלפון. צריך להוסיף את העמודה.
מדביקים ב-Lovable ושולחים:

---

Database migration only. Do not change any code and do not touch any file in src/.

Alter the existing table `public.update_subscribers`:
- Add a column `email text` with a check that its length is at most 150.
- Make the existing `phone` column nullable (drop its NOT NULL).
- Grant all on the table to service_role.

Leave the existing row level security policy and the anon insert grant as they are.

---

(השאר למטה כבר בוצע — שמור לתיעוד.)

# מה שכבר בוצע ב-Lovable

כדי שאזור הניהול יעבוד (הודעות, עריכת אירועים, הוספת סרטונים), צריך ליצור טבלאות
במסד הנתונים. את זה **רק Lovable יכול לעשות** — הקוד כאן לא רשאי ליצור טבלאות בעצמו.

## שלב 1 — הדבקת ההודעה הבאה בצ'אט של Lovable

העתק את כל הטקסט שבתוך המסגרת, הדבק בצ'אט של Lovable ושלח:

---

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
on the four tables to service_role only. The app reads and writes them
server-side with the service role key, so the browser must have no access.

---

## שלב 2 — קוד הניהול

1. ב-Lovable: Settings → Secrets.
2. מוסיפים סוד חדש בשם **`ADMIN_CODE`** ובערך — קוד שרק אתה יודע.
3. שומרים.

בלי הסוד הזה אזור הניהול לא ייתן להיכנס, וזה בכוונה. הקוד לא נמצא בשום מקום בקוד
המקור, רק ב-Secrets של Lovable.

## שלב 3 — פרסום

לוחצים **Publish** ב-Lovable.

## אחרי זה

- נכנסים ל-`/admin` באתר, מקלידים את הקוד, ואפשר לנהל הכל.
- כל עוד לא הוספת אירועים משלך, האתר מציג את אירועי הדוגמה שבקוד. ברגע שתוסיף
  אירוע אחד באזור הניהול — הוא מחליף אותם.
- אותו דבר לגבי הסרטונים: 12 הסרטונים מיוטיוב מופיעים מהקוד עד שתוסיף סרטון משלך.

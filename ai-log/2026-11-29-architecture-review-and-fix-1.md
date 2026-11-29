# יומן שיחה — סקירה ארכיטקטונית ותיקון categoryId

- **תאריך:** 2026-11-29
- **פרויקט:** smart-helpdesk-api
- **ענף:** master
- **סוג המשימה:** סקירת קוד (code review) + תיקון ממוקד

---

## שאלת המשתמש (1)

> Is there any business logic left inside the controllers, or structural validation within the services that should have been in Zod?

**תשובה:** בוצעה סקירה מלאה של מסלול הבקשה — routes ← schemas ← middleware ← controllers ← services ← repositories.

### Controllers: נקיים

שני הקונטרולרים ([categories.controller.js](src/controllers/categories.controller.js), [tickets.controller.js](src/controllers/tickets.controller.js))
לא מכילים לוגיקה עסקית. קוראים מ-`req`, קוראים לשירות, ומחזירים סטטוס + JSON.
הכלל "כרטיס חדש מתחיל בסטטוס `open`" נמצא במסלול היצירה (repository) ולא בקונטרולר, ו-`status` אינו מתקבל מהלקוח כלל. ✅

### Services: ממצאים

#### 1. `categoryId` ללא coercion — אי-התאמה מול Zod

- **מיקום:** [src/schemas/tickets.schema.js:6](src/schemas/tickets.schema.js#L6)
- **לפני:** `categoryId: z.number().int().positive()`
- **הבעיה:** כל מזהה אחר בפרויקט משתמש ב-`z.coerce.number()` (`ticketParamSchema`, `categoryParamSchema`).
  כתוצאה מכך `{"categoryId": "2"}` נכשל ב-Zod בעוד `{"categoryId": 2}` עובר — חוסר עקביות.
- **אחריות:** עניין מבני/טיפוסי, מקומו ב-Zod.

#### 2. `updateTicketStatus` ללא בדיקת מעברי סטטוס

- **מיקום:** [src/services/tickets.service.js:17-26](src/services/tickets.service.js#L17-L26)
- **הבעיה:** מתבצע `ticket.status = status` בלי בדיקת מעבר. CLAUDE.md מפרט במפורש
  "Whether a status transition is allowed" כאחריות השירות.
- **הבהרה:** ערך הסטטוס עצמו כן נבדק ב-Zod (enum) — זו **אינה** בעיית Zod אלא כלל עסקי חסר.
- **סטטוס:** לא טופל בסבב זה. ממתין להחלטת המשתמש לגבי כללי המעברים.

#### 3. `saveTicket` הוא no-op

- **מיקום:** [src/repositories/tickets.repository.js:27-29](src/repositories/tickets.repository.js#L27-L29)
- **הבעיה:** מחזיר את אותו אובייקט שהתקבל. מכיוון ש-`findTicketById` מחזיר reference למערך,
  המוטציה בשירות כבר חלה בפועל. תקין ל-in-memory, אך הדפוס לא ישרוד repository אמיתי ב-DB.

### מה שנכון **לא** להעביר ל-Zod

`categoryExists` ובדיקת שם כפול ב-[categories.service.js:9-13](src/services/categories.service.js#L9-L13)
הן כללי תחום בזמן ריצה (קיום רשומה, ייחודיות). CLAUDE.md אוסר להסיק קיום רשומה מ-Zod — לכן הן נשארות בשירות. ✅

### טבלת סיכום

| מיקום | הבעיה | התיקון |
|---|---|---|
| `tickets.schema.js:6` | `categoryId` בלי coercion, שלא כמו שאר המזהים | `z.coerce.number().int().positive()` |
| `tickets.service.js:17` | אין כלל מעברי סטטוס (CLAUDE.md מצפה לאחד) | להוסיף אם המפרט דורש; עם `AppError(409)` |
| `tickets.repository.js:27` | `saveTicket` הוא no-op שנשען על reference משותף | תקין ל-in-memory; לחזור אליו במעבר ל-DB |

---

## שאלת המשתמש (2)

> fix 1

### התיקון שהוחל

**קובץ:** [src/schemas/tickets.schema.js](src/schemas/tickets.schema.js)

```diff
- categoryId: z.number().int().positive(),
+ categoryId: z.coerce.number().int().positive(),
```

#### למה זה בטוח

`z.coerce.number()` על קלט שכבר מספר מתנהג כמו `z.number()` — כלומר `{"categoryId": 2}`
ממשיך לעבוד בדיוק כמו קודם. הקידוד רק *מוסיף* תמיכה במחרוזת מספרית: `{"categoryId": "2"}` יעבור ויומר ל-`2`.

#### מה נשאר מוגן

`z.coerce.number()` עדיין דוחה קלט לא-מספרי:

- `"abc"` → `NaN` → נכשל ב-`int()`
- `"-1"` → נכשל ב-`positive()`

הבדיקה המבנית נשארת מוחלטת.

#### סנכרון OpenAPI

לפי CLAUDE.md, שינוי בסכמה מחייב סנכרון `src/docs/openapi.json`.
שינוי `number` ל-`coerce.number` **אינו משנה את החוזה** — בשני המקרים השדה מתואר
כ-`type: integer, minimum: 1`, כי coercion הוא עניין של קלט פנימי ולא של סכימת OpenAPI.
לכן אין שינוי נדרש ב-openapi.json, אך מומלץ לוודא שהתיאור אכן `integer` עם `minimum: 1`.

---

## משימות פתוחות

- [ ] ממצא #2 — להוסיף שומר מעברי סטטוס ב-`updateTicketStatus` (ממתין להגדרת כללי המעברים).
- [ ] לוודא ש-`openapi.json` מתאר את `categoryId` כ-`integer` עם `minimum: 1`.
- [ ] (הצעה) בדיקות ב-`test/` המכסות את שני המקרים: `2` כמספר ו-`"2"` כמחרוזת.

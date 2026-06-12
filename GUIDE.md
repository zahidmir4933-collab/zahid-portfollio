# Zahid Ali Portfolio Guide

## Website open karna

1. Folder open karein: `outputs/portfolio`
2. Simple open ke liye `index.html` par double click karein.
3. Best preview ke liye terminal mein portfolio folder ke andar yeh command chalayein:

```powershell
node server.mjs
```

Phir browser mein open karein:

```text
http://127.0.0.1:8087
```

## Admin panel

1. Website par top menu mein `Admin` click karein.
2. Ya direct browser mein open karein:

```text
https://your-domain.com/admin.html
```

3. Admin email aur password enter karein:

```text
Email: zahidali151272@gmail.com
Password: Niha.786
```

Note: Yeh fixed package Node server ke sath bhi login karta hai aur simple `admin.html` double click/static preview mein bhi same email/password se admin panel open kar deta hai. Netlify par live saving ke liye neeche wala Netlify Functions setup use karein.

4. Agar password change karna ho to admin page par `Reset password` open karein, apni admin email enter karein, aur new password save karein.
5. Project title, category, description aur image add karein.
6. Image ke liye 3 options hain:
   - Online image link paste karein.
   - Local path paste karein, example: `assets/project-ui.svg`
   - Apni computer se image upload karein.
7. `Save Project` click karein.
8. Website page par wapas ja kar `Work` section mein project show hoga.

## Netlify live admin setup

Is version mein Netlify Functions aur Netlify Blobs storage add hai. Admin panel mein project add/edit/delete karne ke baad project website par direct show hoga, ecommerce product add jaisa.

Recommended Netlify deploy:

1. Is complete folder ko GitHub repo mein upload karein.
2. Netlify mein `Add new site` > `Import an existing project` se repo connect karein.
3. Build command blank rehne dein.
4. Publish directory: `.`
5. Deploy karein.

Important: Sirf drag-and-drop static upload se functions/dependencies run nahi hoti hain. Live admin saving ke liye GitHub connected Netlify deploy use karein.

Netlify environment variables mein yeh set kar sakte hain:

```text
ADMIN_EMAIL=zahidali151272@gmail.com
ADMIN_PASSWORD=your-private-password
ADMIN_TOKEN_SECRET=any-long-random-secret
```

Deploy ke baad yeh URL test karein:

```text
https://your-domain.com/api/health
```

Is par JSON response aana chahiye, example: `{"ok":true,"runtime":"netlify-functions"}`. Agar yeh response aa raha hai to admin project save live website par kaam karega.

## Other hosting note

Projects ko hosted website par sab visitors ke liye show karne ke liye backend zaroori hai. Is fixed package mein 2 backend options hain:

1. PHP/cPanel hosting: poora folder upload karein. `api` aur `data` folders bhi upload hone chahiye. Admin panel projects ko `data/projects.json` mein save karega aur website visitors ko wahi updated projects dikhayega.
2. Node hosting: included Node server use karein. Server `data/projects.json` file mein projects save karta hai.

Static-only hosting, jaise sirf HTML/CSS/JS without backend, globally projects save nahi kar sakti. Sab visitors ko updated projects dikhane ke liye Netlify Functions, PHP/cPanel hosting, ya Node hosting zaroori hai.

Important: Hosting par `dist` folder upload na karein. Is fixed package ka complete root folder upload karein jisme `index.html`, `admin.html`, `admin.js`, `app.js`, `api`, `data`, `assets`, aur `styles.css` sab included hain.

Upload ke baad browser mein yeh URL test karein:

```text
https://your-domain.com/api/health.php
```

Is par JSON response aana chahiye, example: `{"ok":true,...}`. Agar 404, 500, ya blank page aaye to hosting par PHP/API run nahi ho rahi, aur admin login live site par open nahi hoga.

Recommended start command:

```powershell
node server.mjs
```

## Password aur security

Password ab browser JavaScript mein show nahi hota. Zyada secure deployment ke liye hosting panel mein environment variables set karein:

```text
ADMIN_EMAIL=zahidali151272@gmail.com
ADMIN_PASSWORD=your-private-password
```

## WhatsApp contact

Website ka WhatsApp button is number par linked hai:

```text
+92 355 4176286
```

Link format:

```text
https://wa.me/923554176286
```

## Social profile links

Website mein yeh profile links WhatsApp ke paas aur contact section mein add hain:

```text
Upwork: https://www.upwork.com/freelancers/~01e4d918f152955d7e
LinkedIn: https://www.linkedin.com/in/zahid-a-b86a103ab/
Facebook: https://www.facebook.com/zahid.ali.mir.346662
```

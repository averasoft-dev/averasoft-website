AVERASOFT WEBSITE V1.0 — Acode + Firebase + GitHub Pages

গুরুত্বপূর্ণ:
এই ZIP-এ সম্পূর্ণ Frontend এবং Firebase সংযোগের কোড আছে। Firebase Project তৈরি ও কনফিগার না করা পর্যন্ত Admin Login, live visitor, ratings এবং app data কাজ করবে না।

১) Acode-এ ফোল্ডার তৈরি
AVERASOFT_WEBSITE নামে ফোল্ডার তৈরি করে ZIP-এর সব ফাইল একই folder structure অনুযায়ী রাখুন।

২) Firebase Project
- https://console.firebase.google.com/ এ যান।
- Create project করুন।
- Authentication > Sign-in method থেকে Email/Password এবং Anonymous চালু করুন।
- Authentication > Users থেকে আপনার Admin email/password দিয়ে একটি user তৈরি করুন।
- ওই user-এর UID কপি করুন।
- Project settings > Your apps > Web app তৈরি করে Firebase config কপি করুন।
- Realtime Database তৈরি করুন এবং database URL কপি করুন।

৩) Config বসান
assets/js/firebase-config.js ফাইলে apiKey, authDomain, databaseURL, projectId, messagingSenderId, appId বসান।
ADMIN_UID-তে Admin user-এর UID বসান।

৪) Security Rules
firestore.rules এবং database.rules.json ফাইলের PASTE_ADMIN_AUTH_UID_HERE-তে একই Admin UID বসান।
Firebase Console > Firestore Database > Rules-এ firestore.rules-এর বিষয়বস্তু Publish করুন।
Firebase Console > Realtime Database > Rules-এ database.rules.json-এর rules অংশ Publish করুন। প্রথমে stats/totalVisits-এ 0 মানটি তৈরি করুন, তারপর visitor counter কাজ করবে।

৫) প্রাথমিক Admin
Admin Login-এর জন্য Firebase Authentication-এ তৈরি করা Email এবং Password ব্যবহার করুন।
Admin page: https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/admin/

৬) ওয়েবসাইট প্রকাশ
- GitHub-এ public repository তৈরি করুন।
- এই ফোল্ডারের সব ফাইল upload করুন।
- Repository Settings > Pages > Deploy from a branch > main / root নির্বাচন করুন।
- কিছুক্ষণ পর GitHub Pages URL চালু হবে।

৭) অ্যাপ যোগ করা
Admin Panel-এ Application name, Category, Version, APK Download URL, Icon URL দিন।
APK GitHub Releases-এ upload করুন। প্রতিটি release asset 2 GB-এর কম হতে হবে।
Admin Panel থেকে APK binary সরাসরি Firebase-এ upload হয় না; এটি GitHub Release URL সংরক্ষণ করে।

৮) সীমাবদ্ধতা ও নিরাপত্তা
- Firebase Storage ব্যবহার করা হয়নি; logo ছোট WebP data হিসেবে Firestore-এ রাখা হয় (প্রায় 200 KB সীমা)।
- GitHub Releases-এ APK রাখুন; GitHub Release assets-এর প্রতিটি ফাইল 2 GB-এর কম হতে হবে।
- Download count হলো ওয়েবসাইটে ক্লিক/ইভেন্টের সংখ্যা, নিশ্চিত সফল ইনস্টল নয়।
- Rating একজন anonymous browser identity থেকে একবার জমা দেওয়ার চেষ্টা করে; এটি শক্তিশালী verified-user review system নয়।
- Visitor analytics আনুমানিক। Public website-এর client-side counters abuse-proof নয়।
- Firebase config browser-এ দৃশ্যমান থাকে; এটি স্বাভাবিক। আসল নিরাপত্তা Rules দিয়ে হয়।
- কখনো Firebase Admin SDK private key, service account JSON বা GitHub personal access token ওয়েবসাইটে রাখবেন না।
- Firebase Spark plan-এর Realtime Database-এ 100 simultaneous connections সীমা আছে।
- Custom domain কিনলে আলাদা খরচ হবে।

৯) Acode Preview
Firebase Authentication ও Hosting-এর মতো কিছু web API localhost বা HTTPS origin চায়। তাই Acode local preview-এ Firebase features কাজ না করলে GitHub Pages-এ deploy করে পরীক্ষা করুন।

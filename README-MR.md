# Live Dosti – 10 Stage Full Project ZIP

ही ZIP Live Dosti साठी विस्तारित Next.js starter project आहे. Android वर GitHub upload, Supabase, Vercel, Razorpay आणि LiveKit यासाठी सर्व आवश्यक फाइल्स दिल्या आहेत.

## Android + GitHub
1. ZIP डाउनलोड करून Android File Manager मध्ये Extract करा.
2. GitHub मध्ये `Live-Dosti` repository तयार करा/उघडा.
3. `Add file` → `Upload files`.
4. Extract केलेल्या folder मधील सर्व files आणि folders निवडा. ZIP file स्वतः upload करू नका.
5. Commit changes करा.

## Supabase Database
1. Supabase project → SQL Editor → New query.
2. `supabase/schema.sql` पूर्ण paste करा आणि Run करा.
3. Authentication → Providers मध्ये Email सुरू ठेवा.
4. Database → Replication मध्ये `chat_messages` साठी Realtime सुरू करा.
5. Project Settings → API मधून Project URL आणि anon/publishable key घ्या.
6. `profiles` आणि `wallets` साठी user row onboarding trigger / trusted server-side provisioning तयार करा. Profile page upsert करते; wallet purchase function wallet row तयार करते.

## Vercel
1. Vercel → Add New Project → GitHub `Live-Dosti` import.
2. Framework Next.js ठेवा.
3. Environment Variables मध्ये `.env.example` मधील सर्व values भरा.
4. Deploy करा. प्रत्येक env बदलानंतर Redeploy करा.

## Razorpay
1. Razorpay account व business KYC पूर्ण करा.
2. सुरुवातीला Test Mode keys वापरा.
3. Key ID, Key Secret आणि webhook secret Vercel env मध्ये ठेवा.
4. Dashboard मध्ये webhook URL `https://YOUR-DOMAIN/api/payment/webhook` जोडा आणि `payment.captured` event निवडा.
5. Test payment करून order verification आणि webhook idempotency तपासा.
6. Live Mode पूर्वी provider कडून या business model साठी स्पष्ट written approval घ्या.

## LiveKit
1. LiveKit Cloud project तयार करा.
2. `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` Vercel env मध्ये भरा.
3. Call page सध्या room token आणि video conference UI देते.

## Admin
1. तुमचे खाते Register करा आणि Login करा.
2. Supabase → Authentication → Users मधून तुमचा user UUID copy करा.
3. SQL Editor मध्ये `insert into public.admin_users(user_id) values ('YOUR_UUID');` चालवा.
4. `/admin` उघडा.

## 10 Stages स्थिती
1. Responsive website + homepage – समाविष्ट.
2. Supabase Auth, profile आणि schema – समाविष्ट.
3. Supabase Realtime text chat UI – समाविष्ट; Realtime replication चालू करा.
4. LiveKit video room UI/token – समाविष्ट; invite/peer matching production hardening बाकी.
5. Razorpay order + checkout + signature verification + webhook – समाविष्ट; test mode मध्ये पूर्ण end-to-end पडताळणी आवश्यक.
6. Server-side SQL token debit RPC – समाविष्ट; परंतु scheduled billing loop आणि disconnect enforcement जोडणे आवश्यक.
7. Admin member listing + reports table/form – अंशतः समाविष्ट; moderation actions/report queue UI पुढील hardening.
8. Terms, Privacy, Refund template pages + 18+ checkbox – समाविष्ट; legal review व policy details भरावेत.
9. RLS, server-only secrets, signature checks, atomic SQL operations – पाया समाविष्ट; independent security audit व rate limiting बाकी.
10. Deployment instructions – समाविष्ट; domain, provider approval, tests व production launch manual.

## अत्यंत महत्त्वाचे
ही सर्व 10 stages ची code foundation आहे; पण ही स्वतंत्रपणे audited किंवा production-certified सेवा नाही. खासकरून प्रत्येक मिनिटाला `/api/video-bill` सुरक्षित server scheduler/worker कडून call करणे, video room मध्ये दोन्ही पक्षांची consent तपासणे, disconnect वर session बंद करणे, refunds/disputes हाताळणे, rate limiting आणि moderation operations पूर्ण करणे आवश्यक आहे. सध्या client स्वतः billing endpoint call करू शकतो, म्हणून automated trusted billing worker शिवाय paid video calls live करू नका.
`SUPABASE_SERVICE_ROLE_KEY`, Razorpay secrets आणि LiveKit secrets कधीही GitHub मध्ये commit करू नका. `.env*` gitignore मध्ये आहे.

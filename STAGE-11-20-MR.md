# Live Dosti – Stage 11 ते 20 (मराठी सूचना)

## आधी सुरक्षित Copy ठेवा
GitHub मधील सध्याचा project delete करू नका. नवीन ZIP extract करून त्यातील फाइल्स/फोल्डर्स त्याच `Live-Dosti` repository मध्ये upload करा. विचारल्यास existing files overwrite करा. Commit changes करा.

## Supabase Migration
1. Supabase → SQL Editor → New query.
2. `supabase/stage-11-20.sql` मधील पूर्ण SQL paste करा.
3. Run करा. Error आल्यास पुढे जाऊ नका; screenshot पाठवा.

## Vercel
1. Vercel → Live-Dosti → Settings → Environment Variables.
2. `CRON_SECRET` नावाचा नवीन variable जोडा. लांब random secret तयार करा; तो कोणालाही किंवा GitHub मध्ये देऊ नका.
3. Save → Deployments → Redeploy.
4. Vercel Cron logs तपासा. तुमच्या plan वर every-minute cron supported आहे याची खात्री करा.

## नवीन पेज
- `/search` मित्र शोधण्यासाठी
- `/inbox` call invitations पाहण्यासाठी
- `/history` token transaction history
- `/upload-photo` profile photo upload

## या ZIP मधील 10 Stage
11 Automatic billing worker endpoint + SQL function.
12 Call invitation create/incoming/accept/decline APIs.
13 Online heartbeat endpoint आणि presence table.
14 Friend search API/page.
15 User block API/table.
16 Report review metadata आणि existing report intake.
17 Profile photo storage bucket + upload page.
18 Admin-only token adjustment API/RPC.
19 Token transaction history API/page.
20 Vercel cron config + migration + deployment guide.

## महत्त्वाच्या मर्यादा
ही 10 stages ची पुढील code foundation आहे, production-certified website नाही. Existing call page ला invitation room शी पूर्ण जोडणे, heartbeat UI, प्रत्येक message/call endpoint मध्ये block enforcement, admin report queue/actions, scheduler चालू असल्याची पडताळणी, disconnect webhook, tests, security audit आणि payment refund/dispute workflow अजून करणे आवश्यक आहे. Paid calls live करण्यापूर्वी trusted scheduler/worker आणि LiveKit disconnect handling end-to-end test करा. Payment provider कडून या व्यवसाय मॉडेलची लेखी मान्यता मिळवा.
Secrets (Supabase service role, Razorpay, LiveKit, CRON_SECRET) GitHub मध्ये कधीही upload करू नका.

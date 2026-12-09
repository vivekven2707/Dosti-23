# 10 Stage Checklist
- [x] Stage 1: Next.js responsive website shell
- [x] Stage 2: Supabase Auth/profile/database base
- [x] Stage 3: Realtime chat UI and database policies
- [x] Stage 4: LiveKit room token + video conference UI
- [x] Stage 5: Razorpay checkout order + signature verification + webhook credit RPC
- [x] Stage 6: Atomic server-side SQL billing RPC at 5 tokens/minute
- [x] Stage 7: Admin gate/member listing + user reporting intake
- [x] Stage 8: 18+ confirmation + legal policy template pages
- [x] Stage 9: RLS, secret separation, idempotent payment credit foundation
- [x] Stage 10: GitHub/Vercel/Supabase/provider deployment instructions

Production blockers still requiring implementation/testing:
- Trusted scheduler/worker must invoke billing RPC on schedule and close call sessions on disconnect.
- Match both caller/callee into the same authorized LiveKit room.
- Enforce age verification, consent, moderation queue, report actions, blocking and rate limits.
- Validate webhook notes/ownership and reconcile payment/order state against Razorpay API.
- Obtain provider approval for paid live video/social entertainment business model.
- Legal review, privacy contact, refund policy, security audit, load tests and backup plan.

# Folio production frontend

The frontend runs on Vercel at `https://folio.awaisnazir.tech`. Follow the
backend runbook for the coordinated Azure and Vercel cutover.
[Folio production rollout](https://github.com/Awais-Nazir/knowledge-assistant/blob/feature/folio/deployment/PRODUCTION.md)

## Vercel environment

Use the Next.js preset and Node.js 24.x. Vercel installs from
`package-lock.json` using the repository's `npm ci` setting. Set these on
the project's **Production** environment before promoting the exact release.

```dotenv
NEXT_PUBLIC_API_URL=https://api-ai-rag.awaisnazir.tech/api/v1
NEXT_PUBLIC_AUTH_PROVIDER=clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_REPLACE_ME
```

Set `NEXT_PUBLIC_FOLIO_BILLING_WHATSAPP` only when you have a business number
you want customers to see. Use the international number with its country code.
The upgrade page offers email and explains how to pay a confirmed quote by
Raast. Send the recipient details with the quote.

The matching Clerk secret and issuer are backend settings. After Azure passes
its HTTPS checks, select the verified frontend commit in Vercel's Deployments
view and promote it to production. Verify the production host with email-code
and Google sign-in, a document upload, one private answer, the signed-out
hosted link, and the bubble on the approved domain.
[Vercel production promotion](https://vercel.com/docs/deployments/promoting-a-deployment)

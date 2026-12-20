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

## Organic search after deployment

1. Open [robots.txt](https://folio.awaisnazir.tech/robots.txt) and the
   [sitemap](https://folio.awaisnazir.tech/sitemap.xml) on the production host.
   Both should return HTTP 200. Test the homepage and guides as a signed-out
   visitor. Their canonical URLs should use the production domain. Sign-in,
   workspace, and customer chat routes should send noindex.
2. In [Google Search Console](https://search.google.com/search-console), select
   the verified property covering folio.awaisnazir.tech or add a URL-prefix
   property for that HTTPS host. Submit the sitemap in **Sitemaps**. Inspect
   the homepage and both guides in **URL Inspection** and request indexing
   once for each. [Google verification](https://support.google.com/webmasters/answer/9008080)
   · [Request indexing](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)
3. In [Bing Webmaster Tools](https://www.bing.com/webmasters), import the
   verified Google property or verify it directly. Check sitemap processing,
   then use **AI Performance** to see whether Microsoft AI results cite
   either guide. Consider IndexNow once content changes often enough to warrant
   automated notifications. [Bing setup](https://blogs.bing.com/webmaster/2025/6/Start-Using-Bing-Webmaster-Tools-to-Improve-Your-Site-Visibility/)
   · [AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/)
4. Each week, look at query impressions and clicks by landing page in Search
   Console, guide visits and referrers in the existing Vercel Web Analytics,
   and actual admissions demo enquiries in the Folio inbox. Ask qualified
   enquiries where they found Folio. Record demos, activated workspaces
   (published link or installed widget), and paid conversions where attribution
   is known. Record unknown sources as unknown. A pageview or AI citation is
   an early signal. Judge the channel by qualified conversations and conversions.

### Publicity for the first month

| Page | Search intent to test | Where to share it |
| --- | --- | --- |
| Home | PDF chatbot for my website, business PDF chatbot | Folio project entry on the founder's portfolio and relevant demo links |
| PDF setup guide | Turn a PDF into a chatbot, embed a PDF chatbot | Founder walkthrough with a short clip showing one supported answer and one fallback |
| Admissions guide | Admissions FAQ chatbot, course enquiry chatbot | Training-centre operators and web studios that build academy sites |

The phrases above are hypotheses from buyer language and a manual search
results review. Search Console impressions and conversations with training
centres will show which problems deserve more coverage. The generic PDF chatbot
results already contain several tools with similar claims. Reserve the next
new page for a real question from prospects or a pilot result you can publish
with permission.

- **Founder post draft.** “If you run admissions, what question do you answer
  most often when a new batch opens? I put together a one-course FAQ template
  covering format, prerequisites, fees, and trial classes. It includes the
  questions I’d still send to a person, like a live seat count. You can use the
  template with your existing FAQ or follow the Folio pilot. [Guide and template](https://folio.awaisnazir.tech/guides/admissions-faq-chatbot?utm_source=linkedin&utm_medium=organic_social&utm_campaign=admissions_faq)”
- **Partner distribution.** Offer the outline to training providers and web
  studios once you know their admissions workflow. Ask whether it is worth
  including in their own setup resources. Follow up with a joint walkthrough
  or a case study only after a pilot produces a result both sides can verify.
- **Product directories.** Reuse the existing product recordings for a
  Product Hunt listing after the live guide and signup flow are checked.
  Treat the launch as a source of product feedback and measure it separately
  from prospect referrals. [Product Hunt posting guide](https://help.producthunt.com/en/articles/479557-how-to-post-a-product)

Google's AI search features use the same indexing eligibility as Search.
ChatGPT search uses a separate crawler, OAI-SearchBot, which the Folio robots
file permits. Crawl access and sitemap submission give discovery systems
routes to the pages. Rankings and citations are measured after launch.
[Google AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
· [OpenAI crawler documentation](https://developers.openai.com/api/docs/bots)

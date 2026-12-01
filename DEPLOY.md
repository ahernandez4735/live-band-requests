# Deploy checklist

About 30 minutes, all free tiers. Do the steps in order; each one needs a value from the step before.

## 1. Create three accounts (sign in with GitHub on each)

- [ ] **Supabase** at supabase.com: database and band sign-in.
- [ ] **Vercel** at vercel.com (Hobby plan): hosts the site.
- [ ] **Resend** at resend.com: sends the sign-in emails.

## 2. Supabase: create the database

1. **New project.** Pick a region near your gigs and save the database password somewhere safe.
2. **SQL Editor > New query**: paste all of `supabase/migrations/20261008000000_init.sql` and click **Run**. It should end with "Success. No rows returned".
3. **Project Settings > API Keys**: copy the **Project URL**, the **anon / publishable** key, and the **service_role / secret** key. Keep the secret one private.

## 3. Vercel: put the site online

1. **Add New > Project**, import `ahernandez4735/live-band-requests`.
2. Before clicking Deploy, open **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL from 2.3 |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon / publishable key |
   | `SUPABASE_SERVICE_ROLE_KEY` | service_role / secret key |
   | `NEXT_PUBLIC_SITE_URL` | leave out for now |

3. **Deploy**. Note the address it gives you, like `https://live-band-requests.vercel.app`.
4. Add `NEXT_PUBLIC_SITE_URL` = that address, then **Deployments > ... > Redeploy**. QR codes use this, so set it before printing a sign.

## 4. Supabase: point sign-in at the site

**Authentication > URL Configuration**

- Site URL: your Vercel address.
- Redirect URLs: add `https://<your address>/**` and `http://localhost:3000/**`.

**Authentication > Emails > Templates**: paste `supabase/templates/magic_link.html` into **Magic Link**, and `supabase/templates/confirm_signup.html` into **Confirm signup**. These links work even when the email is opened on another device, and include a code to type as a backup.

## 5. Resend: deliver the emails

Supabase's built-in sender only delivers a few emails an hour, so real bands need this.

1. **Domains > Add domain.** Resend only sends to other people from a domain you own. If you don't have one yet, buy one (about $10 a year, at Vercel, Cloudflare or Namecheap) and add the DNS records Resend shows. Until then, Resend can only send to your own sign-up address, which is enough to test alone.
2. **API Keys > Create**, with sending access.
3. In Supabase, **Authentication > Emails > SMTP Settings**, turn on custom SMTP:
   - Host `smtp.resend.com`, port `465`, username `resend`, password = the Resend API key
   - Sender email: `bands@<your domain>` (or `onboarding@resend.dev` while testing alone)
   - Sender name: `Live Band Requests`
4. **Authentication > Rate Limits**: raise "emails per hour" if you expect more than a handful of band sign-ins.

## 6. Check it works

- [ ] Open your Vercel address, go to `/band`, sign in with your email. The email arrives from Resend.
- [ ] Create a band, add a few songs, create a gig, **Go live**.
- [ ] On a phone (on mobile data), open your band link `/b/<your-band>` and join with the gig's 4-digit code.
- [ ] Request a song, vote, and see it on the band dashboard. Tap Next and check lyrics on the phone.

## Later

- **Own domain**: add it in Vercel > Domains, then update `NEXT_PUBLIC_SITE_URL`, Supabase's Site URL and redirect URLs, and redeploy. Do this before printing QR signs, so the code never changes.
- **Supabase free projects pause after a week with no activity.** Open the dashboard and restore it before a gig if it's been quiet, or move to the paid plan once bands rely on it.

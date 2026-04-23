# Deploy Your Pricing Widget to Vercel

## What's in This Folder

- `index.html` — Your pricing estimate widget (ready to go)
- `api/lead.js` — Serverless function that sends leads to JobNimbus
- `vercel.json` — Tells Vercel how to serve everything

## Step-by-Step Deployment

### 1. Create a Vercel Account
- Go to **vercel.com** and click **Sign Up**
- Sign up with your Google account (easiest)

### 2. Deploy the Project
- Once logged in, go to **vercel.com/new**
- You'll see an option to **Upload** — click it
- Drag and drop this entire **vercel-deploy** folder onto the upload area
- Vercel will auto-detect the project and start deploying

### 3. Add Your JobNimbus API Key
This is the one critical step — your API key needs to be stored securely as an environment variable.

- After deploy, go to your project in Vercel dashboard
- Click **Settings** → **Environment Variables**
- Add a new variable:
  - **Name:** `JOBNIMBUS_API_KEY`
  - **Value:** `mobyowoaxpt5mf8c`
  - **Environments:** Check all three (Production, Preview, Development)
- Click **Save**
- Go to **Deployments** tab → click the three dots on your latest deployment → **Redeploy**

### 4. Test It
- Visit your Vercel URL (something like `your-project.vercel.app`)
- Run through the estimator, fill in your own info
- Check JobNimbus — you should see a new contact with source "Online Pricing Tool"

### 5. Add a Custom Domain (Optional)
- In Vercel, go to **Settings** → **Domains**
- Add `estimate.myidealpros.com` (or whatever you prefer)
- Vercel will show you a DNS record to add
- Go to your domain registrar (GoDaddy, Cloudflare, etc.)
- Add a **CNAME** record: `estimate` → `cname.vercel-dns.com`
- Wait a few minutes for DNS to propagate
- Vercel handles HTTPS automatically

### 6. Embed in WordPress
Once your custom domain is live, add this to an Elementor Custom HTML widget:

```html
<iframe
  src="https://estimate.myidealpros.com"
  width="100%"
  height="900"
  style="border:none; border-radius:5px;"
  loading="lazy"
  title="Ideal Roof & Exterior Pros Pricing Estimator">
</iframe>
```

## What Happens When a Homeowner Uses the Tool

1. They pick their service and answer questions
2. They enter their name, email, phone, and ZIP
3. They get a branded PDF estimate (downloads in browser)
4. Behind the scenes, their info is sent to your Vercel function
5. The function pushes it to JobNimbus as a new contact
6. In JobNimbus, the contact shows up with:
   - Source: "Online Pricing Tool"
   - Status: "Lead"
   - Tags: "Online Estimate" + the service type
   - A note with their full estimate details

## Already Configured

- Phone number: (720) 316-5455
- Calendly: calendly.com/idealsalesteam
- EmailJS: Removed (not needed)
- PDF download: Works in browser, no email required

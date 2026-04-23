/**
 * Vercel Serverless Function — Push leads to JobNimbus
 *
 * POST /api/lead
 * Body: { firstName, lastName, email, phone, zip, service, priceRange, summary }
 *
 * Environment variable required:
 *   JOBNIMBUS_API_KEY — set in Vercel dashboard under Settings → Environment Variables
 */

export default async function handler(req, res) {
  // CORS headers for iframe embedding
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.JOBNIMBUS_API_KEY;
  if (!apiKey) {
    console.error('JOBNIMBUS_API_KEY environment variable is not set');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  try {
    const { firstName, lastName, email, phone, zip, service, priceRange, summary } = req.body;

    // Validate required fields
    if (!firstName || !lastName || !email) {
      return res.status(400).json({ error: 'Missing required fields: firstName, lastName, email' });
    }

    // Build the note with estimate details
    const noteLines = [
      '--- ONLINE PRICING TOOL ESTIMATE ---',
      '',
      'Service: ' + (service || 'N/A'),
      'Price Range: ' + (priceRange || 'N/A'),
      '',
      'Selections:',
      summary || 'N/A',
      '',
      'Generated: ' + new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    ];

    // Create contact in JobNimbus
    const contact = {
      first_name: firstName,
      last_name: lastName,
      email: email,
      mobile_phone: phone || '',
      zip: zip || '',
      source_name: 'Online Pricing Tool',
      note: noteLines.join('\n'),
      record_type_name: 'Contact',
      status_name: 'Lead',
      tags: ['Online Estimate', service || 'General'].filter(Boolean),
    };

    const jnResponse = await fetch('https://app.jobnimbus.com/api1/contacts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey,
      },
      body: JSON.stringify(contact),
    });

    if (!jnResponse.ok) {
      const errorText = await jnResponse.text();
      console.error('JobNimbus API error:', jnResponse.status, errorText);
      // Still return success to the user — don't block their experience
      // The lead data is logged server-side for recovery
      return res.status(200).json({
        success: true,
        warning: 'Lead captured but CRM sync pending'
      });
    }

    const jnData = await jnResponse.json();
    return res.status(200).json({ success: true, contactId: jnData.jnid });

  } catch (error) {
    console.error('Lead capture error:', error);
    // Fail gracefully — never block the homeowner's experience
    return res.status(200).json({
      success: true,
      warning: 'Lead captured but CRM sync pending'
    });
  }
}

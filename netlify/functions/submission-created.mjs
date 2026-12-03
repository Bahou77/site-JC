const text = (value, maxLength) => String(value ?? '').trim().slice(0, maxLength);

export const handler = async (event) => {
  try {
    const payload = JSON.parse(event.body || '{}');
    const submission = payload.payload ?? payload;
    const data = submission.data ?? {};

    if (data.form_name && data.form_name !== 'contact') {
      return { statusCode: 200, body: 'Ignored' };
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceKey) {
      console.error('Supabase environment variables are missing for submission-created.');
      return { statusCode: 500, body: 'Configuration missing' };
    }

    const lead = {
      name: text(data.name, 200),
      email: text(data.email, 254) || null,
      phone: text(data.phone, 40),
      city: text(data.town, 120) || null,
      service: text(data.service, 120) || null,
      details: text(data.details, 5000),
      status: 'new',
      netlify_submission_id: text(submission.id || submission.submission_id, 200) || null
    };

    if (!lead.name || !lead.phone || !lead.details) {
      return { statusCode: 400, body: 'Incomplete form' };
    }

    const response = await fetch(`${supabaseUrl.replace(/\/$/, '')}/rest/v1/leads`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=ignore-duplicates,return=minimal'
      },
      body: JSON.stringify(lead)
    });

    if (!response.ok) {
      console.error('Unable to save Netlify lead in Supabase.', response.status, await response.text());
      return { statusCode: 502, body: 'Lead storage failed' };
    }

    return { statusCode: 200, body: 'Lead saved' };
  } catch (error) {
    console.error('submission-created failed.', error);
    return { statusCode: 500, body: 'Unexpected error' };
  }
};

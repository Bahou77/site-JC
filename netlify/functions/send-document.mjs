const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  body
});

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return json(405, 'Méthode non autorisée.');
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const token = event.headers.authorization?.replace(/^Bearer\s+/i, '');

  if (!supabaseUrl || !serviceKey || !resendKey || !fromEmail) {
    return json(503, 'La configuration email n’est pas encore terminée.');
  }
  if (!token) {
    return json(401, 'Authentification requise.');
  }

  try {
    const userResponse = await fetch(`${supabaseUrl.replace(/\/$/, '')}/auth/v1/user`, {
      headers: { apikey: serviceKey, Authorization: `Bearer ${token}` }
    });
    if (!userResponse.ok) {
      return json(401, 'Session invalide.');
    }
    const user = await userResponse.json();

    const adminResponse = await fetch(
      `${supabaseUrl.replace(/\/$/, '')}/rest/v1/app_admins?user_id=eq.${encodeURIComponent(user.id)}&select=user_id`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
    );
    const admins = adminResponse.ok ? await adminResponse.json() : [];
    if (!admins.length) {
      return json(403, 'Compte non autorisé.');
    }

    const body = JSON.parse(event.body || '{}');
    const recipient = String(body.recipient || '').trim();
    const kind = body.kind === 'devis' ? 'devis' : 'facture';
    const number = String(body.number || '').trim().slice(0, 60);
    const filename = String(body.filename || `${kind}-${number}.pdf`).replace(/[^a-zA-Z0-9_.-]/g, '_').slice(0, 120);
    const pdfBase64 = String(body.data || '');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(recipient) || !pdfBase64 || !number) {
      return json(400, 'Document invalide.');
    }
    if (pdfBase64.length > 12_000_000) {
      return json(413, 'Document trop volumineux.');
    }

    const subject = `${kind === 'devis' ? 'Votre devis' : 'Votre facture'} ${number} — JCB`;
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: `JCB Multiservices <${fromEmail}>`,
        to: [recipient],
        subject,
        html: `<p>Bonjour,</p><p>Veuillez trouver en pièce jointe votre ${kind} <strong>${number}</strong>.</p><p>Restant à votre disposition,<br>JCB Élagage Abattage Multiservices</p>`,
        attachments: [{ filename, content: pdfBase64 }]
      })
    });

    if (!response.ok) {
      console.error('Resend document email failed.', response.status, await response.text());
      return json(502, 'L’envoi de l’email a échoué.');
    }
    return json(200, 'Document envoyé.');
  } catch (error) {
    console.error('send-document failed.', error);
    return json(500, 'Erreur interne.');
  }
};

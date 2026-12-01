import { sendMail } from '../_utils/mail.js';

export async function onRequestPost({ request, env }) {
  const { firstName, lastName, email, phone, company, products, message } = await request.json().catch(() => ({}));

  if (!firstName || !lastName || !email) {
    return Response.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const lines = [
    `Name: ${firstName} ${lastName}`,
    `E-Mail: ${email}`,
    phone && `Telefon: ${phone}`,
    company && `Firma: ${company}`,
    products?.length > 0 && `Interessiert an: ${products.join(', ')}`,
    '',
    message || '',
  ].filter(Boolean);

  try {
    await sendMail(env, {
      to: env.EMAIL_RECEIVER,
      replyTo: email,
      subject: `Produktanfrage von ${firstName} ${lastName}`,
      text: lines.join('\n'),
    });
    return Response.json({ ok: true });
  } catch (err) {
    console.error('Inquiry email failed', err);
    return Response.json({ error: 'Send failed' }, { status: 500 });
  }
}

export async function onRequestGet() {
  return Response.json({ error: 'Method not allowed' }, { status: 405, headers: { Allow: 'POST' } });
}

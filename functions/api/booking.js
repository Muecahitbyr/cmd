import { sendMail } from '../_utils/mail.js';

export async function onRequestPost({ request, env }) {
  const { name, email, phone, service, date, time, message } = await request.json().catch(() => ({}));

  if (!name || !email || !phone) {
    return Response.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const lines = [
    `Name: ${name}`,
    `E-Mail: ${email}`,
    `Telefon: ${phone}`,
    service && `Dienstleistung: ${service}`,
    date && `Wunschdatum: ${date}`,
    time && `Uhrzeit: ${time}`,
    '',
    message || '',
  ].filter(Boolean);

  try {
    await sendMail(env, {
      to: env.EMAIL_RECEIVER,
      replyTo: email,
      subject: `Terminanfrage von ${name}`,
      text: lines.join('\n'),
    });
    return Response.json({ ok: true });
  } catch (err) {
    console.error('Booking email failed', err);
    return Response.json({ error: 'Send failed' }, { status: 500 });
  }
}

export async function onRequestGet() {
  return Response.json({ error: 'Method not allowed' }, { status: 405, headers: { Allow: 'POST' } });
}

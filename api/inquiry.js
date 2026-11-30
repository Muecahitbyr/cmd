import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { firstName, lastName, email, phone, company, products, message } = req.body || {};

  if (!firstName || !lastName || !email) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp-relay.brevo.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.BREVO_SMTP_LOGIN,
      pass: process.env.BREVO_SMTP_KEY,
    },
  });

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
    await transporter.sendMail({
      from: `"CMD Website" <${process.env.BREVO_SENDER}>`,
      to: process.env.BREVO_RECEIVER,
      replyTo: email,
      subject: `Produktanfrage von ${firstName} ${lastName}`,
      text: lines.join('\n'),
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Inquiry email failed', err);
    return res.status(500).json({ error: 'Send failed' });
  }
}

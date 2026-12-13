import nodemailer from 'nodemailer'
import 'dotenv/config'

const port = Number(process.env.MAIL_PORT) || 465

// Gmail: smtp.gmail.com, port 465 (secure) with an App Password
const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port,
  secure: port === 465,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
})

// Visitors can type anything, so escape before putting it in HTML
const escapeHtml = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

export async function sendEnquiryMail(enquiry) {
  const { name, phone, email, company, product_title, message } = enquiry

  const text = [
    'New enquiry from the website',
    '',
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Email: ${email}`,
    `Company: ${company || 'Not given'}`,
    `Product: ${product_title}`,
    '',
    'Message:',
    message,
  ].join('\n')

  const html = `
    <h3>New enquiry from the website</h3>
    <table cellpadding="6" style="border-collapse:collapse">
      <tr><td><b>Name</b></td><td>${escapeHtml(name)}</td></tr>
      <tr><td><b>Phone</b></td><td>${escapeHtml(phone)}</td></tr>
      <tr><td><b>Email</b></td><td>${escapeHtml(email)}</td></tr>
      <tr><td><b>Company</b></td><td>${escapeHtml(company || 'Not given')}</td></tr>
      <tr><td><b>Product</b></td><td>${escapeHtml(product_title)}</td></tr>
    </table>
    <p><b>Message</b></p>
    <p style="white-space:pre-wrap">${escapeHtml(message)}</p>`

  await transporter.sendMail({
    from: `"Kelsons Website" <${process.env.MAIL_USER}>`,
    to: process.env.MAIL_TO,
    replyTo: email, // pressing Reply answers the customer directly
    subject: `New Enquiry: ${product_title} - ${name}`,
    text,
    html,
  })
}

// Mail 2: "we got your enquiry" -> sent to the visitor who filled the form
export async function sendAcknowledgementMail({ name, email, product_title, message }) {
  const text = [
    `Dear ${name},`,
    '',
    `Thank you for contacting Kelsons. We have received your enquiry about: ${product_title}.`,
    'Our team will get back to you shortly.',
    '',
    'Your message:',
    message,
    '',
    'Regards,',
    'Kelsons',
  ].join('\n')

  const html = `
    <p>Dear ${escapeHtml(name)},</p>
    <p>Thank you for contacting Kelsons. We have received your enquiry about: <b>${escapeHtml(product_title)}</b>.<br>
    Our team will get back to you shortly.</p>
    <p><b>Your message:</b></p>
    <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
    <p>Regards,<br>Kelsons</p>`

  await transporter.sendMail({
    from: `"Kelsons" <${process.env.MAIL_USER}>`,
    to: email,
    replyTo: process.env.MAIL_TO, // if the visitor presses Reply, it reaches the company
    subject: 'We received your enquiry - Kelsons',
    text,
    html,
  })
}

// Mail 3: the admin's reply -> sent to the visitor
export async function sendReplyMail({ name, email, product_title, original, reply }) {
  const text = [`Dear ${name},`, '', reply, '', 'Regards,', 'Kelsons', '', '----- Your enquiry -----', original].join('\n')

  const html = `
    <p>Dear ${escapeHtml(name)},</p>
    <p style="white-space:pre-wrap">${escapeHtml(reply)}</p>
    <p>Regards,<br>Kelsons</p>
    <hr>
    <p style="color:#666"><b>Your enquiry</b><br><span style="white-space:pre-wrap">${escapeHtml(original)}</span></p>`

  await transporter.sendMail({
    from: `"Kelsons" <${process.env.MAIL_USER}>`,
    to: email,
    replyTo: process.env.MAIL_TO,
    subject: `Re: Your enquiry about ${product_title}`,
    text,
    html,
  })
}

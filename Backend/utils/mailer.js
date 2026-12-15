import nodemailer from 'nodemailer'
import 'dotenv/config'
import { escapeHtml, acknowledgementEmail } from './emailTemplates.js'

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

// Mail 2: "we received your enquiry" -> sent to the visitor who filled the form (HTML template)
export async function sendAcknowledgementMail({ name, email, product_title, message, reference }) {
  // the date is shown in India time, whatever time zone the server runs in
  const receivedAt = new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(new Date())

  const { html, text } = acknowledgementEmail({ name, product_title, message, reference, receivedAt })

  await transporter.sendMail({
    from: `"Kelsons" <${process.env.MAIL_USER}>`,
    to: email,
    replyTo: process.env.MAIL_TO, // if the visitor presses Reply, it reaches the company
    subject: `We received your enquiry - ${product_title} (${reference})`,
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

import nodemailer from 'nodemailer'
import 'dotenv/config'

const port = Number(process.env.MAIL_PORT) || 465

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || "smtp.gmail.com",
  port,
  secure: port === 465,
  auth: {
    user: process.env.MAIL_USER || "atharvniprul74@gmail.com",
    pass: process.env.MAIL_PASS || "hbzq dsix tnnz ajbz",
  },
})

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
    from: `"Kelsons Website" <${process.env.MAIL_USER || "atharvniprul74@gmail.com"}>`,
    to: process.env.MAIL_TO || "atharvniprul74@gmail.com",
    replyTo: email,
    subject: `New Enquiry: ${product_title} - ${name}`,
    text,
    html,
  })
}

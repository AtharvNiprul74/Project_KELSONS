// Email templates for the site.
// Emails use tables and inline styles, because most email apps ignore modern CSS.
// Change the colours and contact details in one place below.

const COLORS = {
  navy: '#0f1f3d',
  orange: '#f26b1d',
  text: '#1f2a3d',
  muted: '#5b6678',
  soft: '#f3f5f9',
  line: '#e4e8f0',
}

// Keep these in step with Frontend/src/data/company.js
const COMPANY = {
  name: 'KELSONS',
  fullName: 'Kelsons Engineers and Fabricators',
  tagline: 'When You Think Foundry... Think KELSONS',
  address: 'Shiroli MIDC, Kolhapur - 416122',
  phone: '+91 - 9822112162',
  phoneLink: '+919822112162',
  email: 'rbkkelsons@gmail.com',
  contactPerson: 'Mr. K. Ravikumar',
}

// Visitors can type anything, so escape before putting it in HTML
export const escapeHtml = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

// Shows the enquiry id as a short reference, e.g. KL-3F9A2C1B
export const referenceCode = (id = '') => 'KL-' + String(id).slice(0, 8).toUpperCase()

// Shared top and bottom of every email, so all the emails look the same
function layout(inner, preheader = '') {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(COMPANY.name)}</title>
</head>
<body style="margin:0; padding:0; background:${COLORS.soft}; font-family:Arial, Helvetica, sans-serif; color:${COLORS.text};">
  <div style="display:none; max-height:0; overflow:hidden; opacity:0;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.soft}; padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px; width:100%; background:#ffffff; border-radius:12px; overflow:hidden;">

          <!-- header -->
          <tr>
            <td style="background:${COLORS.navy}; padding:24px 28px;">
              <div style="font-size:26px; font-weight:bold; letter-spacing:1px; color:#1fb5a9;">${COMPANY.name}</div>
              <div style="font-size:12px; color:#b9c5dc; margin-top:4px;">${escapeHtml(COMPANY.tagline)}</div>
            </td>
          </tr>
          <tr><td style="height:4px; background:${COLORS.orange}; font-size:0; line-height:0;">&nbsp;</td></tr>

          ${inner}

          <!-- footer -->
          <tr>
            <td style="background:${COLORS.navy}; padding:22px 28px; font-size:12px; color:#b9c5dc; line-height:1.6;">
              <div style="font-weight:bold; color:#ffffff;">${escapeHtml(COMPANY.fullName)}</div>
              <div>${escapeHtml(COMPANY.address)}</div>
              <div>${escapeHtml(COMPANY.phone)} &nbsp;&bull;&nbsp; ${escapeHtml(COMPANY.email)}</div>
              <div style="margin-top:12px; font-size:11px; color:#8d9bb8;">
                You are receiving this email because you sent an enquiry on our website.
              </div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

// Mail 2: "we received your enquiry" -> sent to the visitor
export function acknowledgementEmail({ name, product_title, message, reference, receivedAt }) {
  const greeting = escapeHtml(name)
  const product = escapeHtml(product_title)

  const inner = `
          <!-- greeting -->
          <tr>
            <td style="padding:30px 28px 8px 28px;">
              <div style="font-size:22px; font-weight:bold; color:${COLORS.navy};">Thank you, ${greeting}</div>
              <div style="font-size:15px; line-height:1.6; color:${COLORS.text}; margin-top:12px;">
                We have received your enquiry about <b>${product}</b>. Our team will get back to you shortly.
              </div>
            </td>
          </tr>

          <!-- reference details -->
          <tr>
            <td style="padding:12px 28px 0 28px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.soft}; border-radius:8px;">
                <tr>
                  <td style="padding:14px 18px; font-size:14px; color:${COLORS.muted}; width:35%;">Reference</td>
                  <td style="padding:14px 18px; font-size:14px; font-weight:bold; color:${COLORS.navy};">${escapeHtml(reference)}</td>
                </tr>
                <tr>
                  <td style="padding:0 18px 14px 18px; font-size:14px; color:${COLORS.muted};">Product</td>
                  <td style="padding:0 18px 14px 18px; font-size:14px; font-weight:bold; color:${COLORS.navy};">${product}</td>
                </tr>
                <tr>
                  <td style="padding:0 18px 14px 18px; font-size:14px; color:${COLORS.muted};">Received</td>
                  <td style="padding:0 18px 14px 18px; font-size:14px; color:${COLORS.navy};">${escapeHtml(receivedAt)}</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- the visitor's message -->
          <tr>
            <td style="padding:22px 28px 0 28px;">
              <div style="font-size:13px; font-weight:bold; text-transform:uppercase; letter-spacing:1px; color:${COLORS.orange};">Your message</div>
              <div style="margin-top:8px; padding:14px 16px; background:#fafbfd; border-left:4px solid ${COLORS.orange}; font-size:14px; line-height:1.6; white-space:pre-wrap;">${escapeHtml(message)}</div>
            </td>
          </tr>

          <!-- what happens next -->
          <tr>
            <td style="padding:24px 28px 0 28px;">
              <div style="font-size:13px; font-weight:bold; text-transform:uppercase; letter-spacing:1px; color:${COLORS.orange};">What happens next</div>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:10px;">
                <tr>
                  <td width="36" valign="top" style="padding:6px 0;"><div style="width:26px; height:26px; line-height:26px; text-align:center; border-radius:13px; background:${COLORS.navy}; color:#ffffff; font-size:13px; font-weight:bold;">1</div></td>
                  <td style="padding:6px 0; font-size:14px; line-height:1.5;">Our team reviews your requirement.</td>
                </tr>
                <tr>
                  <td width="36" valign="top" style="padding:6px 0;"><div style="width:26px; height:26px; line-height:26px; text-align:center; border-radius:13px; background:${COLORS.navy}; color:#ffffff; font-size:13px; font-weight:bold;">2</div></td>
                  <td style="padding:6px 0; font-size:14px; line-height:1.5;">We contact you on the phone number or email you gave.</td>
                </tr>
                <tr>
                  <td width="36" valign="top" style="padding:6px 0;"><div style="width:26px; height:26px; line-height:26px; text-align:center; border-radius:13px; background:${COLORS.navy}; color:#ffffff; font-size:13px; font-weight:bold;">3</div></td>
                  <td style="padding:6px 0; font-size:14px; line-height:1.5;">We share the details and quotation for your requirement.</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- call to action -->
          <tr>
            <td align="center" style="padding:28px 28px 8px 28px;">
              <a href="tel:${COMPANY.phoneLink}" style="display:inline-block; background:${COLORS.orange}; color:#ffffff; text-decoration:none; font-weight:bold; font-size:15px; padding:12px 26px; border-radius:50px; margin:4px;">Call us</a>
              <a href="mailto:${COMPANY.email}" style="display:inline-block; background:#ffffff; color:${COLORS.navy}; text-decoration:none; font-weight:bold; font-size:15px; padding:11px 25px; border-radius:50px; border:2px solid ${COLORS.navy}; margin:4px;">Email us</a>
            </td>
          </tr>

          <!-- contact -->
          <tr>
            <td style="padding:20px 28px 28px 28px;">
              <div style="border-top:1px solid ${COLORS.line}; padding-top:18px; font-size:14px; line-height:1.7; color:${COLORS.text};">
                <b>${escapeHtml(COMPANY.contactPerson)}</b><br>
                ${escapeHtml(COMPANY.address)}<br>
                ${escapeHtml(COMPANY.phone)}<br>
                ${escapeHtml(COMPANY.email)}
              </div>
            </td>
          </tr>`

  const html = layout(inner, `We received your enquiry about ${product_title}. Reference ${reference}.`)

  const text = [
    `Thank you, ${name}.`,
    '',
    `We have received your enquiry about: ${product_title}.`,
    `Reference: ${reference}`,
    `Received: ${receivedAt}`,
    '',
    'Your message:',
    message,
    '',
    'What happens next:',
    '1. Our team reviews your requirement.',
    '2. We contact you on the phone number or email you gave.',
    '3. We share the details and quotation for your requirement.',
    '',
    `${COMPANY.contactPerson}`,
    COMPANY.address,
    COMPANY.phone,
    COMPANY.email,
  ].join('\n')

  return { html, text }
}

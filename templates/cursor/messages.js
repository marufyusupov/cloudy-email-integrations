// Only fixed fixtures. Do not insert unescaped customer data into HTML.
const cases = {
  welcome: ['Welcome to Northstar', 'Your workspace is ready', 'Hi Sam, welcome to Northstar. Your first project is ready to explore.', 'Explore workspace', 'welcome'],
  verification: ['Verify your email', 'Confirm your email address', 'Hi Sam, confirm this email address to finish setting up your Northstar account.', 'Verify email', 'verify'],
  reset: ['Reset your password', 'Choose a new password', 'Hi Sam, we received a password reset request. If you didn’t ask for this, you can ignore this email.', 'Reset password', 'reset'],
  order: ['Order NS-1042 confirmed', 'Thanks for your order', 'Hi Sam, your order NS-1042 is confirmed. Your receipt covers one field notebook. Total paid: $24.00 USD.', 'View order', 'orders/NS-1042']
}

export function message(kind, from) {
  if (!Object.hasOwn(cases, kind)) throw Error('unknown template')
  const [subject, heading, copy, action, path] = cases[kind]
  const link = 'https://example.invalid/' + path
  const note = 'Simulation only. This example link is inactive.'
  const text = [heading, copy, action + ': ' + link, note].join('\n\n')
  const html = `<!doctype html><html lang="en"><body style="margin:0;background:#f0f5fa;color:#142e4c;font:16px/1.6 Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:24px 12px">
<div style="max-width:480px;margin:auto;background:white;padding:28px;border-radius:16px">
<strong style="color:#006d9f;letter-spacing:2px;font-size:13px">✦ NORTHSTAR</strong>
<h1 style="font-size:25px;line-height:1.25">${heading}</h1>
<p>${copy}</p><a href="${link}" style="display:inline-block;background:#006da1;color:white;text-decoration:none;padding:11px 20px;border-radius:24px;font-weight:bold">${action}</a>
<p style="margin:24px 0 0;color:#577086;font-size:13px">${note}</p></div></td></tr></table></body></html>`
  return {from, to:'reader@example.com', subject, text, html}
}

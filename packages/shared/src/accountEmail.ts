/**
 * The two emails every account gets from SportBridge itself: "verify your email" when someone joins,
 * and "reset your password" when they ask for one. These replace Firebase's plain default templates.
 *
 * Built with tables and inline styles because that is what survives Gmail, Outlook and phone mail apps.
 */

export type AccountEmailKind = 'verify' | 'reset';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const COPY: Record<
  AccountEmailKind,
  { subject: string; eyebrow: string; title: string; lines: string[]; button: string; after: string }
> = {
  verify: {
    subject: 'Welcome to SportBridge – please confirm your email',
    eyebrow: 'WELCOME TO SPORTBRIDGE',
    title: 'You’re in. Let’s get you started.',
    lines: [
      'Thank you for joining SportBridge, the place where athletes, parents, coaches and sporting organisations across South Africa find each other.',
      'Please confirm your email address so we know it’s really you. It takes one click.',
    ],
    button: 'Confirm my email',
    after:
      'Once you’re confirmed you can finish your profile, browse trials, bursaries and holiday programmes, and save the ones that fit.',
  },
  reset: {
    subject: 'Reset your SportBridge password',
    eyebrow: 'PASSWORD RESET',
    title: 'Let’s get you back in.',
    lines: [
      'We received a request to reset the password for your SportBridge account.',
      'Choose a new password with the button below. For your security the link only works for a short time.',
    ],
    button: 'Choose a new password',
    after:
      'If you didn’t ask for this, you can ignore this email. Your password stays the same and nobody can change it without this link.',
  },
};

export function renderAccountEmail(args: {
  kind: AccountEmailKind;
  name: string | null | undefined;
  link: string;
  siteUrl: string;
}): { subject: string; text: string; html: string } {
  const c = COPY[args.kind];
  const site = args.siteUrl.replace(/\/$/, '');
  const first = (args.name ?? '').trim().split(/\s+/)[0] || 'there';
  const year = new Date().getFullYear();

  const text = [
    `Hi ${first},`,
    '',
    ...c.lines.flatMap((l) => [l, '']),
    `${c.button}: ${args.link}`,
    '',
    c.after,
    '',
    'Warm regards,',
    'The SportBridge Team',
    'People. Opportunities. Sport.',
    '',
    'support@sportbridge.co.za · 081 707 0945 · sportbridge.co.za',
  ].join('\n');

  const p = (s: string) =>
    `<p style="margin:0 0 16px;font-size:16px;line-height:1.65;color:#31423a">${esc(s)}</p>`;

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><title>${esc(c.subject)}</title></head>
<body style="margin:0;padding:0;background:#eef3ef;-webkit-font-smoothing:antialiased">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(c.lines[0]!)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef3ef">
<tr><td align="center" style="padding:32px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;font-family:'Plus Jakarta Sans',-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif">

<tr><td style="background:#003d22;background-image:linear-gradient(135deg,#006b35,#003d22);border-radius:20px 20px 0 0;padding:28px 36px 30px">
  <table role="presentation" cellpadding="0" cellspacing="0"><tr>
    <td style="background:#ffffff;border-radius:12px;padding:6px"><img src="${esc(site)}/images/sportbridge-logo-64.png" width="40" height="40" alt="SportBridge" style="display:block;border:0"></td>
    <td style="padding-left:12px;color:#ffffff;font-size:20px;font-weight:800;letter-spacing:-0.01em">SportBridge<br>
      <span style="font-size:11px;font-weight:600;letter-spacing:0.14em;color:#cfe6d8">PEOPLE. OPPORTUNITIES. SPORT.</span></td>
  </tr></table>
  <p style="margin:28px 0 8px;font-size:12px;font-weight:800;letter-spacing:0.16em;color:#f5b900">${c.eyebrow}</p>
  <h1 style="margin:0;font-size:28px;line-height:1.2;font-weight:800;color:#ffffff;letter-spacing:-0.02em">${esc(c.title)}</h1>
</td></tr>
<tr><td style="height:5px;background:#f5b900;font-size:0;line-height:0">&nbsp;</td></tr>

<tr><td style="background:#ffffff;padding:34px 36px 10px">
  <p style="margin:0 0 16px;font-size:17px;font-weight:700;color:#10221a">Hi ${esc(first)},</p>
  ${c.lines.map(p).join('\n  ')}
  <table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 26px"><tr>
    <td style="border-radius:12px;background:#f5b900;box-shadow:0 6px 16px rgba(245,185,0,0.35)">
      <a href="${esc(args.link)}" style="display:inline-block;padding:15px 30px;font-size:16px;font-weight:800;color:#10221a;text-decoration:none;border-radius:12px">${esc(c.button)} &rarr;</a>
    </td></tr></table>
  ${p(c.after)}
  <p style="margin:0 0 6px;font-size:13px;line-height:1.6;color:#68766e">If the button doesn’t work, copy this link into your browser:</p>
  <p style="margin:0 0 26px;font-size:12px;line-height:1.5;word-break:break-all"><a href="${esc(args.link)}" style="color:#006b35">${esc(args.link)}</a></p>
</td></tr>

<tr><td style="background:#ffffff;padding:0 36px 32px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e2e9e5"><tr>
    <td style="padding-top:22px">
      <p style="margin:0 0 2px;font-size:15px;color:#31423a">Warm regards,</p>
      <p style="margin:0 0 2px;font-size:22px;font-weight:700;font-style:italic;color:#006b35;font-family:Georgia,'Times New Roman',serif">The SportBridge Team</p>
      <p style="margin:0 0 14px;font-size:12px;font-weight:700;letter-spacing:0.12em;color:#b58700">CONNECT. DEVELOP. PARTICIPATE. GROW.</p>
      <table role="presentation" cellpadding="0" cellspacing="0"><tr>
        <td style="border-left:3px solid #f5b900;padding-left:12px;font-size:13px;line-height:1.7;color:#5f6d65">
          <a href="mailto:support@sportbridge.co.za" style="color:#006b35;text-decoration:none;font-weight:700">support@sportbridge.co.za</a><br>
          081 707 0945<br>
          <a href="${esc(site)}" style="color:#006b35;text-decoration:none;font-weight:700">sportbridge.co.za</a>
        </td></tr></table>
    </td></tr></table>
</td></tr>

<tr><td style="background:#f7faf8;border-radius:0 0 20px 20px;padding:20px 36px;font-size:12px;line-height:1.6;color:#68766e">
  You’re receiving this because this address was used ${args.kind === 'verify' ? 'to create' : 'for'} a SportBridge account.<br>
  © ${year} SportBridge · MAMOKOENA TECHNOLOGIES (PTY) LTD ·
  <a href="${esc(site)}/privacy" style="color:#68766e">Privacy Policy</a>
</td></tr>

</table></td></tr></table>
</body></html>`;
  return { subject: c.subject, text, html };
}

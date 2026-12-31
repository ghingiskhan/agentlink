'use strict';
/* Notifications: webhook (fetch) + email (SMTP via env). Every attempt is
   a queued record in the store first, so nothing is silently lost when
   SMTP/webhook are unconfigured — records stay 'queued' honestly. */
const net = require('net');
const tls = require('tls');

function smtpConfigured(env) { return !!(env.SMTP_HOST && env.SMTP_FROM); }

function sendSmtp(env, to, subject, text) {
  return new Promise((resolve, reject) => {
    const port = Number(env.SMTP_PORT || 587);
    const secure = env.SMTP_SECURE === '1' || port === 465;
    let sock = secure
      ? tls.connect(port, env.SMTP_HOST, { servername: env.SMTP_HOST })
      : net.connect(port, env.SMTP_HOST);
    let buf = '', step = 0, upgraded = secure;
    const lines = [
      () => `EHLO agentlink.local`,
      () => (!upgraded && env.SMTP_STARTTLS !== '0') ? 'STARTTLS' : null,
      () => env.SMTP_USER ? 'AUTH LOGIN' : null,
      () => env.SMTP_USER ? Buffer.from(env.SMTP_USER).toString('base64') : null,
      () => env.SMTP_USER ? Buffer.from(env.SMTP_PASS || '').toString('base64') : null,
      () => `MAIL FROM:<${env.SMTP_FROM}>`,
      () => `RCPT TO:<${to}>`,
      () => 'DATA',
      () => `From: ${env.SMTP_FROM}\r\nTo: ${to}\r\nSubject: ${subject}\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n${text.replace(/\n\./g, '\n..')}\r\n.`,
      () => 'QUIT'
    ];
    const timer = setTimeout(() => { sock.destroy(); reject(new Error('SMTP timeout')); }, 15000);
    function fail(e) { clearTimeout(timer); sock.destroy(); reject(e); }
    function advance() {
      while (step < lines.length) {
        const cmd = lines[step++]();
        if (cmd == null) continue;
        if (cmd === 'STARTTLS') { sock.write(cmd + '\r\n'); return; }
        sock.write(cmd + '\r\n'); return;
      }
      clearTimeout(timer); sock.end(); resolve(true);
    }
    function onData(d) {
      buf += d.toString();
      if (!/\r\n$/.test(buf)) return;
      const code = Number(buf.slice(0, 3)); buf = '';
      if (code >= 400) return fail(new Error('SMTP ' + code));
      if (step === 2 && !upgraded && env.SMTP_STARTTLS !== '0' && code === 220) {
        upgraded = true;
        const plain = sock; plain.removeAllListeners('data');
        sock = tls.connect({ socket: plain, servername: env.SMTP_HOST }, () => { sock.on('data', onData); sock.write('EHLO agentlink.local\r\n'); });
        sock.on('error', fail); return;
      }
      advance();
    }
    sock.on('data', onData);
    sock.on('error', fail);
  });
}

async function deliver(record, env, fetchImpl) {
  env = env || process.env;
  const doFetch = fetchImpl || globalThis.fetch;
  try {
    if (record.channel === 'webhook') {
      const res = await doFetch(record.to, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(record.payload) });
      if (!res.ok) throw new Error('webhook HTTP ' + res.status);
    } else if (record.channel === 'email') {
      if (!smtpConfigured(env)) { record.status = 'queued'; record.note = 'SMTP not configured'; return record; }
      await sendSmtp(env, record.to, record.payload.subject, record.payload.text);
    }
    record.status = 'sent'; record.sentAt = new Date().toISOString(); record.note = '';
  } catch (e) {
    record.status = 'failed'; record.note = String(e.message || e).slice(0, 200);
  }
  return record;
}
module.exports = { deliver, smtpConfigured, sendSmtp };

const { passwordOk, createSession, cookieHeader, MAX_AGE, send, readJson, secret } = require('./_auth');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  if (!process.env.ADMIN_PASSWORD || !secret()) {
    return send(res, 503, { error: 'Admin login is not configured yet.' });
  }
  try {
    const body = await readJson(req);
    if (!passwordOk(body.password)) return send(res, 401, { error: 'Incorrect password.' });
    return send(res, 200, { ok: true }, { 'Set-Cookie': cookieHeader(createSession(), MAX_AGE) });
  } catch (err) {
    return send(res, 400, { error: 'Invalid request.' });
  }
};

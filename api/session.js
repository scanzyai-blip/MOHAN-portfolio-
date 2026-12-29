const { readSession, send } = require('./_auth');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });
  return send(res, 200, {
    ok: readSession(req),
    configured: Boolean(process.env.ADMIN_PASSWORD && process.env.GITHUB_TOKEN)
  });
};


const crypto = require('crypto');

const verifyN8nSecret = (req, res, next) => {
  const expectedSecret = process.env.N8N_WEBHOOK_SECRET;
  const providedSecret = req.headers['x-opspilot-secret'];

  if (!expectedSecret || !providedSecret) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized'
    });
  }

  const expected = Buffer.from(expectedSecret);
  const provided = Buffer.from(providedSecret);

  if (
    expected.length !== provided.length ||
    !crypto.timingSafeEqual(expected, provided)
  ) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized'
    });
  }

  next();
};

module.exports = verifyN8nSecret;

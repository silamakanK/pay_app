const asyncHandler = require('../middlewares/asyncHandler');
const eventBus = require('../realtime/eventBus');
const { verifyAccessToken } = require('../utils/token');
const { models } = require('../config/sequelize');

const registerSse = asyncHandler(async (req, res) => {
  const tokenFromHeader = req.headers.authorization?.split(' ')[1];
  const token = req.query.token || tokenFromHeader;

  if (!token) {
    res.status(401).end();
    return;
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (error) {
    res.status(401).end();
    return;
  }

  const user = await models.User.findByPk(payload.sub, {
    include: [{ model: models.Merchant, as: 'merchant' }],
  });

  if (!user) {
    res.status(401).end();
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const send = (eventName, data) => {
    res.write(`event: ${eventName}\n`);
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  send('connected', { role: user.role });

  const listener = (event) => {
    if (user.role === 'admin') {
      send('transaction.updated', event);
      return;
    }

    if (user.role === 'merchant' && user.merchant && event.merchantId === user.merchant.id) {
      send('transaction.updated', event);
    }
  };

  const unsubscribe = eventBus.subscribe('transaction.updated', listener);

  req.on('close', () => {
    unsubscribe();
  });
});

module.exports = {
  registerSse,
};

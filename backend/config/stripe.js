const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

module.exports = {
    stripe,
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
}
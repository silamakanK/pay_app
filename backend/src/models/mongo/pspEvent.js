const mongoose = require('mongoose');

const pspEventSchema = new mongoose.Schema(
  {
    operationId: String,
    event: String,
    status: String,
    payload: Object,
  },
  { timestamps: true }
);

module.exports = mongoose.models.PspEvent || mongoose.model('PspEvent', pspEventSchema);

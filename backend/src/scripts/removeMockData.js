/**
 * removeMockData.js — remove the fake payments and logs that older versions
 * wrote into the database when an admin opened the Payments or Logs page.
 *
 * From backend/:
 *   npm run clean:mock              lists what would be removed
 *   npm run clean:mock -- --delete  removes it
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const Transaction = require('../models/Transaction.model');
const WebhookLog = require('../models/WebhookLog.model');
const AuditLog = require('../models/AuditLog.model');

const TARGETS = [
  ['transactions', Transaction, { transactionId: /^ch_stripe_[A-Z0-9]{1,8}$/ }],
  ['webhook logs', WebhookLog, { 'payload.id': /^evt_[0-4]$/ }],
  ['audit logs', AuditLog, {
    $or: [
      { 'metadata.ip': '192.168.1.5', 'metadata.method': 'JWT_Login' },
      { 'metadata.ip': '104.22.4.91', 'metadata.userAgent': 'Firefox/118.0' },
      { action: 'system_settings_updated', 'metadata.updatedFields': 'general.jwtExpiry' },
      { action: 'groq_completion_success', 'metadata.latencyMs': 840 },
      { 'metadata.eventId': 'evt_stripe_9182' },
      { action: 'scraper_run_complete', 'metadata.duplicatesFound': 14 },
      { 'metadata.trackingId': 'msg_9821a' },
      { action: 'candidate_banned', 'metadata.triggerReason': 'Session limits exceeded.' },
      { action: 'audio_conversion_failed', 'metadata.error': 'audio_format_unsupported' },
    ],
  }],
];

async function run() {
  const remove = process.argv.includes('--delete');
  await mongoose.connect(process.env.MONGO_URI);
  for (const [label, Model, filter] of TARGETS) {
    if (remove) {
      const { deletedCount } = await Model.deleteMany(filter);
      console.log(`Removed ${deletedCount} fake ${label}`);
    } else {
      console.log(`Found ${await Model.countDocuments(filter)} fake ${label}`);
    }
  }
  if (!remove) console.log('Nothing was removed. Add --delete to remove them.');
}

run()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

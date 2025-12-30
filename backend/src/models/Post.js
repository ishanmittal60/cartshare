const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    cartValue: { type: Number, required: true },
    minCartValue: { type: Number, required: true },
    gapAmount: { type: Number, required: true },
    deliveryApp: {
      type: String,
      enum: ['Blinkit', 'Zepto', 'Instamart', 'Swiggy', 'Other'],
      default: 'Other',
    },
    hostel: { type: String, default: 'General' },
    status: {
      type: String,
      enum: ['open', 'pending', 'closed'],
      default: 'open',
    },
    acceptedRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'JoinRequest' },
    contactSharedAt: { type: Date },
  },
  { timestamps: true }
);

postSchema.index({ status: 1, hostel: 1, gapAmount: 1 });
postSchema.index({ owner: 1, createdAt: -1 });

module.exports = mongoose.model('Post', postSchema);

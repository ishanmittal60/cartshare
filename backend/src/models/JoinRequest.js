const mongoose = require('mongoose');

const joinRequestSchema = new mongoose.Schema(
  {
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
    requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    itemName: { type: String, required: true },
    itemLink: { type: String },
    itemPrice: { type: Number, required: true },
    note: { type: String },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
    phoneShared: { type: Boolean, default: false },
  },
  { timestamps: true }
);

joinRequestSchema.index({ post: 1, requester: 1, status: 1 });
joinRequestSchema.index({ requester: 1, createdAt: -1 });

module.exports = mongoose.model('JoinRequest', joinRequestSchema);

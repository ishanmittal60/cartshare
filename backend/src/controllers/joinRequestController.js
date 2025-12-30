const JoinRequest = require('../models/JoinRequest');
const Post = require('../models/Post');
const AppError = require('../errors/AppError');
const { buildPagination, formatPaginatedResponse } = require('../utils/pagination');

async function createJoinRequest(req, res, next) {
  try {
    const { postId } = req.params;
    const { itemName, itemLink, itemPrice, note } = req.body;

    if (!itemName || itemPrice == null) {
      throw new AppError('Item name and price are required', 400, 'JOIN_REQUEST_MISSING_FIELDS');
    }

    const post = await Post.findById(postId).populate('owner', 'phone');
    if (!post) {
      throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
    }

    if (post.owner._id.equals(req.user._id)) {
      throw new AppError('You cannot join your own cart', 400, 'JOIN_REQUEST_SELF');
    }

    if (post.status !== 'open') {
      throw new AppError('Post is not accepting requests', 400, 'JOIN_REQUEST_CLOSED');
    }

    if (Number(itemPrice) < post.gapAmount) {
      throw new AppError('Item price must cover the gap', 400, 'JOIN_REQUEST_TOO_LOW');
    }

    const existing = await JoinRequest.findOne({ post: postId, requester: req.user._id, status: 'pending' });
    if (existing) {
      throw new AppError('You already have a pending request', 409, 'JOIN_REQUEST_DUPLICATE');
    }

    const joinRequest = await JoinRequest.create({
      post: postId,
      requester: req.user._id,
      itemName,
      itemLink,
      itemPrice,
      note,
    });

    res.status(201).json(joinRequest);
  } catch (error) {
    next(error);
  }
}

async function getRequestsForPost(req, res, next) {
  try {
    const { postId } = req.params;
    const post = await Post.findById(postId);
    if (!post) {
      throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
    }

    if (!post.owner.equals(req.user._id)) {
      throw new AppError('Not authorized', 403, 'POST_NOT_OWNER');
    }

    const { page, limit, skip } = buildPagination(req.query);
    const [requests, total] = await Promise.all([
      JoinRequest.find({ post: postId })
        .populate('requester', 'name phone hostel')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      JoinRequest.countDocuments({ post: postId }),
    ]);

    res.json(formatPaginatedResponse({ data: requests, total, page, limit }));
  } catch (error) {
    next(error);
  }
}

async function updateJoinRequestStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const joinRequest = await JoinRequest.findById(id).populate('post').populate('requester', 'name phone hostel');

    if (!joinRequest) {
      throw new AppError('Join request not found', 404, 'JOIN_REQUEST_NOT_FOUND');
    }

    if (!joinRequest.post.owner.equals(req.user._id)) {
      throw new AppError('Not authorized', 403, 'POST_NOT_OWNER');
    }

    joinRequest.status = status;
    await joinRequest.save();

    if (status === 'accepted') {
      joinRequest.post.status = 'closed';
      joinRequest.post.acceptedRequest = joinRequest._id;
      joinRequest.post.contactSharedAt = new Date();
      await joinRequest.post.save();
      await JoinRequest.updateMany({
        _id: { $ne: joinRequest._id },
        post: joinRequest.post._id,
        status: 'pending',
      }, { status: 'rejected' });
    }

    res.json({
      joinRequest,
      contactInfo:
        status === 'accepted'
          ? {
              ownerPhone: req.user.phone,
              requesterPhone: joinRequest.requester.phone,
            }
          : undefined,
    });
  } catch (error) {
    next(error);
  }
}

async function getMyJoinRequests(req, res, next) {
  try {
    const { page, limit, skip } = buildPagination(req.query);
    const [requests, total] = await Promise.all([
      JoinRequest.find({ requester: req.user._id })
        .populate({ path: 'post', populate: { path: 'owner', select: 'name hostel' } })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      JoinRequest.countDocuments({ requester: req.user._id }),
    ]);

    res.json(formatPaginatedResponse({ data: requests, total, page, limit }));
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createJoinRequest,
  getRequestsForPost,
  updateJoinRequestStatus,
  getMyJoinRequests,
};

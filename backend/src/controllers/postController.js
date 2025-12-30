const Post = require('../models/Post');
const JoinRequest = require('../models/JoinRequest');
const AppError = require('../errors/AppError');
const { buildPagination, formatPaginatedResponse } = require('../utils/pagination');

async function createPost(req, res, next) {
  try {
    const { cartValue, minCartValue, deliveryApp, hostel } = req.body;
    if (cartValue == null || minCartValue == null) {
      throw new AppError('Cart values are required', 400, 'POST_MISSING_VALUES');
    }

    if (Number(minCartValue) <= Number(cartValue)) {
      throw new AppError('Gap must be greater than zero', 400, 'POST_INVALID_GAP');
    }

    const gapAmount = Number(minCartValue) - Number(cartValue);

    const post = await Post.create({
      owner: req.user._id,
      cartValue,
      minCartValue,
      gapAmount,
      deliveryApp: deliveryApp || 'Other',
      hostel: hostel || req.user.hostel,
    });

    res.status(201).json(post);
  } catch (error) {
    next(error);
  }
}

async function getPosts(req, res, next) {
  try {
    const { hostel, app, minGap, maxGap, status = 'open' } = req.query;
    const filters = {};
    if (status) filters.status = status;
    if (hostel) filters.hostel = hostel;
    if (app) filters.deliveryApp = app;

    if (minGap || maxGap) {
      filters.gapAmount = {};
      if (minGap) filters.gapAmount.$gte = Number(minGap);
      if (maxGap) filters.gapAmount.$lte = Number(maxGap);
    }

    const { page, limit, skip } = buildPagination(req.query);
    const [posts, total] = await Promise.all([
      Post.find(filters)
        .populate('owner', 'name hostel phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments(filters),
    ]);

    res.json(formatPaginatedResponse({ data: posts, total, page, limit }));
  } catch (error) {
    next(error);
  }
}

async function getPostById(req, res, next) {
  try {
    const post = await Post.findById(req.params.id)
      .populate('owner', 'name hostel phone')
      .populate({ path: 'acceptedRequest', populate: { path: 'requester', select: 'name phone hostel' } });

    if (!post) {
      throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
    }

    const payload = post.toObject();

    if (post.status === 'closed' && post.acceptedRequest) {
      payload.contactInfo = {
        ownerPhone: post.owner.phone,
        requesterPhone: post.acceptedRequest.requester.phone,
      };
    }

    res.json(payload);
  } catch (error) {
    next(error);
  }
}

async function getMyPosts(req, res, next) {
  try {
    const { page, limit, skip } = buildPagination(req.query);
    const [posts, total] = await Promise.all([
      Post.find({ owner: req.user._id })
        .sort({ createdAt: -1 })
        .populate({ path: 'acceptedRequest', populate: { path: 'requester', select: 'name phone hostel' } })
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments({ owner: req.user._id }),
    ]);

    res.json(formatPaginatedResponse({ data: posts, total, page, limit }));
  } catch (error) {
    next(error);
  }
}

async function closePost(req, res, next) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
    }

    if (!post.owner.equals(req.user._id)) {
      throw new AppError('Not authorized', 403, 'POST_NOT_OWNER');
    }

    post.status = 'closed';
    post.contactSharedAt = new Date();
    await JoinRequest.updateMany({ post: post._id, status: 'pending' }, { status: 'rejected' });
    await post.save();

    res.json(post);
  } catch (error) {
    next(error);
  }
}

module.exports = { createPost, getPosts, getPostById, getMyPosts, closePost };

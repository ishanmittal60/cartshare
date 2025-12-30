const express = require('express');
const authGuard = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const { postSchemas, joinRequestSchemas, paginationQuery } = require('../validation/schemas');
const {
  createPost,
  getPosts,
  getPostById,
  getMyPosts,
  closePost,
} = require('../controllers/postController');
const {
  createJoinRequest,
  getRequestsForPost,
} = require('../controllers/joinRequestController');

const router = express.Router();

router.get('/', validateRequest({ query: postSchemas.listQuery }), getPosts);
router.post('/', authGuard, validateRequest({ body: postSchemas.createBody }), createPost);
router.get('/me', authGuard, validateRequest({ query: paginationQuery }), getMyPosts);
router.get('/:id', validateRequest({ params: postSchemas.postIdParams }), getPostById);
router.patch('/:id/close', authGuard, validateRequest({ params: postSchemas.postIdParams }), closePost);
router.post(
  '/:postId/join-requests',
  authGuard,
  validateRequest({ params: joinRequestSchemas.listParams, body: joinRequestSchemas.createBody }),
  createJoinRequest
);
router.get(
  '/:postId/join-requests',
  authGuard,
  validateRequest({ params: joinRequestSchemas.listParams, query: paginationQuery }),
  getRequestsForPost
);

module.exports = router;

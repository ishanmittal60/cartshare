const express = require('express');
const authGuard = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const { joinRequestSchemas, paginationQuery } = require('../validation/schemas');
const { updateJoinRequestStatus, getMyJoinRequests } = require('../controllers/joinRequestController');

const router = express.Router();

router.get('/me', authGuard, validateRequest({ query: paginationQuery }), getMyJoinRequests);
router.patch(
	'/:id',
	authGuard,
	validateRequest({ params: joinRequestSchemas.updateParams, body: joinRequestSchemas.updateBody }),
	updateJoinRequestStatus
);

module.exports = router;

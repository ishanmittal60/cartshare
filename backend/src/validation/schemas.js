const { z } = require('zod');

const paginationQuery = z.object({
  page: z.coerce.number().int().min(1).default(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
});

const authSchemas = {
  signupBody: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    phone: z.string().min(6),
    hostel: z.string().optional(),
    password: z.string().min(6),
  }),
  loginBody: z.object({
    email: z.string().email(),
    password: z.string().min(6),
  }),
  otpRequestBody: z.object({
    email: z.string().email(),
  }),
  otpLoginBody: z.object({
    email: z.string().email(),
    otp: z.string().length(6),
  }),
};

const postSchemas = {
  createBody: z.object({
    cartValue: z.coerce.number().nonnegative(),
    minCartValue: z.coerce.number().positive(),
    deliveryApp: z.enum(['Blinkit', 'Zepto', 'Instamart', 'Swiggy', 'Other']).optional(),
    hostel: z.string().optional(),
  }),
  listQuery: paginationQuery.extend({
    hostel: z.string().optional(),
    app: z.enum(['Blinkit', 'Zepto', 'Instamart', 'Swiggy', 'Other']).optional(),
    minGap: z.coerce.number().nonnegative().optional(),
    maxGap: z.coerce.number().nonnegative().optional(),
    status: z.enum(['open', 'pending', 'closed']).optional(),
  }),
  postIdParams: z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid post id'),
  }),
};

const joinRequestSchemas = {
  createBody: z.object({
    itemName: z.string().min(2),
    itemLink: z.string().url().optional().or(z.literal('')),
    itemPrice: z.coerce.number().positive(),
    note: z.string().max(280).optional().or(z.literal('')),
  }),
  updateParams: z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid join request id'),
  }),
  updateBody: z.object({
    status: z.enum(['accepted', 'rejected']),
  }),
  listParams: z.object({
    postId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid post id'),
  }),
};

module.exports = { authSchemas, postSchemas, joinRequestSchemas, paginationQuery };

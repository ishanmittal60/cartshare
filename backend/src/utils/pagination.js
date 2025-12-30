function buildPagination({ page = 1, limit = 20 }) {
  const safePage = Number(page) || 1;
  const safeLimit = Number(limit) || 20;
  const skip = (safePage - 1) * safeLimit;
  return { page: safePage, limit: safeLimit, skip }; 
}

function formatPaginatedResponse({ data, total, page, limit }) {
  const pageCount = Math.ceil(total / limit) || 1;
  return {
    data,
    meta: {
      total,
      page,
      limit,
      pageCount,
    },
  };
}

module.exports = { buildPagination, formatPaginatedResponse };

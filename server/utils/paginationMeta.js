/**
 * @param {number} total
 * @param {number} page
 * @param {number} limit
 */
function buildPaginationMeta(total, page, limit) {
  const safeLimit = Math.max(1, limit);
  const totalPages =
    total === 0 ? 0 : Math.ceil(total / safeLimit);
  return {
    total,
    page,
    limit,
    totalPages,
  };
}

module.exports = { buildPaginationMeta };

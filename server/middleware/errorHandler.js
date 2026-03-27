/**
 * Central Express error handler (4-arg). Keeps JSON shape consistent with controllers.
 */
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    next(err);
    return;
  }
  // eslint-disable-next-line no-console
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
}

module.exports = { errorHandler };

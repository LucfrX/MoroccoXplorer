const postChat = async (req, res) => {
  const { message } = req.body || {};
  if (!message) return res.status(400).json({ message: "message is required" });
  return res.json({ provider: "stub", reply: "Coming soon (AI stub)." });
};

module.exports = { postChat };

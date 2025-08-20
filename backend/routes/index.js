const express = require("express");
const router = express.Router();
const createRateLimiter = require("../common/rateLimiter");

router.get("/", createRateLimiter(), (req, res) => {
  return res.json("Hello from Jira Analytics server");
});

router.use("/file", require("./fileRoutes"));
router.use("/allData", require("./fetchDataRoutes"));
router.use("/", require("./commonRoutes"));

module.exports = router;

const express = require("express");
const router = express.Router();
const { getAllProjectsData, getStats } = require("../controllers/index");
const createRateLimiter = require("../common/rateLimiter");

router.post("/list", createRateLimiter(), getAllProjectsData);
router.post("/stats", createRateLimiter(), getStats);

module.exports = router;

const express = require("express");
const router = express.Router();
const { uploadFile } = require("../controllers/index");
const createRateLimiter = require("../common/rateLimiter");

router.post("/upload", createRateLimiter(), uploadFile);

module.exports = router;

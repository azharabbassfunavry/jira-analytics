const express = require("express");
const router = express.Router();
const {
  getAllAssignee,
  getAllProjectsName,
  getAllParentProjects,
  getAllProjectLeads,
} = require("../controllers/index");
const createRateLimiter = require("../common/rateLimiter");

router.post("/getAllAssignee", createRateLimiter(), getAllAssignee);
router.post("/getAllProjectsName", createRateLimiter(), getAllProjectsName);
router.post("/getAllParentProjects", createRateLimiter(), getAllParentProjects);
router.post("/getAllProjectLeads", createRateLimiter(), getAllProjectLeads);
module.exports = router;

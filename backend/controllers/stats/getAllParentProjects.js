const { StatusCodes } = require("http-status-codes");
const { statsService } = require("../../services");

module.exports = async function getAllParentProjects(req, res, next) {
  try {
    const data = await statsService.getAllParentProjects();
    return res.status(StatusCodes.OK).json({
      message: "Request Successful",
      data,
    });
  } catch (error) {
    next(error);
  }
};

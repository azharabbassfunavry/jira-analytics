const { StatusCodes } = require("http-status-codes");
const { statsService } = require("../../services");

module.exports = async function getAllAssignee(req, res, next) {
  try {
    const data = await statsService.getAllAssignee();
    return res.status(StatusCodes.OK).json({
      message: "Request Successful",
      data,
    });
  } catch (error) {
    next(error);
  }
};

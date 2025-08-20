const Joi = require("joi");
const { StatusCodes } = require("http-status-codes");
const { fetchDataService } = require("../../services");

const schema = Joi.object().keys({
  id: Joi.array().items(Joi.number().integer().min(1)),
  parentProjectName: Joi.array().items(Joi.string().allow("").optional()),
  projectName: Joi.string().optional(),
  projectLead: Joi.string().optional(),
  assignee: Joi.string().optional(),
  projectId: Joi.string().optional(),
  startDate: Joi.string().optional(),
  status: Joi.string().optional(),
  endDate: Joi.string().optional(),
  haveDescription: Joi.number().min(0).max(1).optional(),
  inSprint: Joi.number().min(0).max(1).optional(),
  hasOriginalEstimate: Joi.number().min(0).max(1).optional(),
  hasRemainingEstimate: Joi.number().min(0).max(1).optional(),
  hasLoggedTime: Joi.number().min(0).max(1).optional(),
  limit: Joi.number().optional(),
  page: Joi.number().optional(),
});

module.exports = async function getAllProjectsData(req, res, next) {
  try {
    let validate = await schema.validateAsync(req.body, {
      abortEarly: false,
    });
    const data = await fetchDataService.getAllProjectsData(validate);
    if (!data) {
      return res.status(StatusCodes.OK).json({
        message: "No data found",
      });
    }
    data.clStats = await fetchDataService.calculateStats(validate);
    return res.status(StatusCodes.OK).json({
      message: "Request Successful",
      data,
    });
  } catch (error) {
    next(error);
  }
};

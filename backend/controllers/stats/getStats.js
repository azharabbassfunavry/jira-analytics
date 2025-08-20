const { StatusCodes } = require("http-status-codes");
const Joi = require("joi");
const { statsService } = require("../../services");

const schema = Joi.object().keys({
  parentProjectName: Joi.string().optional(),
  projectName: Joi.string().optional(),
  startDate: Joi.string().optional(),
  endDate: Joi.string().optional(),
});
module.exports = async function getStats(req, res, next) {
  try {
    const validate = await schema.validateAsync(req.body, {
      abortEarly: false,
    });
    const data = await statsService.getStats(validate);
    return res.status(StatusCodes.OK).json({
      message: "Request Successful",
      data,
    });
  } catch (error) {
    next(error);
  }
};

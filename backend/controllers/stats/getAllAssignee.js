const { StatusCodes } = require("http-status-codes");
const Joi = require("joi");
const { statsService } = require("../../services");

const schema = Joi.object().keys({
  parentProjectName: Joi.array().items(Joi.string().allow("").optional()),
});
module.exports = async function getAllAssignee(req, res, next) {
  try {
    const validate = await schema.validateAsync(req.body, {
      abortEarly: false,
    });
    const data = await statsService.getAllAssignee(validate);
    return res.status(StatusCodes.OK).json({
      message: "Request Successful",
      data,
    });
  } catch (error) {
    next(error);
  }
};

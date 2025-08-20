const { StatusCodes } = require("http-status-codes");
const Joi = require("joi");
const multer = require("multer");
const { fileService } = require("../../services");

const schema = Joi.object().keys({
  file: Joi.any().required(),
});

const upload = multer({ dest: "./public/data/uploads/" });

module.exports = async function uploadFile(req, res, next) {
  upload.single("file")(req, res, async (error) => {
    if (error) next(error);
    try {
      const payload = {
        ...req.body,
        file: req.file,
      };
      let validate = await schema.validateAsync(payload, {
        abortEarly: false,
      });
      if (req.file) {
        const fileName = req.file.originalname;
        const mimeType = req.file.mimetype;

        const isCsv =
          fileName.toLowerCase().endsWith(".csv") &&
          (mimeType === "text/csv" || mimeType === "application/vnd.ms-excel");

        if (!isCsv) {
          return res.status(StatusCodes.BAD_REQUEST).json({
            message: "Only CSV files are allowed",
          });
        }
        validate.fileType = "csv";
      }

      const data = await fileService.uploadFile(validate);
      res.status(StatusCodes.OK).json({ message: "Request Successful", data });
    } catch (error) {
      next(error);
    }
  });
};

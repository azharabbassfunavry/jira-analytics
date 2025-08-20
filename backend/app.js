var createError = require("http-errors");
var express = require("express");
const fs = require("fs-extra");
var path = require("path");
var cookieParser = require("cookie-parser");
const router = require("./routes");
var logger = require("morgan");
const cors = require("cors");
const {
  CustomErrorMiddleware,
} = require("./utils/errorHandlers/CustomErrorMiddleware");

var app = express();

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "jade");

app.use(logger("dev"));
app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

fs.ensureDirSync(path.join(__dirname, "assets/"));
app.use("/api/getFile/assets", express.static(path.join(__dirname, "assets")));

const restrictMethods = (allowedMethods) => (req, res, next) => {
  if (!allowedMethods.includes(req.method)) {
    return res.status(405).json("Method Not Allowed");
  }
  next();
};

app.use("/api", restrictMethods(["GET", "POST"]));
app.use("/api", router);

if (process.env.NODE_ENV === "PROD") {
  console.log("🚀 ~ trust proxy PROD:");
  app.set("trust proxy", true);
} else {
  console.log("🚀 ~ trust proxy DEV:");
  app.set("trust proxy", false);
}
app.use(function (req, res, next) {
  next(createError(404));
});

app.use(function (req, res, next) {
  next(createError(404));
});

app.use(CustomErrorMiddleware);
module.exports = app;

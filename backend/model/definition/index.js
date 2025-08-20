"use strict";

const { Sequelize } = require("sequelize");
const sequelize = require("../../common/databaseConnection");
var config = require("../../config.json");
const { FileData } = require("./fileData");
const { JiraData } = require("./jiraData");
const db = {};
config = config.db;

const models = {
  FileData,
  JiraData,
};
sequelize.models = models;
db.sequelize = sequelize;
db.Sequelize = Sequelize;
module.exports = { db, models };

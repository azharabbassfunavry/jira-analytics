const { Sequelize, DataTypes, Model, STRING } = require("sequelize");
const sequelize = require("../../common/databaseConnection");

class JiraData extends Model {}

JiraData.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    parentProjectName: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    issueType: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    issueKey: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    issueId: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },
    summary: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    assignee: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    assigneeId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    reporter: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    reporterId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    status: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    resolution: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    created: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    updated: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    dueDate: {
      type: STRING(50),
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    originalEstimateSec: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    timeSpentSec: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    projectKey: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    projectName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    projectType: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    projectLead: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    projectLeadId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    projectDescription: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    timeSpent: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    remainingEstimateSec: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    originalEstimate: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    createdBy: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    sprint: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    tableName: "jira_data",
    timestamps: true,
    paranoid: true,
    freezeTableName: true,
    underscored: true,
    indexes: [],
    sequelize,
  }
);

module.exports = { JiraData };

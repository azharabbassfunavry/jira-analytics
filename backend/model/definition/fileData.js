const { Sequelize, DataTypes, Model } = require("sequelize");
const sequelize = require("../../common/databaseConnection");

class FileData extends Model {}

FileData.init(
  {
    id: {
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
      type: DataTypes.INTEGER.UNSIGNED,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    path: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    status: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 0,
    },
    isDeleted: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    tableName: "file_data",
    timestamps: true,
    paranoid: true,
    freezeTableName: true,
    underscored: true,
    indexes: [],
    sequelize,
  }
);

module.exports = { FileData };

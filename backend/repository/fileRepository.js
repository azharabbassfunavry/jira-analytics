const { models } = require("../model/definition");

module.exports = {
  storeFileData: async function (obj) {
    return await models.FileData.create(obj);
  },
  saveJiraData: async function (obj) {
    return await models.JiraData.bulkCreate(obj);
  },
};

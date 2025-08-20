const fs = require("fs");
const csv = require("csv-parser");
const { fileRepository } = require("../repository");
const assetsManagementService = require("./assetsManagementService");
const { serverUrl } = require("../config.json");
const transformRow = require("../common/transformRow");
const path = require("path");

module.exports = {
  uploadFile: async function (obj) {
    const fileData = await assetsManagementService.uploadFile({
      file: obj.file,
      fileCategory: obj.fileType,
    });
    await this.saveJiraData(fileData);
    return await fileRepository.storeFileData(fileData);
  },
  saveJiraData: async function (obj) {
    const users = [];

    return new Promise((resolve, reject) => {
      const filePath = obj.path;
      const fileName = path.parse(obj.name).name;
      const basePath = `${serverUrl}/api/getFile/`;
      const relativePath = filePath.replace(basePath, "");
      fs.createReadStream(relativePath)
        .pipe(csv())
        .on("data", (row) => {
          row.fileName = fileName;
          users.push(transformRow(row));
        })
        .on("end", async () => {
          try {
            const inserted = await fileRepository.saveJiraData(users);
            resolve(inserted);
          } catch (err) {
            reject(err);
          }
        })
        .on("error", reject);
    });
  },
};

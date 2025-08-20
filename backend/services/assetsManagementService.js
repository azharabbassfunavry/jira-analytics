const path = require("path");
const fs = require("fs-extra");
const fsExtra = require("fs-extra");
const { serverUrl } = require("../config.json");

module.exports = {
  uploadFile: async function (obj) {
    const file = obj.file;
    const originalName = file.originalname.split(" ").join("_");
    let extensionExist = path.extname(originalName);
    let extension;

    if (!extensionExist) {
      const mimeType = file.mimetype.split("/");
      extension = `.${mimeType[1]}`;
    }
    const randomName = Array(10)
      .fill(null)
      .map(() => Math.round(Math.random() * 16).toString(16))
      .join("");
    const fileName = `${randomName.slice(0, 10)}${originalName}${
      extension ? extension : ""
    }`;
    const FOLDER_PATH = path.resolve(__dirname, "../assets");
    const SERVER_URL = serverUrl;
    const API_PREFIX = "api/getFile";

    const categoryPath = path.join(FOLDER_PATH, obj.fileCategory);
    const categoryExists = await fsExtra.pathExists(categoryPath);

    if (categoryExists) {
      await fsExtra.move(file.path, path.join(categoryPath, fileName));
    } else {
      await fsExtra.mkdir(categoryPath, { recursive: true });
      await fsExtra.move(file.path, path.join(categoryPath, fileName));
    }

    const filePath = path.resolve(FOLDER_PATH, obj.fileCategory, fileName);

    const fileUrl = `${SERVER_URL}/${API_PREFIX}/assets/${obj.fileCategory}/${fileName}`;

    return {
      path: fileUrl,
      name: originalName,
      category: obj.fileCategory,
    };
  },
  replaceFile: async function (oldPath, file, fileCategory) {
    const newFilePath = await this.uploadFile({ file, fileCategory });
    const SERVER_URL = serverUrl;

    const oldFileRelativePath = oldPath.replace(
      `${SERVER_URL}/api/getFile/assets/`,
      "assets/"
    );
    const fileName = path.basename(oldFileRelativePath);
    const archivePath = path.resolve(__dirname, "../assets/archive", fileName);

    if (await fs.pathExists(oldFileRelativePath)) {
      await fs.move(oldFileRelativePath, archivePath);
    }

    return newFilePath;
  },
  deleteFile: async function (file_path) {
    const SERVER_URL = serverUrl;

    const oldFileRelativePath = file_path.replace(
      `${SERVER_URL}/api/getFile/assets/`,
      "assets/"
    );
    if (await fs.pathExists(oldFileRelativePath)) {
      await fs.remove(oldFileRelativePath);
    }
  },
};

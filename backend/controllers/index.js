module.exports = {
  uploadFile: require("./fileController/uploadFile"),
  getAllProjectsData: require("./fetchData/getAllProjectsData"),
  getStats: require("./stats/getStats"),
  getAllAssignee: require("./stats/getAllAssignee"),
  getAllProjectsName: require("./stats/getAllProjectsName"),
  getAllParentProjects: require("./stats/getAllParentProjects"),
  getAllProjectLeads: require("./stats/getAllProjectLeads"),
};

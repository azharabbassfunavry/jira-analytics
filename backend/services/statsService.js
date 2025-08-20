const { Op } = require("sequelize");
const statsRepository = require("../repository/statsRepository");

module.exports = {
  getStats: async function (obj) {
    obj.filter = {
      ...(obj.parentProjectName && {
        parentProjectName: { [Op.like]: `%${obj.parentProjectName}%` },
      }),
      ...(obj.projectName && {
        projectName: { [Op.like]: `%${obj.projectName}%` },
      }),
      ...(obj.startDate &&
        obj.endDate && {
          created: {
            [Op.between]: [obj.startDate, obj.endDate],
          },
        }),
      ...(obj.startDate &&
        !obj.endDate && {
          created: {
            [Op.gte]: obj.startDate,
          },
        }),
      ...(!obj.startDate &&
        obj.endDate && {
          created: {
            [Op.lte]: obj.endDate,
          },
        }),
    };
    return await statsRepository.getStats(obj);
  },
  getAllAssignee: async function (obj) {
    return await statsRepository.getAllAssignee(obj);
  },
  getAllProjectLeads: async function () {
    return await statsRepository.getAllProjectLeads();
  },
  getAllProjectsName: async function (obj) {
    return await statsRepository.getAllProjectsName(obj);
  },
  getAllParentProjects: async function () {
    return await statsRepository.getAllParentProjects();
  },
};

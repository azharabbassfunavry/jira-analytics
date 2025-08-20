const { fetchDataRepository } = require("../repository");
const { Op } = require("sequelize");

module.exports = {
  getAllProjectsData: async function (obj) {
    const offset = obj.page ? obj.page * obj.limit - obj.limit : 0;
    const whereFilter = {
      ...(obj.id && {
        id: Array.isArray(obj.id) ? { [Op.in]: obj.id } : obj.id,
      }),
      ...(obj.parentProjectName && {
        parentProjectName: Array.isArray(obj.parentProjectName)
          ? { [Op.in]: obj.parentProjectName }
          : obj.parentProjectName,
      }),
      ...(obj.projectName && {
        projectName: { [Op.like]: `%${obj.projectName}%` },
      }),
      ...(obj.status && {
        status: { [Op.like]: `%${obj.status}%` },
      }),
      ...(obj.projectLead && {
        projectLead: { [Op.like]: `%${obj.projectLead}%` },
      }),
      ...(obj.assignee && {
        assignee: { [Op.like]: `%${obj.assignee}%` },
      }),
      ...(obj.projectId && {
        projectId: { [Op.like]: `%${obj.projectId}%` },
      }),
      ...(obj.haveDescription == 0 && {
        description: { [Op.eq]: "" },
      }),
      ...(obj.haveDescription == 1 && {
        description: { [Op.ne]: "" },
      }),
      ...(obj.inSprint == 0 && {
        sprint: { [Op.eq]: "" },
      }),
      ...(obj.inSprint == 1 && {
        sprint: { [Op.ne]: "" },
      }),
      ...(obj.hasOriginalEstimate == 0 && {
        originalEstimate: { [Op.eq]: null },
      }),
      ...(obj.hasOriginalEstimate == 1 && {
        originalEstimate: { [Op.ne]: null },
      }),
      ...(obj.hasLoggedTime == 0 && {
        timeSpent: { [Op.eq]: null },
      }),
      ...(obj.hasLoggedTime == 1 && {
        timeSpent: { [Op.ne]: null },
      }),
      ...(obj.hasRemainingEstimate == 0 && {
        remainingEstimateSec: { [Op.eq]: null },
      }),
      ...(obj.hasRemainingEstimate == 1 && {
        remainingEstimateSec: { [Op.ne]: null },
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
      deletedAt: null,
    };
    const limit = obj.limit ?? 200;
    return await fetchDataRepository.getAllProjectsData(
      offset,
      limit,
      whereFilter
    );
  },
  calculateStats: async function (obj) {
    const offset = obj.page ? obj.page * obj.limit - obj.limit : 0;
    const whereFilter = {
      ...(obj.id && {
        id: Array.isArray(obj.id) ? { [Op.in]: obj.id } : obj.id,
      }),
      ...(obj.parentProjectName && {
        parentProjectName: Array.isArray(obj.parentProjectName)
          ? { [Op.in]: obj.parentProjectName }
          : obj.parentProjectName,
      }),
      ...(obj.projectName && {
        projectName: { [Op.like]: `%${obj.projectName}%` },
      }),
      ...(obj.status && {
        status: { [Op.like]: `%${obj.status}%` },
      }),
      ...(obj.projectLead && {
        projectLead: { [Op.like]: `%${obj.projectLead}%` },
      }),
      ...(obj.assignee && {
        assignee: { [Op.like]: `%${obj.assignee}%` },
      }),
      ...(obj.projectId && {
        projectId: { [Op.like]: `%${obj.projectId}%` },
      }),
      ...(obj.haveDescription == 0 && {
        description: { [Op.eq]: "" },
      }),
      ...(obj.haveDescription == 1 && {
        description: { [Op.ne]: "" },
      }),
      ...(obj.inSprint == 0 && {
        sprint: { [Op.eq]: "" },
      }),
      ...(obj.inSprint == 1 && {
        sprint: { [Op.ne]: "" },
      }),
      ...(obj.hasOriginalEstimate == 0 && {
        originalEstimate: { [Op.eq]: null },
      }),
      ...(obj.hasOriginalEstimate == 1 && {
        originalEstimate: { [Op.ne]: null },
      }),
      ...(obj.hasLoggedTime == 0 && {
        timeSpent: { [Op.eq]: null },
      }),
      ...(obj.hasLoggedTime == 1 && {
        timeSpent: { [Op.ne]: null },
      }),
      ...(obj.hasRemainingEstimate == 0 && {
        remainingEstimateSec: { [Op.eq]: null },
      }),
      ...(obj.hasRemainingEstimate == 1 && {
        remainingEstimateSec: { [Op.ne]: null },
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
      deletedAt: null,
    };
    const limit = obj.limit ?? 200;
    return await fetchDataRepository.calculateStats(offset, limit, whereFilter);
  },
};

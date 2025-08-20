const { where, Op } = require("sequelize");
const { models } = require("../model/definition");
Op;

module.exports = {
  getAllProjectsData: async function (offset, limit, filter) {
    return await models.JiraData.findAndCountAll({
      offset,
      limit,
      where: {
        ...filter,
      },
      order: [["createdAt", "DESC"]],
      distinct: true,
    });
  },
  calculateStats: async function (offset, limit, filter) {
    const totalTickets = await models.JiraData.count("id", {
      where: filter,
    });
    const totalTicketsWithDes = await models.JiraData.count({
      where: {
        description: { [Op.ne]: "" },
        ...filter,
      },
    });
    const totalTicketsWithoutDes = await models.JiraData.count({
      where: {
        description: { [Op.eq]: "" },
        ...filter,
      },
    });
    const totalTicketInBacklog = await models.JiraData.count({
      where: {
        sprint: { [Op.eq]: "" },
        ...filter,
      },
    });
    const totalTicketsInSprint = await models.JiraData.count({
      where: {
        sprint: { [Op.ne]: "" },
        ...filter,
      },
    });
    const totalTicketsAssigned = await models.JiraData.count({
      where: {
        assignee: { [Op.ne]: null },
        ...filter,
      },
    });
    const totalTicketsNotAssigned = await models.JiraData.count({
      where: {
        assignee: { [Op.eq]: null },
        ...filter,
      },
    });
    const totalTimeEstimate = await models.JiraData.sum("originalEstimate", {
      where: filter,
    });
    const totalTimeSpent = await models.JiraData.sum("timeSpent", {
      where: filter,
    });
    return {
      totalTickets,
      totalTicketsWithDes,
      totalTicketsWithoutDes,
      totalTicketInBacklog,
      totalTicketsInSprint,
      totalTicketsNotAssigned,
      totalTicketsAssigned,
      totalTimeEstimate,
      totalTimeSpent,
    };
  },
};

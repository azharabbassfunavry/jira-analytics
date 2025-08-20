const { Op } = require("sequelize");
const { models } = require("../model/definition");

const getLast7DaysRange = () => {
  const dateObj = new Date();
  const now = dateObj.toISOString().split("T")[0];
  const sevenDaysAgo = new Date(dateObj.getTime() - 7 * 24 * 60 * 60 * 1000);
  const sevenDaysAgoStr = sevenDaysAgo.toISOString().split("T")[0];
  return { start: sevenDaysAgoStr, end: now };
};

module.exports = {
  getStats: async function (obj) {
    const [
      totalTickets,
      TicketInLast7Days,
      TicketsInSprint,
      TicketsInBacklog,
      ticketsWithDescription,
      ticketsWithoutDescription,
      ticketsAssigned,
      ticketsNotAssigned,
      activeSprints,
    ] = await Promise.all([
      models.JiraData.count({
        where: obj.filter,
      }),
      models.JiraData.count({
        where: {
          ...obj.filter,
          created: {
            [Op.between]: [getLast7DaysRange().start, getLast7DaysRange().end],
          },
        },
      }),
      models.JiraData.count({
        where: { ...obj.filter, sprint: { [Op.ne]: "" } },
      }),
      models.JiraData.count({
        where: {
          sprint: { [Op.eq]: "" },
          ...obj.filter,
        },
      }),
      models.JiraData.count({
        where: {
          description: { [Op.ne]: "" },
          ...obj.filter,
        },
      }),
      models.JiraData.count({
        where: {
          description: { [Op.eq]: "" },
          ...obj.filter,
        },
      }),
      models.JiraData.count({
        where: {
          assignee: { [Op.ne]: null },
          ...obj.filter,
        },
      }),
      models.JiraData.count({
        where: {
          assignee: { [Op.eq]: null },
          ...obj.filter,
        },
      }),
      models.JiraData.findAll({
        where: {
          sprint: { [Op.ne]: "" },
          ...obj.filter,
        },
        attributes: ["sprint"],
        group: ["sprint"],
        raw: true,
      }),
    ]);
    return [
      {
        id: 1,
        title: "Total Tickets",
        value: totalTickets,
      },
      {
        id: 3,
        key: "Tickets in Sprint",
        value: TicketsInSprint,
      },
      {
        id: 4,
        key: "Tickets in Backlog",
        value: TicketsInBacklog,
      },
      {
        id: 5,
        key: "Tickets With Description",
        value: ticketsWithDescription,
      },
      {
        id: 6,
        key: "Tickets Without Description",
        value: ticketsWithoutDescription,
      },
      {
        id: 7,
        key: "Tickets Assigned",
        value: ticketsAssigned,
      },
      {
        id: 8,
        key: "Tickets Not Assigned",
        value: ticketsNotAssigned,
      },
      {
        id: 9,
        key: "Active Sprints",
        value: activeSprints,
      },
    ];
  },
  getAllAssignee: async function (obj) {
    return await models.JiraData.findAll({
      where: {
        assignee: { [Op.ne]: "" },
        ...(obj.parentProjectName.length && {
          parentProjectName: Array.isArray(obj.parentProjectName)
            ? { [Op.in]: obj.parentProjectName }
            : obj.parentProjectName,
        }),
      },
      attributes: ["assignee"],
      group: ["assignee"],
      raw: true,
    });
  },
  getAllProjectsName: async function (obj) {
    return await models.JiraData.findAll({
      where: {
        projectName: { [Op.ne]: null },
        ...(obj.parentProjectName.length && {
          parentProjectName: Array.isArray(obj.parentProjectName)
            ? { [Op.in]: obj.parentProjectName }
            : obj.parentProjectName,
        }),
      },
      attributes: ["projectName"],
      group: ["projectName"],
      raw: true,
    });
  },
  getAllParentProjects: async function () {
    return await models.JiraData.findAll({
      where: {
        parentProjectName: { [Op.ne]: null },
      },
      attributes: ["parentProjectName"],
      group: ["parentProjectName"],
      raw: true,
    });
  },
  getAllProjectLeads: async function () {
    return await models.JiraData.findAll({
      where: {
        projectLead: { [Op.ne]: null },
      },
      attributes: ["projectLead"],
      group: ["projectLead"],
      raw: true,
    });
  },
};

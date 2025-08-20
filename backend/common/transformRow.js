const convertRawDateToSQLDate = require("./convetRawDateToSQLDate");

function transformRow(row) {
  return {
    parentProjectName: row["fileName"],
    issueType: row["Issue Type"],
    issueKey: row["Issue key"],
    issueId: parseInt(row["Issue id"]),
    summary: row["Summary"],
    assignee: row["Assignee"],
    assigneeId: row["Assignee Id"],
    reporter: row["Reporter"],
    reporterId: row["Reporter Id"],
    priority: row["Priority"],
    status: row["Status"],
    resolution: row["Resolution"],
    created: convertRawDateToSQLDate(row["Created"]),
    updated: convertRawDateToSQLDate(row["Updated"]),
    due_date: row["Due date"],
    description: row["Description"],
    originalEstimateSec: parseFloat(row["Σ Original Estimate"]) || null,
    timeSpentSec: parseFloat(row["Σ Time Spent"]) || null,
    projectKey: row["Project key"],
    projectName: row["Project name"],
    projectType: row["Project type"],
    projectLead: row["Project lead"],
    projectLeadId: row["Project lead id"],
    projectDescription: row["Project description"],
    timeSpent: parseFloat(row["Time Spent"]) || null,
    remainingEstimateSec: parseFloat(row["Σ Remaining Estimate"]) || null,
    originalEstimate: parseFloat(row["Original estimate"]) || null,
    createdBy: row["Creator"],
    sprint: row["Sprint"],
  };
}
module.exports = transformRow;

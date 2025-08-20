"use client";

import { useState, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Filter, ChevronLeft, ChevronRight, Download, TrendingUp } from "lucide-react";
import * as XLSX from "xlsx";
import { apiService } from "@/services/api";
import LoadingSpinner from "@/components/LoadingSpinner";
import Select from "react-select";
import { table } from "node:console";

const FilterField: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    <div className="rounded-md focus-within:border-b-2 focus-within:border-blue-500 transition">
      {children}
    </div>
  </div>
);

interface FilterFormData {
  parentProjectName?: string
  projectId?: string;
  projectName?: string;
  projectLead?: string;
  assignee?: string,
  status?: string,
  haveDescription?: string | number;
  inSprint?: string | number;
  hasOriginalEstimate?: string | number;
  hasRemainingEstimate?: string | number;
  hasLoggedTime?: string | number;
  startDate?: string;
  endDate?: string;
  dateRange?: string;
}

interface clStats {
  totalTickets: number;
  totalTimeEstimate: number;
  totalTimeSpent: number;
}

interface DataItem {
  id: number;
  projectName: string;
  projectId: string;
  projectKey: string;
  issueKey: string;
  issueId: string;
  projectLead: string;
  status: string;
  sprint: string;
  created: string;
  originalEstimate: number;
  timeSpent: number;
  assignee: string;
  creator: string;
  description: string;
  [key: string]: any;
}
interface ProjectNames {
  parentProjectName: string,
  projectName: string,
  assignee: string,
  projectLead: string
}

interface ApiResponse {
  message: string;
  data: {
    rows: DataItem[];
    count: number;
    totalPages: number;
    currentPage: number;
  };
}

const secondsToHours = (seconds: number): string => {
  if (!seconds || seconds === 0) return "0h";
  const hours = seconds / 3600;
  return `${hours.toFixed(1)}h`;
};

const formatDateTime = (dateString: string): string => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleString();
};

const getDateRange = (range: string): { startDate: string; endDate: string } => {
  const today = new Date();
  const endDate = today.toISOString().split('T')[0];
  
  let startDate = new Date();
  switch (range) {
    case "7":
      startDate.setDate(today.getDate() - 7);
      break;
    case "14":
      startDate.setDate(today.getDate() - 14);
      break;
    case "30":
      startDate.setDate(today.getDate() - 30);
      break;
    default:
      startDate.setDate(today.getDate() - 7);
  }
  
  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate
  };
};

export default function DataPage() {
  const [data, setData] = useState<DataItem[]>([]);
  const [totalTickets, setTotalTickets] = useState<number>(0);
  const [totalTicketsWithDes, setTotalTicketsWithDes] = useState<number>(0);
  const [totalTicketsWithoutDes, setTotalTicketsWithoutDes] = useState<number>(0);
  const [totalTicketsInBacklog, setTotalTicketsInBacklog] = useState<number>(0);
  const [totalTicketsInSprint, setTotalTicketsInSprint] = useState<number>(0);
  const [totalTicketsNotAssigned, setTotalTicketsNotAssigned] = useState<number>(0);
  const [totalTicketsAssigned, setTotalTicketsAssigned] = useState<number>(0);
  const [totalTimeEstimate, setTotalTimeEstimate] = useState<number>(0);
  const [totalTimeSpent, setTotalTimeSpent] = useState<number>(0);
  const [parentProjectNames, setParentProjectNames] = useState<ProjectNames[]>([]);
  const [allProjectsName, setAllProjectsName] = useState<ProjectNames[]>([]);
  const [allProjectLeads, setAllProjectLeads] = useState<ProjectNames[]>([]);
  const [selectedProject, setSelectedProject] = useState<any>([]);
  const [allAssignee, setAllAssignee] = useState<ProjectNames[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [itemsPerPage] = useState(10);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [fileName, setFileName] = useState<string>(`jira-data-${new Date().toISOString().slice(0,10)}.xlsx`);
  const ALL_COLUMNS: string[] = [
    "ID",
    "Project Name",
    "Project ID",
    "Ticket Key",
    "Ticket ID",
    "Status",
    "Sprint",
    "Created",
    "Time Estimate",
    "Time Spent",
    "Assigned To",
    "Project Lead",
    "Created By",
    "Description",
  ];
  const [selectedColumns, setSelectedColumns] = useState<string[]>(ALL_COLUMNS);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    control
  } = useForm<FilterFormData>({
    defaultValues: {
      parentProjectName: "",
      projectName: "",
      projectLead: "",
      assignee: "",
      status: "",
      haveDescription: "",
      inSprint: "",
      hasOriginalEstimate: "",
      hasRemainingEstimate: "",
      hasLoggedTime: "",
      startDate: "",
      endDate: "",
      dateRange: "",
    },
  });

  const fetchData = async (filters: any = {}, page: number = 1) => {
    setLoading(true);
    try {
      const payload = {
        ...filters,
        page: page,
        limit: itemsPerPage,
      };

      Object.keys(payload).forEach(key => {
        if (payload[key] === "" || payload[key] === null || payload[key] === undefined) {
          delete payload[key];
        }
      });

      const response = await apiService.getAllData(payload);
      const parentProjectResponse = await apiService.getAllParentProjects();
      const projectName = await apiService.getAllProjectsName(selectedProject);
      const assigneeResponse = await apiService.getAllAssignee(selectedProject);
      const projectLeads = await apiService.getAllProjectLeads();
      if(parentProjectResponse.data){
        setParentProjectNames(parentProjectResponse.data);
      }
      if(projectName.data){
        setAllProjectsName(projectName.data);
      }
      if(assigneeResponse.data){
        setAllAssignee(assigneeResponse.data);
      }
      if(projectLeads.data){
        setAllProjectLeads(projectLeads.data);
      }
      if (response.data) {
        const rows = response.data.rows || [];
        const count = response.data.count || 0;
        const totalPages = Math.ceil(count / itemsPerPage);
        
        setData(rows);
        setTotalPages(totalPages);
        setCurrentPage(page);
        setTotalCount(count);
        setTotalTickets(response.data.clStats.totalTickets);
        setTotalTicketsWithDes(response.data.clStats.totalTicketsWithDes);
        setTotalTicketsWithoutDes(response.data.clStats.totalTicketsWithoutDes);
        setTotalTicketsInBacklog(response.data.clStats.totalTicketInBacklog);
        setTotalTicketsInSprint(response.data.clStats.totalTicketsInSprint);
        setTotalTicketsAssigned(response.data.clStats.totalTicketsAssigned);
        setTotalTicketsNotAssigned(response.data.clStats.totalTicketsNotAssigned);
        setTotalTimeEstimate(response.data.clStats.totalTimeEstimate);
        setTotalTimeSpent(response.data.clStats.totalTimeSpent);
      } else {
        const responseData = response as any;
        const rows = responseData.rows || [];
        const count = responseData.count || 0;
        const totalPages = Math.ceil(count / itemsPerPage);
        
        setData(rows);
        setTotalPages(totalPages);
        setCurrentPage(page);
        setTotalCount(count);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setData([]);
      setTotalPages(1);
      setCurrentPage(1);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedProject]);

  useEffect(() => {
    if (!selectedProject) {
      return;
    }
    const fetchProjectsName = async () => {
      try {
        const projectName = await apiService.getAllProjectsName(selectedProject);
        if (projectName.data) {
          setAllProjectsName(projectName.data);
        }
      } catch (error) {
        console.error("Error fetching project names:", error);
      }
    };
  
    fetchProjectsName();

  }, [selectedProject]);


  const onSubmit = (filters: FilterFormData) => {
    const cleanFilters = { ...filters };
    
    if (cleanFilters.dateRange && cleanFilters.dateRange !== "") {
      const { startDate, endDate } = getDateRange(cleanFilters.dateRange);
      cleanFilters.startDate = startDate;
      cleanFilters.endDate = endDate;
    }
    delete cleanFilters.dateRange;
    
    const booleanFields = ['haveDescription', 'inSprint', 'hasOriginalEstimate', 'hasRemainingEstimate', 'hasLoggedTime'];
    booleanFields.forEach(field => {
      const value = cleanFilters[field as keyof FilterFormData];
      if (value === "yes") {
        (cleanFilters as any)[field] = 1;
      } else if (value === "no") {
        (cleanFilters as any)[field] = 0;
      } else {
        delete (cleanFilters as any)[field];
      }
    });
    
    setCurrentPage(1);
    fetchData(cleanFilters, 1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    const currentFilters = watch();
    const cleanFilters = { ...currentFilters };
    
    if (cleanFilters.dateRange && cleanFilters.dateRange !== "") {
      const { startDate, endDate } = getDateRange(cleanFilters.dateRange);
      cleanFilters.startDate = startDate;
      cleanFilters.endDate = endDate;
    }
    delete cleanFilters.dateRange;
    
    const booleanFields = ['haveDescription', 'inSprint', 'hasOriginalEstimate', 'hasRemainingEstimate', 'hasLoggedTime'];
    booleanFields.forEach(field => {
      const value = cleanFilters[field as keyof FilterFormData];
      if (value === "yes") {
        (cleanFilters as any)[field] = 1;
      } else if (value === "no") {
        (cleanFilters as any)[field] = 0;
      } else {
        delete (cleanFilters as any)[field];
      }
    });
    
    fetchData(cleanFilters, page);
  };

  const clearFilters = () => {
    reset();
    setCurrentPage(1);
    fetchData({}, 1);
  };

  const buildCleanFilters = (): any => {
    const currentFilters = watch();
    const cleanFilters: any = { ...currentFilters };
    if (cleanFilters.dateRange && cleanFilters.dateRange !== "") {
      const { startDate, endDate } = getDateRange(cleanFilters.dateRange);
      cleanFilters.startDate = startDate;
      cleanFilters.endDate = endDate;
    }
    delete cleanFilters.dateRange;
    const booleanFields = ['haveDescription', 'inSprint', 'hasOriginalEstimate', 'hasRemainingEstimate', 'hasLoggedTime'];
    booleanFields.forEach((field) => {
      const value = cleanFilters[field];
      if (value === "yes") cleanFilters[field] = 1;
      else if (value === "no") cleanFilters[field] = 0;
      else delete cleanFilters[field];
    });
    Object.keys(cleanFilters).forEach(key => {
      if (cleanFilters[key] === "" || cleanFilters[key] === null || cleanFilters[key] === undefined) {
        delete cleanFilters[key];
      }
    });
    return cleanFilters;
  };

  const exportAllData = async () => {
    try {
      setExporting(true);
      const filters = buildCleanFilters();
      const limit = totalCount > 0 ? totalCount : itemsPerPage;
      const response = await apiService.getAllData({ ...filters, page: 1, limit });
      const rows: DataItem[] = response?.data?.rows || [];
      const exportRows = rows.map((item) => ({
        ID: item.id,
        "Project Name": item.projectName,
        "Project ID": item.projectKey,
        "Ticket Key": item.issueKey,
        "Ticket ID": item.issueId,
        Status: item.status,
        Sprint: item.sprint || "No Sprint",
        Created: item.created ? new Date(item.created).toLocaleString() : "",
        "Time Estimate": item.originalEstimate ? Number((item.originalEstimate / 3600).toFixed(2)) : 0,
        "Time Spent": item.timeSpent ? Number((item.timeSpent / 3600).toFixed(2)) : 0,
        "Assigned To": item.assignee || "Unassigned",
        "Project Lead": item.projectLead,
        "Created By": item.creator,
        Description: item.description || "",
      }));

      const filteredExportRows = exportRows.map((row) => {
        const filtered: Record<string, any> = {};
        selectedColumns.forEach((label) => {
          if (label in row) filtered[label] = row[label as keyof typeof row];
        });
        return filtered;
      });

      const wb = XLSX.utils.book_new();

      const cl = response?.data?.clStats || {
        totalTickets,
        totalTicketsWithDes,
        totalTicketsWithoutDes,
        totalTicketInBacklog: totalTicketsInBacklog,
        totalTicketsInSprint,
        totalTicketsNotAssigned,
        totalTicketsAssigned,
        totalTimeEstimate,
        totalTimeSpent,
      };
      const summaryRow: Record<string, any> = {
        "Total Tickets": cl.totalTickets || totalCount,
        "With Description": cl.totalTicketsWithDes,
        "Without Description": cl.totalTicketsWithoutDes,
        "Assigned": cl.totalTicketsAssigned,
        "Not Assigned": cl.totalTicketsNotAssigned,
        "In Sprint": cl.totalTicketsInSprint,
        "In Backlog": cl.totalTicketInBacklog,
        "Total Estimated (h)": cl.totalTimeEstimate ? Number((cl.totalTimeEstimate / 3600).toFixed(2)) : 0,
        "Total Spent (h)": cl.totalTimeSpent ? Number((cl.totalTimeSpent / 3600).toFixed(2)) : 0,
      };
      const wsSummary = XLSX.utils.json_to_sheet([summaryRow]);
      XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");

      const wsData = XLSX.utils.json_to_sheet(filteredExportRows);
      XLSX.utils.book_append_sheet(wb, wsData, "Data");

      XLSX.writeFile(wb, fileName || `jira-data-${new Date().toISOString().slice(0,10)}.xlsx`);
      setShowExportModal(false);
    } catch (err) {
      console.error("Export failed", err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-2xl font-bold text-gray-900">Jira Stats</h2>
          <div className="flex space-x-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
            </button>
            <button
              onClick={() => setShowExportModal(true)}
              className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </button>
          </div>
        </div>
        {/* Filters Section */}
        {showFilters && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
                <FilterField label="Segment Name">

                <select
                  {...register("parentProjectName")}
                  multiple
                  onChange={
                    (e) => {
                      const selected = Array.from(
                        e.target.selectedOptions,
                        (option) => option.value
                      );
                      setSelectedProject(selected);}}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                      <option value="">Select a project</option>

                  {parentProjectNames.map((project, index) => (
                    <option key={index} value={project.parentProjectName}>
                  {project.parentProjectName}
                  </option>
                ))}
                </select>
                </FilterField>

              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project 
                </label>
                <select
                  {...register("projectName")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                      <option value="">Select a project</option>

                  {allProjectsName.map((project, index) => (
                    <option key={index} value={project.projectName}>
                  {project.projectName}
                  </option>
                ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project Lead 
                </label>
                <select
                  {...register("projectLead")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                      <option value="">Select project lead</option>

                  {allProjectLeads.map((project, index) => (
                    <option key={index} value={project.projectLead}>
                  {project.projectLead}
                  </option>
                ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Assigned To 
                </label>
                <Controller
                  name="assignee"
                  control={control}
                  render={({ field }) => (
                    <Select
                  options={allAssignee.map(asg => ({
                    value: asg.assignee,
                    label: asg.assignee
                  }))}
                  value={
                    allAssignee
                      .map(asg => ({ value: asg.assignee, label: asg.assignee }))
                      .find(option => option.value === watch("assignee")) || null
                  }
                  onChange={(selectedOption) => {
                    setValue("assignee", selectedOption ? selectedOption.value : "");
                  }}
                  isClearable
                  placeholder="Select an Assignee"
                  className="w-full"
                  styles={{
                    control: (provided) => ({
                      ...provided,
                      minHeight: '38px',
                      borderColor: '#d1d5db',
                      boxShadow: 'none',
                      '&:hover': { borderColor: '#60a5fa' }
                    })
                  }}
                />
                  )}
                />

              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  {...register("status")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="" className="text-grey">Select a status</option>
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="In Review">In Review</option>
                  <option value="QA done">QA done</option>
                  <option value="Done">Done</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date Range
                </label>
                <select
                  {...register("dateRange")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Custom Range</option>
                  <option value="7">Last 7 Days</option>
                  <option value="14">Last 14 Days</option>
                  <option value="30">Last 30 Days</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  {...register("startDate")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  {...register("endDate")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Has Description
                </label>
                <select
                  {...register("haveDescription")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  In Sprint
                </label>
                <select
                  {...register("inSprint")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Has Original Estimate
                </label>
                <select
                  {...register("hasOriginalEstimate")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Has Remaining Estimate
                </label>
                <select
                  {...register("hasRemainingEstimate")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Has Logged Time
                </label>
                <select
                  {...register("hasLoggedTime")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>

              <div className="flex items-end space-x-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Apply Filters
                </button>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Clear
                </button>
              </div>
            </form>
          </div>
        )}

        {/*stats cards*/}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
              <div key={1} className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {"Total Tickets"}
                  </h3>
                  <p className="text-3xl font-bold text-blue-600">
                    {totalCount.toLocaleString()}
                  </p>
                </div>
                <div className="text-blue-500">
                <TrendingUp className="w-8 h-8" />
                </div>
              </div>
            </div>
            <div key={4} className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {"Tickets With Description"}
                  </h3>
                  <p className="text-3xl font-bold text-blue-600">
                    {totalTicketsWithDes.toLocaleString()}
                  </p>
                </div>
                <div className="text-blue-500">
                <TrendingUp className="w-8 h-8" />
                </div>
              </div>
            </div>
            <div key={5} className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {"Tickets Without Description"}
                  </h3>
                  <p className="text-3xl font-bold text-blue-600">
                    {totalTicketsWithoutDes.toLocaleString()}
                  </p>
                </div>
                <div className="text-blue-500">
                <TrendingUp className="w-8 h-8" />
                </div>
              </div>
            </div>
            <div key={6} className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {"Tickets Assigned"}
                  </h3>
                  <p className="text-3xl font-bold text-blue-600">
                    {totalTicketsAssigned.toLocaleString()}
                  </p>
                </div>
                <div className="text-blue-500">
                <TrendingUp className="w-8 h-8" />
                </div>
              </div>
            </div>
            <div key={7} className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {"Tickets Not Assigned"}
                  </h3>
                  <p className="text-3xl font-bold text-blue-600">
                    {totalTicketsNotAssigned.toLocaleString()}
                  </p>
                </div>
                <div className="text-blue-500">
                <TrendingUp className="w-8 h-8" />
                </div>
              </div>
            </div>
            <div key={8} className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {"Tickets In Sprint"}
                  </h3>
                  <p className="text-3xl font-bold text-blue-600">
                    {totalTicketsInSprint.toLocaleString()}
                  </p>
                </div>
                <div className="text-blue-500">
                <TrendingUp className="w-8 h-8" />
                </div>
              </div>
            </div>
            <div key={9} className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {"Tickets In Backlog"}
                  </h3>
                  <p className="text-3xl font-bold text-blue-600">
                    {totalTicketsInBacklog.toLocaleString()}
                  </p>
                </div>
                <div className="text-blue-500">
                <TrendingUp className="w-8 h-8" />
                </div>
              </div>
            </div>
            <div key={2} className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {"Total Estimated Time"}
                  </h3>
                  <p className="text-3xl font-bold text-blue-600">
                    {secondsToHours(totalTimeEstimate)}
                  </p>
                </div>
                <div className="text-blue-500">
                <TrendingUp className="w-8 h-8" />
                </div>
              </div>
            </div>
            <div key={3} className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {"Total Time Spent"}
                  </h3>
                  <p className="text-3xl font-bold text-blue-600">
                    {secondsToHours(totalTimeSpent)}
                  </p>
                </div>
                <div className="text-blue-500">
                <TrendingUp className="w-8 h-8" />
                </div>
              </div>
            </div>
            </div>


        {/* Data Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <LoadingSpinner size="lg" className="py-8" />
          ) : data.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No data found. Try adjusting your filters or upload some files first.
            </div>
          ) : (
            <>
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="text-white bg-blue-500 font-bold rounded-lg">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-2 py-3 d-flex flex-row text-left text-xs tracking-wider">
                      Project Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs tracking-wider">
                      Project ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs tracking-wider">
                      Ticket Key
                    </th>
                    <th className="px-6 py-3 text-left text-xs tracking-wider">
                      Ticket ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs tracking-wider">
                      Sprint
                    </th>
                    <th className="px-6 py-3 text-left text-xs tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-3 text-left text-xs tracking-wider">
                      Time Estimate
                    </th>
                    <th className="px-6 py-3 text-left text-xs tracking-wider">
                      Time Spent
                    </th>
                    <th className="px-6 py-3 text-left text-xs tracking-wider">
                      Assigned To
                    </th>
                    <th className="px-6 py-3 text-left text-xs tracking-wider">
                      Project Lead
                    </th>
                    <th className="px-6 py-3 text-left text-xs tracking-wider">
                      Created By
                    </th>
                    <th className="px-6 py-3 text-left text-xs tracking-wider">
                      Description
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {item.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.projectName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.projectKey}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.issueKey}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.issueId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.status}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.sprint || "No Sprint"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDateTime(item.created)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {secondsToHours(item.originalEstimate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {secondsToHours(item.timeSpent)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.assignee || "Unassigned"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.projectLead}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.creator}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                        {item.description || "No description"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
        {/* Pagination */}
        <div className="flex items-center justify-between px-6 mb-4 py-3 bg-white border-t border-gray-200">
                <div className="flex items-center text-sm text-gray-700">
                  <span>
                    Showing {totalCount > 0 ? ((currentPage - 1) * itemsPerPage) + 1 : 0} to{" "}
                    {Math.min(currentPage * itemsPerPage, totalCount)} of {totalCount} results
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Previous
                  </button>
                  <span className="px-3 py-2 text-sm text-gray-700">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages || totalPages <= 1}
                    className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </div>
      </div>
      {showExportModal && (
        <div className="export-modal fixed inset-0 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Export to Excel</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">File name</label>
              <input
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="jira-data.xlsx"
              />
            </div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Columns</span>
              <div className="space-x-2">
                <button
                  type="button"
                  className="text-xs px-2 py-1 bg-gray-100 rounded border"
                  onClick={() => setSelectedColumns(ALL_COLUMNS)}
                >
                  Select all
                </button>
                <button
                  type="button"
                  className="text-xs px-2 py-1 bg-gray-100 rounded border"
                  onClick={() => setSelectedColumns([])}
                >
                  Deselect all
                </button>
              </div>
            </div>
            <div className="max-h-56 overflow-y-auto border rounded p-3 mb-4">
              {ALL_COLUMNS.map((label) => (
                <label key={label} className="flex items-center space-x-2 py-1">
                  <input
                    type="checkbox"
                    checked={selectedColumns.includes(label)}
                    onChange={(e) => {
                      if (e.target.checked) setSelectedColumns(prev => Array.from(new Set([...prev, label])));
                      else setSelectedColumns(prev => prev.filter(l => l !== label));
                    }}
                  />
                  <span className="text-sm text-gray-800">{label}</span>
                </label>
              ))}
            </div>
            <div className="flex justify-end space-x-2">
              <button
                type="button"
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                onClick={() => setShowExportModal(false)}
                disabled={exporting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
                onClick={exportAllData}
                disabled={exporting || selectedColumns.length === 0}
              >
                {exporting ? 'Exporting…' : 'Export'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { BarChart3, Calendar, Filter, TrendingUp } from "lucide-react";
import { apiService } from "@/services/api";
import LoadingSpinner from "@/components/LoadingSpinner";
import { StatsItem, StatsFilterData, StatsResponse } from "@/types";

interface ProjectNames {
  parentProjectName: string,
  projectName: string,
}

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

export default function StatsPage() {
  const [stats, setStats] = useState<StatsItem[]>([]);
  const [parentProjectNames, setParentProjectNames] = useState<ProjectNames[]>([]);
  const [allProjectsName, setAllProjectsName] = useState<ProjectNames[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
  } = useForm<StatsFilterData>({
    defaultValues: {
      parentProjectName: "",
      projectName: "",
      startDate: "",
      endDate: "",
      dateRange: "",
    },
  });

  const fetchStats = async (filters: any = {}) => {
    setLoading(true);
    try {
      const payload = {
        ...filters,
      };

      Object.keys(payload).forEach(key => {
        if (payload[key] === "" || payload[key] === null || payload[key] === undefined) {
          delete payload[key];
        }
      });

      const response = await apiService.getStats(payload);
      const parentProjectResponse = await apiService.getAllParentProjects();
      const projectName = await apiService.getAllProjectsName(selectedProject);
      if(parentProjectResponse.data){
        setParentProjectNames(parentProjectResponse.data);
      }
      if(projectName.data){
        setAllProjectsName(projectName.data);
      }
      if (response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
      setStats([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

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

  const onSubmit = (filters: StatsFilterData) => {
    const cleanFilters = { ...filters };
    
    if (cleanFilters.dateRange && cleanFilters.dateRange !== "") {
      const { startDate, endDate } = getDateRange(cleanFilters.dateRange);
      cleanFilters.startDate = startDate;
      cleanFilters.endDate = endDate;
    }
    delete cleanFilters.dateRange;
    
    fetchStats(cleanFilters);
  };

  const clearFilters = () => {
    reset();
    fetchStats({});
  };

  const renderStatCard = (stat: StatsItem) => {
    const isActiveSprints = stat.key === "Active Sprints";
    const displayValue = isActiveSprints && Array.isArray(stat.value) 
      ? stat.value.length 
      : stat.value;
    
    const displayTitle = stat.title || stat.key || "Unknown";

    return (
      <div key={stat.id} className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {displayTitle}
            </h3>
            <p className="text-3xl font-bold text-blue-600">
              {typeof displayValue === 'number' ? displayValue.toLocaleString() : String(displayValue)}
            </p>
          </div>
          <div className="text-blue-500">
            {isActiveSprints ? (
              <BarChart3 className="w-8 h-8" />
            ) : (
              <TrendingUp className="w-8 h-8" />
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Statistics Dashboard</h2>
          <div className="flex space-x-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
            <Filter className="w-4 h-4 mr-2" />              
            Filters
            </button>
          </div>
        </div>

        {/* Filters Section */}
        {showFilters && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Parent Project
                </label>
                <select
                  {...register("parentProjectName")}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                      <option value="">Select a project</option>

                  {parentProjectNames.map((project, index) => (
                    <option key={index} value={project.parentProjectName}>
                  {project.parentProjectName}
                  </option>
                ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sub Project 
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

        {/* Stats Grid */}
        {loading ? (
          <LoadingSpinner size="lg" className="py-8" />
        ) : stats.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No statistics available. Try adjusting your filters or upload some files first.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stats.map(renderStatCard)}
          </div>
        )}
      </div>
    </div>
  );
}

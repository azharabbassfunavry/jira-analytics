export interface UploadFormData {
  file: File | null;
}

export interface FilterFormData {
  projectName: string;
  status: string;
  start_date: string;
  end_date: string;
  have_description: string;
}

export interface DataItem {
  id: number;
  projectName: string;
  projectId: string;
  projectKey: string;
  projectLead: string;
  issueKey: string;
  issueId: string;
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
export interface clStats {
  totalTickets: number;
  totalTicketsWithDes: number;
  totalTicketsWithoutDes: number;
  totalTicketInBacklog: number;
  totalTicketsInSprint: number;
  totalTicketsNotAssigned: number;
  totalTicketsAssigned: number;
  totalTimeEstimate: number;
  totalTimeSpent: number;

}
export interface ApiResponse {
  message: string;
  data: {
    rows: DataItem[];
    count: number;
    clStats: clStats;
    totalPages: number;
    currentPage: number;
  };
}

export interface UploadResponse {
  message: string;
  data: any;
}

export interface StatsItem {
  id: number;
  title?: string;
  key?: string;
  value: number | Array<{ sprint: string; count: number }>;
}

export interface StatsResponse {
  message: string;
  data: StatsItem[];
}

export interface StatsFilterData {
  parentProjectName?: string
  projectName?: string;
  startDate?: string;
  endDate?: string;
  dateRange?: string;
}

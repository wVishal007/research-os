export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface DepthCounts {
  basic: number;
  medium: number;
  deep: number;
}

export interface MonthlyCount {
  month: string;
  count: number;
}

export interface AdminStats {
  totalUsers: number;
  verifiedUsers: number;
  unverifiedUsers: number;
  newUsersLast7Days: number;
  newUsersLast30Days: number;
  totalResearch: number;
  researchLast7Days: number;
  researchLast30Days: number;
  avgConfidence: number;
  avgExecutionTime: number;
  totalSources: number;
  depthCounts: DepthCounts;
  usersPerMonth: MonthlyCount[];
  researchPerMonth: MonthlyCount[];
  topQueries: { query: string; count: number }[];
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  provider: "google" | "email";
  isVerified: boolean;
  faceIdEnabled: boolean;
  followers: number;
  following: number;
  researchCount: number;
  createdAt: string;
}

export interface AdminResearchRow {
  id: string;
  userId: string | null;
  userEmail?: string | null;
  userName?: string | null;
  query: string;
  title?: string | null;
  depth: "basic" | "medium" | "deep" | string;
  confidenceScore: number;
  sourceReliability: number;
  sourceCount: number;
  executionTime: number;
  published: boolean;
  createdAt: string;
}

export interface TopicRow {
  query: string;
  count: number;
  uniqueUsers: number;
  avgConfidence: number;
  avgExecutionTime: number;
  lastResearched: string | null;
  depthCounts: DepthCounts;
}

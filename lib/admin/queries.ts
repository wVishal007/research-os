import { getCollection } from "@/lib/db/mongodb";
import type {
  AdminStats,
  AdminUser,
  AdminResearchRow,
  TopicRow,
  Paginated,
  MonthlyCount,
  DepthCounts,
} from "./types";

interface RawUserDoc {
  id: string;
  name?: string;
  email?: string;
  image?: string | null;
  provider?: "google" | "email";
  isVerified?: boolean;
  faceIdEnabled?: boolean;
  followers?: unknown[];
  following?: unknown[];
  createdAt?: Date | string;
}

interface RawResearchDoc {
  id?: string;
  _id?: unknown;
  userId?: string | null;
  query?: string;
  depth?: string;
  report?: { title?: string } | null;
  confidenceScore?: number;
  sourceReliability?: number;
  sources?: unknown[];
  executionTime?: number;
  published?: boolean;
  createdAt?: Date | string;
  user?: Array<{ id?: string; name?: string; email?: string }>;
}

interface MonthGroup {
  _id: string;
  count: number;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toDate(value: Date | string | undefined | null): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function parsePage(raw: string | null, fallback = 1): number {
  const page = parseInt(raw || "", 10);
  return Number.isFinite(page) && page > 0 ? page : fallback;
}

function parsePageSize(raw: string | null, fallback = 20): number {
  const size = parseInt(raw || "", 10);
  if (!Number.isFinite(size) || size < 1) return fallback;
  return Math.min(size, 100);
}

function paginate<T>(items: T[], total: number, page: number, pageSize: number): Paginated<T> {
  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

function lastMonths(count: number, byMonth: Map<string, number>): MonthlyCount[] {
  const now = new Date();
  const series: MonthlyCount[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    series.push({
      month: d.toLocaleString("default", { month: "short" }),
      count: byMonth.get(key) || 0,
    });
  }
  return series;
}

export async function getAllUsers(params: {
  search?: string;
  page?: number;
  pageSize?: number;
}): Promise<Paginated<AdminUser>> {
  const collection = await getCollection("users");
  const page = params.page || 1;
  const pageSize = params.pageSize || 20;

  const filter: Record<string, unknown> = {};
  if (params.search) {
    const term = new RegExp(escapeRegex(params.search), "i");
    filter.$or = [{ name: term }, { email: term }];
  }

  const total = await collection.countDocuments(filter);
  const docs = await collection
    .find(filter)
    .project({ id: 1, name: 1, email: 1, image: 1, provider: 1, isVerified: 1, faceIdEnabled: 1, followers: 1, following: 1, createdAt: 1 })
    .sort({ createdAt: -1 })
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .toArray();

  const items: AdminUser[] = docs.map((doc) => {
    const raw = doc as unknown as RawUserDoc;
    return {
      id: raw.id,
      name: raw.name || "Unnamed",
      email: raw.email || "",
      image: raw.image ?? null,
      provider: raw.provider === "google" ? "google" : "email",
      isVerified: !!raw.isVerified,
      faceIdEnabled: !!raw.faceIdEnabled,
      followers: Array.isArray(raw.followers) ? raw.followers.length : 0,
      following: Array.isArray(raw.following) ? raw.following.length : 0,
      researchCount: 0,
      createdAt: toDate(raw.createdAt)?.toISOString() || "",
    };
  });

  const ids = items.map((u) => u.id).filter(Boolean);
  const researchCounts = new Map<string, number>();
  if (ids.length > 0) {
    const research = await getCollection("research_results");
    const counts = await research
      .aggregate<{ _id: string; count: number }>([
        { $match: { userId: { $in: ids } } },
        { $group: { _id: "$userId", count: { $sum: 1 } } },
      ])
      .toArray();
    for (const entry of counts) researchCounts.set(entry._id, entry.count);
  }
  for (const user of items) user.researchCount = researchCounts.get(user.id) || 0;

  return paginate(items, total, page, pageSize);
}

export async function getAllResearch(params: {
  search?: string;
  depth?: string;
  page?: number;
  pageSize?: number;
}): Promise<Paginated<AdminResearchRow>> {
  const collection = await getCollection("research_results");
  const page = params.page || 1;
  const pageSize = params.pageSize || 20;

  const match: Record<string, unknown> = {};
  if (params.search) {
    match.query = new RegExp(escapeRegex(params.search), "i");
  }
  if (params.depth) {
    match.depth = params.depth;
  }

  const total = await collection.countDocuments(match);
  const docs = await collection
    .aggregate<Record<string, unknown>>([
      { $match: match },
      { $lookup: { from: "users", localField: "userId", foreignField: "id", as: "user" } },
      { $sort: { createdAt: -1 } },
      { $skip: (page - 1) * pageSize },
      { $limit: pageSize },
    ])
    .toArray();

  const items: AdminResearchRow[] = docs.map((doc) => {
    const raw = doc as unknown as RawResearchDoc;
    const user = Array.isArray(raw.user) ? raw.user[0] : undefined;
    return {
      id: raw.id || "",
      userId: raw.userId ?? null,
      userEmail: user?.email || null,
      userName: user?.name || null,
      query: raw.query || "",
      title: raw.report?.title || null,
      depth: raw.depth || "medium",
      confidenceScore: raw.confidenceScore || 0,
      sourceReliability: raw.sourceReliability || 0,
      sourceCount: Array.isArray(raw.sources) ? raw.sources.length : 0,
      executionTime: raw.executionTime || 0,
      published: !!raw.published,
      createdAt: toDate(raw.createdAt)?.toISOString() || "",
    };
  });

  return paginate(items, total, page, pageSize);
}

export async function getAdminStats(): Promise<AdminStats> {
  const users = await getCollection("users");
  const research = await getCollection("research_results");

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  const [totalUsers, verifiedUsers, newUsers7, newUsers30] = await Promise.all([
    users.countDocuments({}),
    users.countDocuments({ isVerified: true }),
    users.countDocuments({ createdAt: { $gte: new Date(now - 7 * dayMs) } }),
    users.countDocuments({ createdAt: { $gte: new Date(now - 30 * dayMs) } }),
  ]);

  const [totalResearch, research7, research30, aggregates, depthAgg, topQueries, usersByMonth, researchByMonth] =
    await Promise.all([
      research.countDocuments({}),
      research.countDocuments({ createdAt: { $gte: new Date(now - 7 * dayMs) } }),
      research.countDocuments({ createdAt: { $gte: new Date(now - 30 * dayMs) } }),
      research
        .aggregate<{ avgConfidence: number; avgExecutionTime: number; totalSources: number }>([
          {
            $group: {
              _id: null,
              avgConfidence: { $avg: "$confidenceScore" },
              avgExecutionTime: { $avg: "$executionTime" },
              totalSources: { $sum: { $size: { $ifNull: ["$sources", []] } } },
            },
          },
        ])
        .toArray(),
      research
        .aggregate<{ _id: string; count: number }>([
          { $group: { _id: "$depth", count: { $sum: 1 } } },
        ])
        .toArray(),
      research
        .aggregate<{ _id: string; count: number }>([
          { $group: { _id: "$query", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 10 },
        ])
        .toArray(),
      research
        .aggregate<MonthGroup>([
          { $match: { createdAt: { $type: "date" } } },
          { $project: { month: { $dateToString: { format: "%Y-%m", date: "$createdAt" } } } },
          { $group: { _id: "$month", count: { $sum: 1 } } },
        ])
        .toArray(),
      users
        .aggregate<MonthGroup>([
          { $match: { createdAt: { $type: "date" } } },
          { $project: { month: { $dateToString: { format: "%Y-%m", date: "$createdAt" } } } },
          { $group: { _id: "$month", count: { $sum: 1 } } },
        ])
        .toArray(),
    ]);

  const aggr = aggregates[0];
  const depthCounts: DepthCounts = { basic: 0, medium: 0, deep: 0 };
  for (const entry of depthAgg) {
    if (entry._id === "basic" || entry._id === "medium" || entry._id === "deep") {
      depthCounts[entry._id] = entry.count;
    }
  }

  const usersMonthMap = new Map(usersByMonth.map((m) => [m._id, m.count]));
  const researchMonthMap = new Map(researchByMonth.map((m) => [m._id, m.count]));

  return {
    totalUsers,
    verifiedUsers,
    unverifiedUsers: totalUsers - verifiedUsers,
    newUsersLast7Days: newUsers7,
    newUsersLast30Days: newUsers30,
    totalResearch,
    researchLast7Days: research7,
    researchLast30Days: research30,
    avgConfidence: Math.round((aggr?.avgConfidence || 0) * 100) / 100,
    avgExecutionTime: Math.round(aggr?.avgExecutionTime || 0),
    totalSources: aggr?.totalSources || 0,
    depthCounts,
    usersPerMonth: lastMonths(12, usersMonthMap),
    researchPerMonth: lastMonths(12, researchMonthMap),
    topQueries: topQueries.map((q) => ({ query: q._id, count: q.count })),
  };
}

export async function getTopTopics(params: {
  page?: number;
  pageSize?: number;
}): Promise<Paginated<TopicRow>> {
  const collection = await getCollection("research_results");
  const page = params.page || 1;
  const pageSize = params.pageSize || 20;

  const queryFilter = { query: { $type: "string" } };

  const totalRes = await collection
    .aggregate<{ total: number }>([
      { $match: queryFilter },
      { $group: { _id: { $toLower: { $trim: { input: "$query" } } } } },
      { $count: "total" },
    ])
    .toArray();
  const total = totalRes[0]?.total || 0;

  const rows = await collection
    .aggregate<Record<string, unknown>>([
      { $match: queryFilter },
      {
        $group: {
          _id: { $toLower: { $trim: { input: "$query" } } },
          count: { $sum: 1 },
          uniqueUsers: { $addToSet: "$userId" },
          avgConfidence: { $avg: "$confidenceScore" },
          avgExecutionTime: { $avg: "$executionTime" },
          lastResearched: { $max: "$createdAt" },
          depths: { $push: "$depth" },
        },
      },
      { $sort: { count: -1 } },
      { $skip: (page - 1) * pageSize },
      { $limit: pageSize },
    ])
    .toArray();

  const items: TopicRow[] = rows.map((row) => {
    const depthCounts: DepthCounts = { basic: 0, medium: 0, deep: 0 };
    const depths = Array.isArray(row.depths) ? (row.depths as string[]) : [];
    for (const depth of depths) {
      if (depth === "basic" || depth === "medium" || depth === "deep") {
        depthCounts[depth] = (depthCounts[depth] || 0) + 1;
      }
    }
    return {
      query: String(row._id || ""),
      count: typeof row.count === "number" ? row.count : 0,
      uniqueUsers: Array.isArray(row.uniqueUsers)
        ? new Set(row.uniqueUsers as string[]).size
        : 0,
      avgConfidence: Math.round((Number(row.avgConfidence) || 0) * 100) / 100,
      avgExecutionTime: Math.round(Number(row.avgExecutionTime) || 0),
      lastResearched: toDate(row.lastResearched as Date | string | null)?.toISOString() || null,
      depthCounts,
    };
  });

  return paginate(items, total, page, pageSize);
}

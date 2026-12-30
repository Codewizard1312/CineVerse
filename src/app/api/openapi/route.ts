import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    openapi: "3.1.0",
    info: {
      title: "CineVerse Streaming Platform API",
      version: "1.0.0",
      description: "REST API for CineVerse OTT catalogue, authentication, multi-profile management, HLS playback progress, TF-IDF recommendation engine, analytics, and RBAC-protected admin operations.",
    },
    servers: [{ url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000" }],
    paths: {
      "/api/health": { get: { summary: "Service health & runtime mode", responses: { "200": { description: "OK" } } } },
      "/api/auth/login": { post: { summary: "Authenticate account & issue HttpOnly signed session cookie", responses: { "200": { description: "Authenticated" }, "401": { description: "Invalid credentials" } } } },
      "/api/auth/register": { post: { summary: "Register new user account (role always 'user')", responses: { "201": { description: "Created" } } } },
      "/api/auth/logout": { post: { summary: "Clear session cookies", responses: { "200": { description: "Logged out" } } } },
      "/api/auth/session": { get: { summary: "Retrieve active session and owned profiles", responses: { "200": { description: "OK" } } } },
      "/api/profiles": { get: { summary: "List viewing profiles" }, post: { summary: "Create viewing profile (max 5)" } },
      "/api/titles": { get: { summary: "Filter, search, sort & paginate catalogue titles" } },
      "/api/titles/trending": { get: { summary: "Trending & Top 10 in India titles" } },
      "/api/titles/{id}": { get: { summary: "Full title details + TF-IDF similar titles" } },
      "/api/search": { get: { summary: "Typo-tolerant fuzzy search + suggestions" } },
      "/api/watchlist": { get: { summary: "Profile watchlist" }, post: { summary: "Add to watchlist" }, delete: { summary: "Remove from watchlist" } },
      "/api/progress": { get: { summary: "Continue Watching entries" }, post: { summary: "Save playback position" }, delete: { summary: "Remove from Continue Watching" } },
      "/api/history": { get: { summary: "Watch history" }, delete: { summary: "Delete item or clear all" } },
      "/api/ratings": { get: { summary: "User ratings" }, post: { summary: "Save like/dislike or star rating" } },
      "/api/recommendations": { get: { summary: "TF-IDF + Cosine + MMR personalized recommendations" } },
      "/api/recommendations/metrics": { get: { summary: "Reproducible offline Precision@K, Recall@K, NDCG@K evaluation" } },
      "/api/notifications": { get: { summary: "Profile notifications" }, patch: { summary: "Mark read / mark all read" } },
      "/api/analytics/user": { get: { summary: "Personal viewing analytics" } },
      "/api/reports": { get: { summary: "List user reports" }, post: { summary: "Submit content issue report" } },
      "/api/admin/overview": { get: { summary: "Admin KPIs & charts (RBAC admin only)", responses: { "401": { description: "Unauthorized" }, "403": { description: "Forbidden" } } } },
      "/api/admin/content": { get: { summary: "List all titles" }, post: { summary: "Create title (admin)" } },
      "/api/admin/users": { get: { summary: "List accounts & roles (admin)" }, patch: { summary: "Update user role (admin)" } },
      "/api/admin/export": { get: { summary: "Export analytics events as CSV (admin)" } },
    },
  });
}

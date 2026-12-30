import { NextResponse } from "next/server";
import metricsData from "@/lib/recommendations/metrics.json";

export async function GET() {
  return NextResponse.json(metricsData);
}

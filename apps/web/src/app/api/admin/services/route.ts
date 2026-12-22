import { NextRequest } from "next/server";
import { saveService } from "@/lib/services-mutation";

export function POST(request: NextRequest) {
  return saveService(request);
}

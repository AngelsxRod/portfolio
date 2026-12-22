import { NextRequest } from "next/server";
import { saveService } from "@/lib/services-mutation";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  return saveService(request, id);
}

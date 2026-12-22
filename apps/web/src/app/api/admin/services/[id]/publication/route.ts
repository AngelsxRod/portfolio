import { NextRequest } from "next/server";
import { changeServicePublication } from "@/lib/services-mutation";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  return changeServicePublication(request, id);
}

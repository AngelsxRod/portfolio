import { getAdminService } from "@/lib/admin-api";
import { ServiceForm } from "../../service-form";

export default async function EditService({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const service = await getAdminService(id);
  const { saved } = await searchParams;
  return (
    <ServiceForm
      key={service.id}
      service={service}
      justCreated={saved === "1"}
    />
  );
}

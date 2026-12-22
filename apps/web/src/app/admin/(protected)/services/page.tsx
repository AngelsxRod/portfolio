import Link from "next/link";
import { Button } from "@repo/ui/components/button";
import { ListPagination } from "@/components/admin/list-pagination";
import { PageHeader } from "@/components/admin/page-header";
import { ResourceList } from "@/components/admin/resource-list";
import { getAdminServicesPage } from "@/lib/admin-api";
import { formatDateTime } from "@/lib/format";
import { parsePage } from "@/lib/pagination";
import { serviceIcons } from "@/lib/services";

export default async function AdminServices({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const services = await getAdminServicesPage(
    parsePage((await searchParams).page),
  );
  return (
    <div className="space-y-6">
      <PageHeader
        title="Servicios"
        description="Lo que ofreces en el sitio comercial, en español e inglés."
        actions={
          <Button
            nativeButton={false}
            render={<Link href="/admin/services/new" />}
          >
            Nuevo servicio
          </Button>
        }
      />
      <ResourceList
        titleHeader="Servicio"
        columns={["Icono", "Posición", "Última edición"]}
        resource="services"
        noun="Servicio"
        plural="servicios"
        empty={{
          title: "Todavía no hay servicios",
          description:
            "Crea el primero para mostrarlo en el sitio comercial cuando lo publiques.",
        }}
        rows={services.items.map((item) => ({
          id: item.id,
          title: item.titleEs,
          subtitle: item.slug,
          cells: [
            serviceIcons[item.icon],
            String(item.position),
            formatDateTime(item.updatedAt),
          ],
          status: item.status,
          pending: Boolean(item.pending),
          editHref: `/admin/services/${item.id}/edit`,
          completeHref: `/admin/services/${item.id}/edit`,
        }))}
      />
      <ListPagination
        basePath="/admin/services"
        page={services.page}
        totalPages={services.totalPages}
        total={services.total}
        pageSize={services.pageSize}
      />
    </div>
  );
}

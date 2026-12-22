export const serviceIcons = {
  web: "Sitio web",
  crm: "CRM",
  automation: "Automatización",
  system: "Sistema a la medida",
} as const;

export type ServiceIcon = keyof typeof serviceIcons;

export type ServiceContent = {
  slug: string;
  icon: ServiceIcon;
  titleEs: string;
  titleEn: string | null;
  summaryEs: string | null;
  summaryEn: string | null;
  descriptionEs: string | null;
  descriptionEn: string | null;
  includesEs: string[];
  includesEn: string[];
  position: number;
};

export type AdminService = ServiceContent & {
  id: string;
  status: "draft" | "published";
  /** Cambios guardados de un servicio publicado que aún no se publican. */
  pending: ServiceContent | null;
  createdAt: string;
  updatedAt: string;
};

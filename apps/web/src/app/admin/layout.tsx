import type { Metadata } from "next";
import "@/styles/admin.css";

/** El panel y su acceso nunca deben aparecer en buscadores. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/** Marca todo el panel (también el acceso) para aplicar su paleta propia. */
export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="admin-shell">{children}</div>;
}

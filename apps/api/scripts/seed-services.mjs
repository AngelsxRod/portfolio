// Crea los servicios iniciales como borradores. Se puede repetir: un slug que
// ya existe no se modifica. Uso: pnpm --filter api db:seed-services
import "dotenv/config";
import pg from "pg";

const services = [
  {
    slug: "sitios-web",
    icon: "web",
    titleEs: "Sitios web y landings",
    titleEn: "Websites and landing pages",
    summaryEs:
      "Un sitio claro y rápido que explica lo que haces y facilita que te contacten.",
    summaryEn:
      "A clear, fast website that explains what you do and makes it easy to contact you.",
    descriptionEs:
      "Tu sitio suele ser lo primero que un cliente revisa antes de escribirte. Lo diseño para que entienda rápido qué ofreces, confíe en tu negocio y sepa cuál es el siguiente paso.\n\nSirve tanto para presentar tu empresa completa como para una página dedicada a una campaña o un producto. Empezamos por tus clientes y tus objetivos; el diseño viene después.",
    descriptionEn:
      "Your website is often the first thing a customer checks before writing to you. I design it so they quickly understand what you offer, trust your business and know what to do next.\n\nIt works for presenting your whole company or as a single page for a campaign or product. We start with your customers and your goals; design comes after.",
    includesEs: [
      "Diseño propio, adaptado a teléfono y computadora",
      "Estructura y revisión de los textos",
      "Formulario de contacto y botón de WhatsApp",
      "Configuración básica para aparecer en Google",
      "Publicación con tu dominio",
    ],
    includesEn: [
      "Custom design for phones and computers",
      "Page structure and copy review",
      "Contact form and WhatsApp button",
      "Basic setup to appear on Google",
      "Launch on your own domain",
    ],
  },
  {
    slug: "integracion-crm",
    icon: "crm",
    titleEs: "Integración de Zoho CRM",
    titleEn: "Zoho CRM integration",
    summaryEs:
      "Reúne a tus clientes y oportunidades en un solo lugar para dar seguimiento a cada venta.",
    summaryEn:
      "Bring your customers and opportunities together so you can follow up on every sale.",
    descriptionEs:
      "Cuando los contactos están repartidos entre hojas de cálculo, chats y correos, es fácil dejar una venta sin respuesta. Configuro Zoho CRM según la forma en que vendes y lo conecto con los canales por donde llegan tus clientes.\n\nPrimero revisamos tu proceso actual. Después adapto el CRM a ese proceso, paso tus datos y acompaño a tu equipo para que lo use en el día a día.",
    descriptionEn:
      "When contacts are spread across spreadsheets, chats and emails, it is easy to leave a sale unanswered. I set up Zoho CRM around the way you sell and connect it to the channels your customers use.\n\nWe first review your current process. Then I adapt the CRM to it, move your data and help your team use it every day.",
    includesEs: [
      "Revisión de tu proceso de ventas",
      "Configuración de etapas, campos y usuarios",
      "Importación de tus contactos actuales",
      "Conexión con los formularios de tu sitio",
      "Capacitación para tu equipo",
    ],
    includesEn: [
      "Review of your sales process",
      "Setup of stages, fields and users",
      "Import of your existing contacts",
      "Connection to your website forms",
      "Training for your team",
    ],
  },
  {
    slug: "automatizaciones-ia",
    icon: "automation",
    titleEs: "Automatizaciones e inteligencia artificial",
    titleEn: "Automation and artificial intelligence",
    summaryEs:
      "Deja que las tareas repetitivas se hagan solas y dedica ese tiempo a tus clientes.",
    summaryEn:
      "Let repetitive tasks run on their own and spend that time with your customers.",
    descriptionEs:
      "Copiar datos de un sistema a otro, responder las mismas preguntas o preparar el mismo reporte cada semana consume horas. Conecto las herramientas que ya usas para que ese trabajo ocurra de forma automática.\n\nUso inteligencia artificial solo donde aporta algo concreto, como clasificar mensajes o preparar respuestas. Tú decides qué se automatiza y qué debe aprobar una persona.",
    descriptionEn:
      "Copying data between systems, answering the same questions or preparing the same report every week takes hours. I connect the tools you already use so that work happens automatically.\n\nI use artificial intelligence only where it brings something concrete, such as sorting messages or drafting replies. You decide what is automated and what a person must approve.",
    includesEs: [
      "Identificación de las tareas que conviene automatizar",
      "Conexión entre las herramientas que ya usas",
      "Asistentes para responder preguntas frecuentes",
      "Avisos cuando algo necesita tu atención",
      "Guía de uso y ajustes iniciales",
    ],
    includesEn: [
      "Identifying which tasks are worth automating",
      "Connecting the tools you already use",
      "Assistants that answer frequent questions",
      "Alerts when something needs your attention",
      "User guide and initial adjustments",
    ],
  },
  {
    slug: "sistemas-a-la-medida",
    icon: "system",
    titleEs: "Sistemas a la medida",
    titleEn: "Custom systems",
    summaryEs:
      "Una herramienta hecha para tu forma de trabajar cuando las soluciones comunes no alcanzan.",
    summaryEn:
      "A tool built around the way you work when off-the-shelf options fall short.",
    descriptionEs:
      "Hay procesos que no encajan en un programa genérico y terminan en hojas de cálculo cada vez más difíciles de mantener. Desarrollo sistemas web para ordenar esa operación: paneles internos, control de pedidos, tiendas en línea o portales para clientes.\n\nTrabajamos por etapas. Empezamos con lo indispensable, lo pruebas con tu equipo y crecemos a partir de lo que de verdad usan.",
    descriptionEn:
      "Some processes do not fit a generic program and end up in spreadsheets that get harder to maintain. I build web systems that bring order to that work: internal dashboards, order tracking, online stores or customer portals.\n\nWe work in stages. We start with the essentials, you try them with your team and we grow from what they actually use.",
    includesEs: [
      "Definición del alcance por etapas",
      "Diseño de pantallas antes de programar",
      "Acceso con usuarios y permisos",
      "Conexión con otros sistemas que ya uses",
      "Entrega con documentación y capacitación",
    ],
    includesEn: [
      "Scope defined in stages",
      "Screen designs before development",
      "Access with users and permissions",
      "Connection to other systems you use",
      "Delivery with documentation and training",
    ],
  },
];

if (!process.env.DATABASE_URL) throw new Error("Falta DATABASE_URL.");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  let created = 0;
  for (const [position, item] of services.entries()) {
    const result = await client.query(
      `insert into services (slug, icon, title_es, title_en, summary_es, summary_en,
         description_es, description_en, includes_es, includes_en, position)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       on conflict (slug) do nothing`,
      [
        item.slug,
        item.icon,
        item.titleEs,
        item.titleEn,
        item.summaryEs,
        item.summaryEn,
        item.descriptionEs,
        item.descriptionEn,
        item.includesEs,
        item.includesEn,
        position,
      ],
    );
    created += result.rowCount ?? 0;
  }
  console.log(`Borradores creados: ${created} de ${services.length}.`);
} finally {
  await client.end();
}

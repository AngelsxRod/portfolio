import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import "@/styles/os/project.css";
import { Badge } from "@repo/ui/components/badge";
import {
  getPublicProject,
  getPublicProjects,
  getRelatedProjects,
} from "@/lib/public-projects";
import {
  mediaUrl,
  projectHost,
  projectPreview,
  splitNotesSections,
} from "@/lib/os/projects";
import { safeExternalUrl } from "@/lib/safe-url";
import { Blob } from "@/components/os/decor";
import { Desktop } from "@/components/os/desktop";
import { OsLinkButton } from "@/components/os/os-button";
import { ProjectBrowser } from "@/components/os/project-browser";
import { ProjectMarkdown } from "@/components/os/project-markdown";
import { ProjectThumb } from "@/components/os/project-thumb";
import { Ticker } from "@/components/os/ticker";
import { Window } from "@/components/os/window";
import { JsonLd } from "@/components/json-ld";
import { absolute, breadcrumbs, schemaIds, webPage } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { PORTFOLIO_ORIGIN } from "@/lib/site";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = await getPublicProject(slug);
  return pageMetadata(locale, `/projects/${slug}`, "projects", {
    title: `${project.title} | angel.os`,
    description: project.summary,
  });
}

export default async function ProjectDetail({ params }: Props) {
  const { locale, slug } = await params;
  const [t, nav] = await Promise.all([
    getTranslations("project"),
    getTranslations("nav"),
  ]);
  const [project, all, related] = await Promise.all([
    getPublicProject(slug),
    getPublicProjects(),
    getRelatedProjects(slug),
  ]);
  const images = [
    ...project.media.filter((image) => image.id === project.featuredMediaId),
    ...project.media.filter((image) => image.id !== project.featuredMediaId),
  ].map(({ id, altText }) => ({ id, altText }));
  const position = all.findIndex((item) => item.id === project.id);
  const demoUrl = safeExternalUrl(project.demoUrl);
  const codeUrl = safeExternalUrl(project.codeUrl);
  const host = projectHost(project.demoUrl);
  const notes = splitNotesSections(project.description);
  const facts = (
    [
      [t("factType"), project.projectType],
      [t("factYear"), project.projectYear],
      [t("factRole"), project.projectRole],
    ] satisfies [string, string | null][]
  ).filter((fact): fact is [string, string] => Boolean(fact[1]));

  const path = `/projects/${project.slug}`;
  const work = `${absolute(locale, path)}#proyecto`;

  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "CreativeWork",
              "@id": work,
              name: project.title,
              description: project.summary,
              ...(demoUrl && { url: demoUrl }),
              ...(images[0] && {
                image: `${PORTFOLIO_ORIGIN}${mediaUrl(images[0].id)}`,
              }),
              ...(project.projectYear && { dateCreated: project.projectYear }),
              ...(project.projectType && { genre: project.projectType }),
              ...(project.technologies.length > 0 && {
                keywords: project.technologies.join(", "),
              }),
              creator: { "@id": schemaIds.person },
            },
            webPage(locale, path, {
              name: project.title,
              description: project.summary,
              mainEntity: { "@id": work },
            }),
            breadcrumbs(locale, [
              { name: nav("home"), path: "/" },
              { name: nav("projects"), path: "/projects" },
              { name: project.title, path },
            ]),
          ],
        }}
      />
      <Desktop>
        <Blob shape="ring" style={{ left: 1240, top: 20 }} />

        <ProjectBrowser
          slug={project.slug}
          title={project.title}
          host={host}
          demoUrl={demoUrl}
          images={images}
        />

        <Window
          id="ficha"
          title={t("infoTitle")}
          file="ficha.info"
          stack="derecha"
          labelledBy="project-title"
          variant="orange"
          defaultPosition={{ x: 980, y: 36 }}
          width={420}
          delay={0.12}
        >
          <div className="os-info">
            {position >= 0 && (
              <span className="os-info-kicker">
                {t("kicker", {
                  position: String(position + 1).padStart(2, "0"),
                  total: String(all.length).padStart(2, "0"),
                })}
              </span>
            )}
            <h1 id="project-title" className="os-display">
              {project.title}
            </h1>
            <p className="os-info-summary">{project.summary}</p>
            {facts.length > 0 && (
              <dl className="os-info-facts">
                {facts.map(([label, value]) => (
                  <div key={label} className="contents">
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {project.technologies.length > 0 && (
              <div>
                <h2 className="os-info-label">{t("technologies")}</h2>
                <ul className="os-tech">
                  {project.technologies.map((technology) => (
                    <li key={technology}>
                      <Badge variant="outline" className="os-badge">
                        {technology}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="os-actions">
              {demoUrl && (
                <OsLinkButton href={demoUrl} external>
                  {t("openSite")}
                </OsLinkButton>
              )}
              {codeUrl && (
                <OsLinkButton href={codeUrl} variant="outline" external>
                  {t("viewCode")}
                </OsLinkButton>
              )}
              <OsLinkButton href="/projects" variant="outline">
                {t("allProjects")}
              </OsLinkButton>
            </div>
          </div>
        </Window>

        <Window
          id="notas"
          title={t("notesTitle")}
          file="notas.md"
          stack="pie"
          defaultPosition={{ x: 40, y: 800 }}
          width={1360}
          delay={0.24}
        >
          <article className="os-notes" aria-label={t("notesLabel")}>
            {notes.intro && (
              <section className="os-notes-intro">
                {notes.intro.heading && <h2>{notes.intro.heading}</h2>}
                <ProjectMarkdown>{notes.intro.body}</ProjectMarkdown>
              </section>
            )}
            {notes.sections.length > 0 && (
              <div className="os-notes-grid">
                {notes.sections.map((section, index) => (
                  <section key={index} className="os-notes-card">
                    <h2>{section.heading}</h2>
                    <ProjectMarkdown>{section.body}</ProjectMarkdown>
                  </section>
                ))}
              </div>
            )}
          </article>
        </Window>

        {related.length > 0 && (
          <Window
            id="otros"
            title={t("otherTitle")}
            file="~/proyectos"
            stack="pie"
            variant="orange"
            defaultPosition={{ x: 40, y: 1200 }}
            width={1360}
            delay={0.32}
          >
            <nav className="os-related" aria-label={t("otherTitle")}>
              <ul className="os-cards">
                {related.map((item) => {
                  const preview = projectPreview(item);
                  return (
                    <li key={item.id}>
                      <ProjectThumb
                        project={{
                          slug: item.slug,
                          title: item.title,
                          projectType: item.projectType,
                          preview: preview
                            ? { id: preview.id, altText: preview.altText }
                            : null,
                        }}
                        sizes="(max-width: 820px) 100vw, 420px"
                      />
                    </li>
                  );
                })}
              </ul>
              <div className="os-related-foot">
                <OsLinkButton href="/projects" variant="outline">
                  {t("allProjects")}
                </OsLinkButton>
              </div>
            </nav>
          </Window>
        )}
      </Desktop>
      <Ticker
        items={[
          project.title,
          ...(project.projectType ? [project.projectType] : []),
          ...project.technologies,
          ...(host ? [host] : []),
        ]}
      />
    </>
  );
}

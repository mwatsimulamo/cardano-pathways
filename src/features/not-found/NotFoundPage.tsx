import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { usePageMeta } from "@/app/use-page-meta";

interface NotFoundPageProps {
  /** Which address was missing: any page, or a specific pathway. */
  kind?: "page" | "pathway";
}

export function NotFoundPage({ kind = "page" }: NotFoundPageProps) {
  const { t } = useTranslation();
  const title = kind === "pathway" ? t("pathway.notFound") : t("notFound.title");
  usePageMeta(title);

  return (
    <div className="layout-page px-4 py-16 text-center sm:px-8 sm:py-24">
      <p className="type-label text-[var(--color-brand-text)]">404</p>
      <h1 className="type-display mt-3">{title}</h1>
      <p className="type-lead mx-auto mt-5 max-w-[var(--width-narrow)] text-[var(--color-text-secondary)]">
        {t("notFound.description")}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/pathways" className="btn-primary">
          {t("notFound.browsePathways")}
        </Link>
        <Link to="/" className="btn-secondary">
          {t("notFound.goHome")}
        </Link>
      </div>
    </div>
  );
}

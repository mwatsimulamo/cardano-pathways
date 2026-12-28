import { useEffect } from "react";
import { useTranslation } from "react-i18next";

/**
 * Sets the browser tab title and the meta description for the current page.
 * Pass no title to leave both untouched (for example when a child page sets them).
 */
export function usePageMeta(title: string | undefined, description?: string) {
  const { t } = useTranslation();
  const siteName = t("site.name");
  const siteDescription = t("site.metaDescription");

  useEffect(() => {
    if (!title) return;
    document.title = title.includes(siteName) ? title : `${title} · ${siteName}`;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", description ?? siteDescription);
  }, [title, description, siteName, siteDescription]);
}

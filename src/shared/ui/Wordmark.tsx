import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { BrandLogoSlot } from "@/shared/ui/BrandLogoSlot";

interface WordmarkProps {
  className?: string;
  inverted?: boolean;
}

export function Wordmark({ className = "", inverted = false }: WordmarkProps) {
  const { t } = useTranslation();

  const titleClass = inverted ? "text-white" : "text-[var(--color-text-primary)]";

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <BrandLogoSlot size={36} className={inverted ? "brand-logo--inverted" : ""} />
      <span className={`${inverted ? "type-label" : "wordmark-text"} ${titleClass}`}>
        {t("site.wordmark")}
      </span>
    </span>
  );
}

export function WordmarkLink({ className = "", inverted = false }: WordmarkProps) {
  const { t } = useTranslation();

  return (
    <Link to="/" className={`no-underline ${className}`} aria-label={t("site.name")}>
      <Wordmark inverted={inverted} />
    </Link>
  );
}

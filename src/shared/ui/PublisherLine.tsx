import { useTranslation } from "react-i18next";
import type { PublisherType } from "../../../content/schemas/content";

interface PublisherLineProps {
  publisher: string;
  publisherType: PublisherType;
}

export function PublisherLine({ publisher, publisherType }: PublisherLineProps) {
  const { t } = useTranslation();

  return (
    <p className="text-sm text-[var(--color-text-secondary)]">
      <span className="font-medium text-[var(--color-text-primary)]">{publisher}</span>
      <span aria-hidden="true"> · </span>
      <span>{t(`resource.publisherTypes.${publisherType}`)}</span>
    </p>
  );
}

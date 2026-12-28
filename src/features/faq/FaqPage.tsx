import { Link } from "react-router";
import { Trans, useTranslation } from "react-i18next";
import { usePageMeta } from "@/app/use-page-meta";

const FAQ_ITEM_IDS = [
  "whatIs",
  "replaceResources",
  "whichPathway",
  "newToCardano",
  "directionVsPathway",
  "openDirectly",
  "resourceSelection",
  "missingPathway",
  "contribute",
  "contributeBenefits",
  "officialProduct",
] as const;

type FaqItemId = (typeof FAQ_ITEM_IDS)[number];

function FaqAnswer({ id }: { id: FaqItemId }) {
  const inlineLinkClass =
    "font-semibold text-[var(--color-brand-text)] underline-offset-2 hover:underline";

  return (
    <Trans
      i18nKey={`faq.items.${id}.answer`}
      components={{
        p: <p />,
        guidedFinder: <Link to="/#discovery-heading" className={inlineLinkClass} />,
        pathways: <Link to="/pathways" className={inlineLinkClass} />,
        foundation: <Link to="/pathways/explore-cardano" className={inlineLinkClass} />,
        contribute: <Link to="/contribute" className={inlineLinkClass} />,
      }}
    />
  );
}

export function FaqPage() {
  const { t } = useTranslation();
  usePageMeta(t("faq.title"), t("faq.intro"));

  return (
    <div className="faq-page layout-page px-4 sm:px-8">
      <header className="faq-intro">
        <h1 className="type-display faq-intro__title">{t("faq.title")}</h1>
        <p className="type-lead faq-intro__description">{t("faq.intro")}</p>
      </header>

      <div className="faq-list">
        {FAQ_ITEM_IDS.map((id) => (
          <details key={id} className="faq-item">
            <summary className="faq-item__question type-item-title">
              {t(`faq.items.${id}.question`)}
            </summary>
            <div className="faq-item__answer type-support">
              <FaqAnswer id={id} />
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

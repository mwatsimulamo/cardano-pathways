import { useTranslation } from "react-i18next";

export function FooterSubscribeOverlap() {
  const { t } = useTranslation();

  return (
    <div
      className="footer-subscribe-seam relative z-10 h-0 w-full"
      style={{ top: "var(--subscribe-seam-offset)" }}
    >
      <section
        aria-labelledby="footer-subscribe-heading"
        className="absolute inset-x-0 top-0 -translate-y-[35%] px-6 sm:px-12 lg:px-20"
      >
        <div className="mx-auto w-full max-w-[calc(var(--width-page)-4rem)] lg:max-w-[calc(var(--width-page)-6rem)]">
          <div className="footer-subscribe-card">
            <div className="footer-subscribe-layout px-6 py-6 sm:px-8 sm:py-7">
              <div className="footer-subscribe-copy min-w-0">
                <h2
                  id="footer-subscribe-heading"
                  className="footer-subscribe-heading text-white"
                >
                  {t("footer.stayInLoop")}
                </h2>
                <p className="footer-subscribe-description mt-4 text-white/75">
                  {t("footer.newsletterDescription")}
                </p>
              </div>

              <div className="footer-subscribe-form-wrap w-full shrink-0">
                <div className="footer-subscribe-form">
                  <input
                    type="email"
                    readOnly
                    placeholder={t("footer.newsletterPlaceholder")}
                    aria-label={t("footer.newsletterPlaceholder")}
                    className="footer-subscribe-input rounded-full sm:rounded-none sm:rounded-l-full"
                  />
                  <button
                    type="button"
                    disabled
                    className="footer-subscribe-btn shrink-0 cursor-default"
                  >
                    {t("footer.subscribe")}
                  </button>
                </div>
                <p className="sr-only">{t("footer.newsletterUpcoming")}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

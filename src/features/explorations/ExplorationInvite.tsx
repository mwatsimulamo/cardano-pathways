import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import {
  buildExplorationHref,
  getExploration,
} from "@/integrations/git-content/explorations";

interface ExplorationInviteProps {
  pathwayId: string;
  slug: string;
}

/** Opens the exploration from the pathway page: answering the first question starts it. */
export function ExplorationInvite({ pathwayId, slug }: ExplorationInviteProps) {
  const { t, i18n } = useTranslation();
  const exploration = getExploration(pathwayId, i18n.language);
  if (!exploration) return null;

  const [firstStop] = exploration.stops;

  return (
    <section className="exploration-invite" aria-labelledby="exploration-invite-title">
      <p className="m-0 font-semibold text-[var(--line-ink)]">
        {t("exploration.invite", {
          total: exploration.stops.length,
          minutes: exploration.minutes,
        })}
      </p>
      <h2 id="exploration-invite-title" className="exploration-question">
        {firstStop.question}
      </h2>
      <div className="mt-4 grid gap-2.5">
        {firstStop.options.map((option) => (
          <Link
            key={option.id}
            to={buildExplorationHref(slug)}
            state={{ optionId: option.id }}
            className="bet-option"
          >
            {option.label}
          </Link>
        ))}
      </div>
    </section>
  );
}

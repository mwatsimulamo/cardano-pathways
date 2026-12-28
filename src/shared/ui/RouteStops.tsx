import type { CSSProperties } from "react";
import { Link } from "react-router";

export interface RouteStop {
  id: string;
  title: string;
  href?: string;
}

interface RouteStopsProps {
  stops: RouteStop[];
  /** Horizontal applies to wide screens only; small screens always show a vertical route. */
  orientation?: "vertical" | "horizontal";
  /** Text of a last, unnamed stop, for example "3 more steps". */
  moreLabel?: string;
}

/** A pathway drawn as a route: one named stop per step. */
export function RouteStops({
  stops,
  orientation = "vertical",
  moreLabel,
}: RouteStopsProps) {
  return (
    <ol className={`route-stops route-stops--${orientation}`}>
      {stops.map((stop, index) => (
        <li
          key={stop.id}
          className="route-stops__stop"
          style={{ "--stop": index } as CSSProperties}
        >
          {stop.href ? <Link to={stop.href}>{stop.title}</Link> : stop.title}
        </li>
      ))}
      {moreLabel ? (
        <li className="route-stops__stop route-stops__stop--more">{moreLabel}</li>
      ) : null}
    </ol>
  );
}

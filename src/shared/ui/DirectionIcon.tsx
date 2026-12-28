import {
  BookOpen,
  Compass,
  Hammer,
  HeartHandshake,
  Landmark,
  PenLine,
  Server,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

const DIRECTION_ICONS: Record<string, LucideIcon> = {
  learn: BookOpen,
  use: Wallet,
  build: Hammer,
  govern: Landmark,
  create: PenLine,
  run: Server,
  contribute: HeartHandshake,
  connect: Users,
};

interface DirectionIconProps {
  /** Direction from the catalog; a compass is shown when it is missing or unknown. */
  directionId?: string | null;
}

export function DirectionIcon({ directionId }: DirectionIconProps) {
  const Icon = (directionId && DIRECTION_ICONS[directionId]) || Compass;

  return (
    <span className="direction-icon" aria-hidden="true">
      <Icon size={20} strokeWidth={1.75} />
    </span>
  );
}

import type { ComponentType } from "react";
import type { SceneId } from "../../../../content/schemas/exploration";
import { EpochsScene } from "./EpochsScene";
import { MessageScene } from "./MessageScene";
import { PoolsScene } from "./PoolsScene";
import type { SceneProps } from "./scene";
import { VoteScene } from "./VoteScene";
import { WalletScene } from "./WalletScene";

export const scenes: Record<SceneId, ComponentType<SceneProps>> = {
  wallet: WalletScene,
  epochs: EpochsScene,
  pools: PoolsScene,
  vote: VoteScene,
  message: MessageScene,
};

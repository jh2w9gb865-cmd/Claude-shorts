import { Envelopes, StorySpec } from "../engine/StoryVideo";
import lostStar from "./lost-star.json";
import lostStarEnv from "./lost-star.env.json";
import poloCantSleep from "./polo-cant-sleep.json";
import poloCantSleepEnv from "./polo-cant-sleep.env.json";

export const STORIES: { spec: StorySpec; env: Envelopes }[] = [
  { spec: lostStar as unknown as StorySpec, env: lostStarEnv as Envelopes },
  { spec: poloCantSleep as unknown as StorySpec, env: poloCantSleepEnv as Envelopes },
];

import { Envelopes, StorySpec } from "../engine/StoryVideo";
import lostStar from "./lost-star.json";
import lostStarEnv from "./lost-star.env.json";
import poloCantSleep from "./polo-cant-sleep.json";
import poloCantSleepEnv from "./polo-cant-sleep.env.json";
import missingCookies from "./missing-cookies.json";
import missingCookiesEnv from "./missing-cookies.env.json";
import littleRainCloud from "./little-rain-cloud.json";
import littleRainCloudEnv from "./little-rain-cloud.env.json";
import seaTreasure from "./sea-treasure.json";
import seaTreasureEnv from "./sea-treasure.env.json";

export const STORIES: { spec: StorySpec; env: Envelopes }[] = [
  { spec: lostStar as unknown as StorySpec, env: lostStarEnv as Envelopes },
  { spec: poloCantSleep as unknown as StorySpec, env: poloCantSleepEnv as Envelopes },
  { spec: missingCookies as unknown as StorySpec, env: missingCookiesEnv as Envelopes },
  { spec: littleRainCloud as unknown as StorySpec, env: littleRainCloudEnv as Envelopes },
  { spec: seaTreasure as unknown as StorySpec, env: seaTreasureEnv as Envelopes },
];

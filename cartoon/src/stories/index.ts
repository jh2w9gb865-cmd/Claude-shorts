import { Envelopes, StorySpec } from "../engine/StoryVideo";
import lostStar from "./lost-star.json";
import lostStarEnv from "./lost-star.env.json";

export const STORIES: { spec: StorySpec; env: Envelopes }[] = [{ spec: lostStar as unknown as StorySpec, env: lostStarEnv as Envelopes }];

import React from "react";
import { Composition, Folder } from "remotion";
import { VeggieCartoon } from "./cartoon/VeggieCartoon";
import { ChannelAvatar, ChannelBanner } from "./channel/ChannelArt";
import { ColorsCartoon } from "./colors/ColorsCartoon";
import { CharacterSheet } from "./engine/Sheet";
import { SceneBack, SceneKind } from "./engine/scenes";

const DevScene: React.FC<{ kind: SceneKind }> = ({ kind }) => <SceneBack kind={kind} />;
import { SongVideo, shortEnd } from "./engine/SongVideo";
import { SONGS } from "./songs";
import { STORIES } from "./stories";
import { StoryVideo, storyTimeline } from "./engine/StoryVideo";
import { COMPILATION_LEN, Compilation, CompilationThumb, MixTeaserShort, TEASER_LEN } from "./compilation/Compilation";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <VeggieRoot />
      <ColorsRoot />
      <Folder name="Compilations">
        <Composition id="MixColorsVeggies" component={Compilation} durationInFrames={COMPILATION_LEN} fps={30} width={1920} height={1080} />
        <Composition id="MixTeaserShort" component={MixTeaserShort} durationInFrames={TEASER_LEN} fps={30} width={1080} height={1920} />
        <Composition id="MixColorsVeggiesThumb" component={CompilationThumb} durationInFrames={1322} fps={30} width={1920} height={1080} />
      </Folder>
      <ChannelRoot />
      {SONGS.map((spec) => (
        <Folder key={spec.id} name={spec.id}>
          <Composition
            id={`${spec.id}Short`}
            component={SongVideo}
            durationInFrames={shortEnd(spec)}
            fps={30}
            width={1080}
            height={1920}
            defaultProps={{ spec, short: true }}
          />
          <Composition
            id={`${spec.id}Wide`}
            component={SongVideo}
            durationInFrames={spec.durationFrames}
            fps={30}
            width={1920}
            height={1080}
            defaultProps={{ spec, short: false }}
          />
        </Folder>
      ))}
      {STORIES.map(({ spec, env }) => {
        const tl = storyTimeline(spec);
        const len = tl.end;
        return (
          <Folder key={spec.id} name={`Story-${spec.id}`}>
            <Composition id={`${spec.id}Short`} component={StoryVideo} durationInFrames={tl.shortEnd} fps={30} width={1080} height={1920} defaultProps={{ spec, env, short: true }} />
            <Composition id={`${spec.id}Cover`} component={StoryVideo} durationInFrames={len} fps={30} width={1080} height={1920} defaultProps={{ spec, env, still: true }} />
            <Composition id={`${spec.id}Wide`} component={StoryVideo} durationInFrames={len} fps={30} width={1920} height={1080} defaultProps={{ spec, env }} />
            <Composition id={`${spec.id}Thumb`} component={StoryVideo} durationInFrames={len} fps={30} width={1920} height={1080} defaultProps={{ spec, env, titleAlways: true, still: true }} />
          </Folder>
        );
      })}
      <Composition id="DevCharacterSheet" component={CharacterSheet} durationInFrames={30} fps={30} width={2700} height={1800} />
      <Composition id="DevCharacterSheetNew" component={CharacterSheet} durationInFrames={30} fps={30} width={2700} height={2400} defaultProps={{ from: "car" }} />
      <Composition id="DevSceneWide" component={DevScene} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={{ kind: "city" as const }} />
      <Composition id="DevScenePortrait" component={DevScene} durationInFrames={300} fps={30} width={1080} height={1920} defaultProps={{ kind: "city" as const }} />
    </>
  );
};

const VeggieRoot: React.FC = () => {
  return (
    <Folder name="Veggie-Squad">
      {/* 9:16 — YouTube Shorts, TikTok, Instagram Reels */}
      <Composition
        id="VeggieCartoon"
        component={VeggieCartoon}
        durationInFrames={842}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ layout: "portrait" as const }}
      />
      {/* 16:9 — regular YouTube video */}
      <Composition
        id="VeggieCartoonWide"
        component={VeggieCartoon}
        durationInFrames={842}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ layout: "landscape" as const }}
      />
    </Folder>
  );
};

export const ChannelRoot: React.FC = () => {
  return (
    <Folder name="Channel-Art">
      {/* Render frame 80 so the title letters have finished popping in */}
      <Composition id="ChannelAvatar" component={ChannelAvatar} durationInFrames={90} fps={30} width={800} height={800} />
      <Composition id="ChannelBanner" component={ChannelBanner} durationInFrames={90} fps={30} width={2560} height={1440} />
    </Folder>
  );
};

const ColorsRoot: React.FC = () => {
  return (
    <Folder name="Rainbow-Colors">
      <Composition
        id="ColorsCartoon"
        component={ColorsCartoon}
        durationInFrames={1322}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ layout: "portrait" as const }}
      />
      <Composition
        id="ColorsCartoonWide"
        component={ColorsCartoon}
        durationInFrames={1322}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ layout: "landscape" as const }}
      />
    </Folder>
  );
};

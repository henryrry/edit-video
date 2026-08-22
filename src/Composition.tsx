import React from "react";
import {
  AbsoluteFill,
  Img,
  Sequence,
  staticFile,
  Video,
  Composition,
  CalculateMetadataFunction,
} from "remotion";
import { getVideoMetadata } from "@remotion/media-utils";

type Props = {};

const calculateMetadata: CalculateMetadataFunction<Props> = async () => {
  try {
    const videoUrl = staticFile("chupanh.mp4");
    const metadata = await getVideoMetadata(videoUrl);
    const durationInFrames = Math.ceil((metadata.durationInSeconds || 72.84) * 30);

    return {
      durationInFrames: durationInFrames || 2186,
      fps: 30,
      width: 1080,
      height: 1920,
    };
  } catch (err) {
    return {
      durationInFrames: 2186,
      fps: 30,
      width: 1080,
      height: 1920,
    };
  }
};

export const MyComposition = () => {
  return (
    <Composition
      id="MyComp"
      component={MyComponent}
      durationInFrames={2186}
      fps={30}
      width={1080}
      height={1920}
      calculateMetadata={calculateMetadata}
    />
  );
};

export const MyComponent: React.FC = () => {
  return (
    <>
      {/* ── 1. TIMELINE VIDEO CHÍNH: chupanh.mp4 ── */}
      <AbsoluteFill style={{ backgroundColor: "#000000" }}>
        <Video
          src={staticFile("chupanh.mp4")}
          style={{ objectFit: "cover", width: "100%", height: "100%" }}
          delayRenderTimeoutInMilliseconds={600000}
        />
      </AbsoluteFill>

      {/* ── 2. POPUP taskl.png (Giây 4 -> Giây 7: frame 120 -> duration 90) ── */}
      <Sequence from={120} durationInFrames={90}>
        <AbsoluteFill style={{ zIndex: 100 }}>
          <Img
            src={staticFile("taskl.png")}
            style={{
              position: "absolute",
              bottom: "15%",
              left: "50%",
              transform: "translateX(-50%)",
              width: "100%",
              height: "200px",
              zIndex: 100,
              objectFit: "contain",
              filter: "drop-shadow(4px 4px 10px rgba(0,0,0,0.8))",
            }}
          />
        </AbsoluteFill>
      </Sequence>

      {/* ── 3. LOGO THƯƠNG HIỆU: Góc TRÊN bên PHẢI ── */}
      <Img
        src={staticFile("logo-white.png")}
        style={{
          position: "absolute",
          top: "5%",
          right: "40px",
          width: "250px",
          zIndex: 9999,
          filter: "drop-shadow(2px 4px 6px rgba(0,0,0,0.5))",
        }}
      />

      {/* ── 4. HỆ THỐNG KHỐI CHE (Blur Mask Box: w=400px, h=200px, left=0, bottom=30%) ── */}
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: "30%",
          width: "400px",
          height: "200px",
          backgroundColor: "rgba(0, 0, 0, 0.4)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderRadius: "8px",
          zIndex: 500,
        }}
      />
    </>
  );
};

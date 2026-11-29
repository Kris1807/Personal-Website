// @vitest-environment jsdom
import { expect, it } from "vitest";
import { createExhibitVideo } from "./exhibit-video.js";

it("presents a native inline player that waits for the visitor to press Play", () => {
  const figure = createExhibitVideo({ title: "CNN Project walkthrough", src: "assets/museum/cnn-demo.mp4" });
  const video = figure.querySelector("video");
  expect(figure.querySelector("figcaption").textContent).toBe("CNN Project walkthrough");
  expect(video.getAttribute("aria-label")).toBe("CNN Project walkthrough");
  expect(video.src).toMatch(/\/assets\/museum\/cnn-demo\.mp4$/);
  expect(video.controls).toBe(true);
  expect(video.playsInline).toBe(true);
  expect(video.autoplay).toBe(false);
  expect(video.preload).toBe("metadata");
  expect(figure.querySelector("[role=status]").hidden).toBe(true);
  video.dispatchEvent(new Event("error"));
  expect(figure.querySelector("[role=status]").hidden).toBe(false);
});

it("sets the playback rate and clamps time skips to the recording", () => {
  const figure = createExhibitVideo({ title: "Walkthrough", src: "assets/museum/cnn-demo.mp4" });
  const video = figure.querySelector("video");
  const speed = figure.querySelector("select");
  const [back, forward] = figure.querySelectorAll("button");
  expect(back.disabled).toBe(true);
  speed.value = "1.5";
  speed.dispatchEvent(new Event("change"));
  expect(video.playbackRate).toBe(1.5);
  expect(video.defaultPlaybackRate).toBe(1.5);
  video.playbackRate = 0.75;
  video.dispatchEvent(new Event("ratechange"));
  expect(speed.value).toBe("0.75");

  Object.defineProperty(video, "duration", { value: 30 });
  video.dispatchEvent(new Event("loadedmetadata"));
  expect(forward.disabled).toBe(false);
  forward.click();
  expect(video.currentTime).toBe(15);
  back.click();
  back.click();
  expect(video.currentTime).toBe(0);
  video.currentTime = 26;
  forward.click();
  expect(video.currentTime).toBe(30);
});

const playbackRates = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

function videoControls(video) {
  const controls = document.createElement("div");
  controls.className = "exhibit-video-controls";
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", "Walkthrough playback");

  const speedLabel = document.createElement("label");
  speedLabel.className = "exhibit-video-speed";
  speedLabel.textContent = "Speed";
  const speed = document.createElement("select");
  speed.className = "museum-link";
  speed.setAttribute("aria-label", "Playback speed");
  for (const rate of playbackRates) {
    const option = document.createElement("option");
    option.value = String(rate);
    option.textContent = rate === 1 ? "1× Normal" : `${rate}×`;
    speed.append(option);
  }
  speed.value = "1";
  speed.addEventListener("change", () => {
    video.defaultPlaybackRate = Number(speed.value);
    video.playbackRate = video.defaultPlaybackRate;
  });
  video.addEventListener("ratechange", () => {
    if (playbackRates.includes(video.playbackRate)) speed.value = String(video.playbackRate);
  });
  speedLabel.append(speed);

  const skipButtons = [-15, 15].map(amount => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "museum-link";
    button.textContent = amount < 0 ? "−15 sec" : "+15 sec";
    button.setAttribute("aria-label", amount < 0 ? "Back 15 seconds" : "Forward 15 seconds");
    button.addEventListener("click", () => {
      if (Number.isFinite(video.duration)) {
        video.currentTime = Math.min(video.duration, Math.max(0, video.currentTime + amount));
      }
    });
    return button;
  });
  const updateSkip = () => {
    for (const button of skipButtons) button.disabled = !Number.isFinite(video.duration) || video.duration <= 0;
  };
  for (const event of ["loadedmetadata", "durationchange", "emptied", "error"]) video.addEventListener(event, updateSkip);
  updateSkip();
  controls.append(speedLabel, ...skipButtons);
  return controls;
}

export function createExhibitVideo(recording) {
  const figure = document.createElement("figure");
  figure.className = "exhibit-recording";

  const label = document.createElement("figcaption");
  label.textContent = recording.title;

  const video = document.createElement("video");
  video.controls = true;
  video.playsInline = true;
  video.preload = "metadata";
  video.src = new URL(`../${recording.src}`, import.meta.url).href;
  video.setAttribute("aria-label", recording.title);

  const fallback = document.createElement("p");
  fallback.className = "recording-note";
  fallback.hidden = true;
  fallback.setAttribute("role", "status");
  fallback.textContent = "This browser couldn’t play the walkthrough. ";
  const direct = document.createElement("a");
  direct.href = video.src;
  direct.textContent = "Open the video file";
  fallback.append(direct);
  video.addEventListener("error", () => { if (video.hasAttribute("src")) fallback.hidden = false; });

  figure.append(label, videoControls(video), video, fallback);
  return figure;
}

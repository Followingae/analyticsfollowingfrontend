import { forwardRef } from "react";
import { Pass } from "./selvedge/Pass.jsx";
import { setFontURLs } from "./selvedge/face.js";

setFontURLs(
  new URL("./selvedge/fonts/inter.woff2", import.meta.url).href,
  new URL("./selvedge/fonts/geist-mono.woff2", import.meta.url).href,
);

const SETTINGS = {
  glowA: "#b9d63a",
  glowALight: "#d7f25c",
  glowB: "#7f9a24",
  glowBLight: "#b9d63a",
  glowC: "#f3fad6",
  glowCLight: "#e9f7a8",
  lanyard: "#d7f25c",
  lanyardLight: "#1d1d1f",
  lanyardText: "#1d1d1f",
  lanyardTextLight: "#d7f25c",
};

export const EventPass = forwardRef(function EventPass({ appearance = "auto", style, className, ...settings }, ref) {
  return (
    <Pass
      ref={ref}
      settings={{ ...SETTINGS, ...settings, card: "event" }}
      appearance={appearance}
      style={{ minHeight: 480, ...style }}
      className={className}
    />
  );
});

export default EventPass;

import { useEffect } from "react";
import { useAudioPlayer, setAudioModeAsync } from "expo-audio";

// Loads the four game sounds once and returns a play function
export function useSounds() {
  const players = {
    flip: useAudioPlayer(require("../assets/sounds/flip.wav")),
    match: useAudioPlayer(require("../assets/sounds/match.wav")),
    miss: useAudioPlayer(require("../assets/sounds/miss.wav")),
    win: useAudioPlayer(require("../assets/sounds/win.wav")),
  };

  useEffect(() => {
    // Audible even when the iPhone is set to silent
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
  }, []);

  return function play(name) {
    const player = players[name];
    if (!player) return;
    player.seekTo(0);
    player.play();
  };
}

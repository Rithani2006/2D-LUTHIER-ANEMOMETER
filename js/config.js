export const GAME_STATES = {
  MENU: "menu",
  PLAYING: "playing",
  PAUSED: "paused",
  GAME_OVER: "gameover",
};

export const GAME_CONFIG = {
  title: "Luthier Anemometer",
  width: 960,
  height: 540,
  totalLevels: 4,
  physics: {
    gravity: 0.55,
    maxFallSpeed: 12,
  },
  colors: {
    background: "#131b24",
    accent: "#6ec6ca",
    brass: "#c9a15a",
    text: "#f4efe6",
  },
};

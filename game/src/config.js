// Shared tuning, palette and small math helpers for Turkey Run.
(function () {
  const TR = window.TR = window.TR || {};

  TR.C = {
    W: 1280,
    H: 720,
    GROUND: 570,
    GOAL: 1200,
    KITCHEN_AT: 600,
    START_LIVES: 3,
    START_CORN: 2,
    GRAVITY: 1750,
    JUMP: -660,
    BASE_SPEED: 230,
    MAX_SPEED: 355,
    PLAYER_X: 320,
    PLAYER_MIN: 90,
    PLAYER_MAX: 760,
    HUD_FONT: 'Georgia, "Times New Roman", serif'
  };

  TR.P = {
    skyTop: '#382544',
    skyMid: '#e9794f',
    skyLow: '#ffcf87',
    hillsFar: '#7f5a67',
    hillsNear: '#4f5c53',
    grass: '#6c8247',
    dirt: '#9d6b45',
    barn: '#a83c34',
    cream: '#f8e8c8',
    gold: '#ffc94d',
    ember: '#ff7a33',
    ink: '#2b1c24',
    red: '#d64040',
    blue: '#4d7fa8',
    kitchen: '#e8cfae',
    tile: '#b8785d'
  };

  TR.clamp = function (v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };
  TR.lerp = function (a, b, t) { return a + (b - a) * t; };
  TR.rand = function (a, b) { return a + Math.random() * (b - a); };
  TR.pick = function (list) { return list[Math.floor(Math.random() * list.length)]; };
})();

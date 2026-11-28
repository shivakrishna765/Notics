/**
 * NOCTIS — Site Configuration
 * Tune section heights, frame counts, frame paths, chapter ranges,
 * dismantle callout coordinates, and lineup models here.
 */

window.NOCTIS_CONFIG = {
  // Sequence frame counts and paths (no spaces in output paths)
  sequences: {
    hero: {
      frameCount: 594,
      preloadInitial: 40,
      desktopPath: (i) => `assets/frames/hero/frame_${String(i).padStart(4, "0")}.webp`,
      mobilePath: (i) => `assets/frames/hero-mobile/frame_${String(i).padStart(4, "0")}.webp`,
      reducedMotionProgress: [0, 0.35, 0.65, 1.0],
    },
    dismantle: {
      frameCount: 198,
      desktopPath: (i) => `assets/frames/dismantle/frame_${String(i).padStart(4, "0")}.webp`,
      mobilePath: (i) => `assets/frames/dismantle-mobile/frame_${String(i).padStart(4, "0")}.webp`,
      reducedMotionProgress: [0, 1.0],
    },
  },

  // Pinned section scroll heights (CSS vh values)
  sections: {
    heroHeightVh: 600,
    dismantleHeightVh: 350,
    mobileBreakpointPx: 768,
    canvasFadeStart: 0.95, // Hero canvas fades to --asphalt over last 5%
    scrollLerp: 0.15,
    cursorLerp: 0.18,
    hoverDebounceMs: 80,
    grainFps: 8,
  },

  // Hero chapters mapped to normalized scroll progress [0..1]
  heroChapters: [
    {
      id: "chapter-1",
      hudIndex: "01/04",
      start: 0.0,
      end: 0.12,
      fadeInEnd: 0.02,
      fadeOutStart: 0.09,
    },
    {
      id: "chapter-2",
      hudIndex: "02/04",
      start: 0.22,
      end: 0.4,
      fadeInEnd: 0.26,
      fadeOutStart: 0.36,
    },
    {
      id: "chapter-3",
      hudIndex: "03/04",
      start: 0.5,
      end: 0.68,
      fadeInEnd: 0.54,
      fadeOutStart: 0.64,
    },
    {
      id: "chapter-4",
      hudIndex: "04/04",
      start: 0.8,
      end: 1.0,
      fadeInEnd: 0.84,
      fadeOutStart: 1.01, // Remains legible through 100%
    },
  ],

  // Hero HUD telemetry ranges
  heroTelemetry: {
    maxSpeedKmh: 118,
    maxDistanceKm: 4.2,
  },

  // Dismantle callouts: appear sequentially after 70% scroll progress.
  // Coordinates are percentages of the rendered car frame area (or viewport).
  dismantleCallouts: [
    {
      id: "body",
      label: "BODY",
      text: "Carbon composite monocoque",
      threshold: 0.72,
      // Dot position on the car (%) and label anchor offset direction
      x: 52,
      y: 35,
      dx: -10,
      dy: -12,
      align: "right",
    },
    {
      id: "battery",
      label: "BATTERY",
      text: "110 kWh structural pack",
      threshold: 0.78,
      x: 47,
      y: 78,
      dx: -12,
      dy: 8,
      align: "right",
    },
    {
      id: "drive",
      label: "DRIVE",
      text: "Dual axial-flux motors, 680 kW",
      threshold: 0.84,
      x: 68,
      y: 66,
      dx: 10,
      dy: 12,
      align: "left",
    },
    {
      id: "light",
      label: "LIGHT",
      text: "Single-line LED signature",
      threshold: 0.9,
      x: 91,
      y: 58,
      dx: -6,
      dy: -18,
      align: "right",
    },
  ],

  // Lineup models for Section 4
  lineupModels: [
    {
      id: "gt-e",
      number: "01",
      name: "GT-E",
      tagline: "The grand tourer.",
      image: "assets/cars/gt-e.webp",
      alt: "NOCTIS GT-E electric grand tourer coupe in matte graphite, side profile",
      range: "640 KM",
      acceleration: "3.1 S",
      power: "680 KW",
      swatches: [
        { name: "Matte Graphite", hex: "#2A2D34" },
        { name: "Asphalt Black", hex: "#14161A" },
        { name: "Satin Bone", hex: "#D6D2CA" },
        { name: "Midnight Blue", hex: "#142238" },
      ],
    },
    {
      id: "s",
      number: "02",
      name: "S",
      tagline: "Four doors, no compromise.",
      image: "assets/cars/s.webp",
      alt: "NOCTIS S electric four-door sport sedan in satin bone white, side profile",
      range: "600 KM",
      acceleration: "3.6 S",
      power: "520 KW",
      swatches: [
        { name: "Satin Bone", hex: "#D6D2CA" },
        { name: "Matte Graphite", hex: "#2A2D34" },
        { name: "Asphalt Black", hex: "#14161A" },
        { name: "Liquid Silver", hex: "#8E949E" },
      ],
    },
    {
      id: "x",
      number: "03",
      name: "X",
      tagline: "Higher, never heavier.",
      image: "assets/cars/x.webp",
      alt: "NOCTIS X electric coupe SUV in midnight blue, side profile",
      range: "560 KM",
      acceleration: "4.2 S",
      power: "480 KW",
      swatches: [
        { name: "Midnight Blue", hex: "#142238" },
        { name: "Matte Graphite", hex: "#2A2D34" },
        { name: "Satin Bone", hex: "#D6D2CA" },
        { name: "Obsidian Green", hex: "#16241E" },
      ],
    },
    {
      id: "r",
      number: "04",
      name: "R",
      tagline: "Built for the track.",
      image: "assets/cars/r.webp",
      alt: "NOCTIS R two-seat electric track coupe in satin black with red accents, side profile",
      range: "420 KM",
      acceleration: "2.4 S",
      power: "900 KW",
      swatches: [
        { name: "Stealth Black", hex: "#111216" },
        { name: "Taillight Red", hex: "#8B1B16" },
        { name: "Matte Graphite", hex: "#2A2D34" },
        { name: "Tungsten", hex: "#5A606A" },
      ],
    },
    {
      id: "one",
      number: "05",
      name: "ONE",
      tagline: "The future, early.",
      image: "assets/cars/one.webp",
      alt: "NOCTIS ONE electric concept hypercar in liquid silver, side profile",
      range: "CONCEPT",
      acceleration: "—",
      power: "—",
      swatches: [
        { name: "Liquid Silver", hex: "#9BA1AB" },
        { name: "Asphalt Black", hex: "#14161A" },
        { name: "Raw Carbon", hex: "#22252A" },
        { name: "Xenon Ice", hex: "#CFE3FF" },
      ],
    },
  ],
};

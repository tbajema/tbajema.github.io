// Every look of the site. Clicking the logo goes through one list; the button next to it switches lists.
// The dark list comes first, then the light one.
// triangles: one colour (shaded automatically) or three, one for each side.
const darkLooks = [
  { logo: "red", text: "#ebebeb", triangles: "#222222" },
  { logo: "mono", text: "#f2f2f2", triangles: "#2a2a2a" },
  { logo: "gold", text: "#f7e6b8", triangles: ["#4a3a10", "#33260a", "#1c1404"] },
  { logo: "glasses", text: "#e6fbff", triangles: ["#4a0a12", "#003c44", "#0a1c24"] },
  { logo: "sunset", text: "#ffe6cf", triangles: ["#4a2408", "#3f0a24", "#200528"] },
  { logo: "neon", text: "#ffe6f8", triangles: ["#47143a", "#003a3d", "#150838"] },
  { logo: "acid", text: "#f0ffd0", triangles: ["#2e4400", "#1a2b00", "#0d1700"] },
  { logo: "film", text: "#ffe9b8", triangles: ["#4a3300", "#451004", "#220600"] },
  { logo: "cyano", text: "#e8f3ff", triangles: "#0d3266" },
  { logo: "vapor", text: "#e6fffe", triangles: ["#47183a", "#0d3f42", "#1f0f45"] },
  { logo: "lavender", text: "#eee8ff", triangles: "#2f2850" },
];
const lightLooks = [
  { logo: "red", background: "#ffffff", text: "#2a0606", triangles: "#e9b9b9" },
  { logo: "midnight", background: "#faf9f6", text: "#0a1640", triangles: "#bccbf0" },
  { logo: "invert", background: "#ffffff", text: "#3a0000", triangles: "#f3b0b0" },
  { logo: "pop", background: "#ffffff", text: "#10246b", triangles: ["#ffd0e3", "#fff3a6", "#cdd9fb"] },
  { logo: "rose", background: "#ffffff", text: "#4a2a33", triangles: "#f7bcc8" },
  { logo: "lavender", background: "#faf9f6", text: "#33294f", triangles: "#cbbcf5" },
  { logo: "mint", background: "#ffffff", text: "#1f3d31", triangles: "#a9dfc6" },
  { logo: "sky", background: "#ffffff", text: "#1d3a57", triangles: "#b5d8f7" },
  { logo: "candy", background: "#faf9f6", text: "#3f3560", triangles: ["#fbd0dd", "#fdf3cf", "#dcd6f7"] },
  { logo: "peach", background: "#faf9f6", text: "#54321c", triangles: "#f7cdae" },
  { logo: "cotton", background: "#ffffff", text: "#2f3d63", triangles: ["#cfe6ff", "#ffe0ec", "#dbe3f8"] },
  { logo: "sherbet", background: "#faf9f6", text: "#5a3431", triangles: ["#cdeedd", "#ffe9d2", "#f9d3d0"] },
];
const looks = [
  ...darkLooks.map((look) => ({ ...look, mode: "dark", background: "#000000" })),
  ...lightLooks.map((look) => ({ ...look, mode: "light" })),
].map((look, i) => ({ ...look, number: i + 1 }));

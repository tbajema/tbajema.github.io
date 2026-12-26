// Escher-style backdrop: interlocking impossible triangles, lightest in the middle of the screen.
const paintBackdrop = (() => {
  const SIZE = 19;                    // thickness of the bars in the big pattern, in pixels, on a large screen
  const REACH = 1.08;                 // how far the fade from the middle runs: 1 = the screen's edges, 1.41 = its corners
  const SHADES = [1, 0.5, 0.2];       // strength of the three sides when a look has one colour

  // Points are given by their distance, in bars, outside each side of the triangular hole.
  // Two distances fix a point; the third (null) follows, because all three add up to -HOLE.
  const HOLE = 1.6, GAP = 0.2;
  const INNER = HOLE / 3 + 2 + GAP;   // from a triangle's centre to the side of its cell
  const SIDE = 2 * Math.sqrt(3) * INNER;
  const normals = [90, 210, 330].map((deg) => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)]);
  const bar = [[0, null, 0], [0, 1, null], [null, 1, 2], [null, 2, 1], [1, 2, null], [1, null, 0]];
  const toPoint = (distances) => {
    const known = distances.reduce((sum, d) => sum + (d ?? 0), 0);
    const all = distances.map((d) => ((d ?? -HOLE - known) + HOLE / 3) * 2 / 3);
    return [0, 1].map((axis) => all.reduce((sum, d, i) => sum + d * normals[i][axis], 0));
  };
  // The same bar turned three times makes the impossible triangle.
  const bars = [0, 1, 2].map((turn) => bar.map((d) => toPoint([0, 1, 2].map((i) => d[(i - turn + 3) % 3]))));

  // The middle of each side; it decides how light that side is.
  const middles = bars.map((points) => [0, 1].map((axis) => points.reduce((sum, p) => sum + p[axis], 0) / points.length));

  const canvas = document.createElement("canvas");
  canvas.id = "backdrop";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  let sides, background;

  function drawBackdrop() {
    if (!sides) return;
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, canvas.width / 2, canvas.height / 2);
    ctx.lineWidth = 0.6; // Closes the hairline gaps between neighbouring sides.
    ctx.lineJoin = "round";
    const unit = SIZE * Math.max(0.6, Math.min(1, w / 1300));
    const inner = INNER * unit, side = SIDE * unit;

    const rows = Math.ceil(h / 2 / (3 * inner)) + 1, columns = Math.ceil(w / 2 / side) + 1;
    for (let row = -rows; row <= rows; row++) {
      for (let column = -columns; column <= columns; column++) {
        for (const up of [1, -1]) {
          const x = (column + (row & 1) / 2) * side + (up < 0 ? side / 2 : 0);
          const y = row * 3 * inner - (up < 0 ? inner : 0);
          bars.forEach((points, i) => {
            // One flat colour per side: a gradient inside a side would show up as bands.
            const [mx, my] = middles[i].map((m) => m * up * unit);
            const strength = 1 - Math.hypot((x + mx) / (w / 2), (y + my) / (h / 2)) / REACH;
            if (strength <= 0) return;
            const colour = background.map((from, c) => Math.round(from + (sides[i][c] - from) * strength));
            ctx.fillStyle = ctx.strokeStyle = `rgb(${colour})`;
            ctx.beginPath();
            points.forEach(([px, py]) => ctx.lineTo(x + up * px * unit, y + up * py * unit));
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          });
        }
      }
    }
  }

  new ResizeObserver(drawBackdrop).observe(canvas);
  return (look) => {
    background = rgb(look.background);
    sides = Array.isArray(look.triangles)
      ? look.triangles.map(rgb)
      : SHADES.map((shade) => rgb(look.triangles).map((to, c) => background[c] + (to - background[c]) * shade));
    drawBackdrop();
  };
})();

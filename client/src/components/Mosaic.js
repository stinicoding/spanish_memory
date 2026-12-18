import { memo } from "react";
import Svg, { Polygon, Circle, Ellipse, Rect } from "react-native-svg";
import { colors, mosaicPalette } from "../theme";

// Small seeded random generator: same card = same pattern
function seededRandom(seed) {
  let t = seed + 0x6d2b79f5;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// Trencadís: a jittered grid, each cell "broken" into two triangles
function buildShards(width, height, cols, rows, random, palette) {
  const cw = width / cols;
  const ch = height / rows;
  const points = [];
  for (let y = 0; y <= rows; y++) {
    points.push([]);
    for (let x = 0; x <= cols; x++) {
      const edgeX = x === 0 || x === cols;
      const edgeY = y === 0 || y === rows;
      points[y].push([
        x * cw + (edgeX ? 0 : (random() - 0.5) * cw * 0.7),
        y * ch + (edgeY ? 0 : (random() - 0.5) * ch * 0.7),
      ]);
    }
  }
  const pick = () => palette[Math.floor(random() * palette.length)];
  const shards = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const a = points[y][x], b = points[y][x + 1], c = points[y + 1][x + 1], d = points[y + 1][x];
      const tris = random() < 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
      tris.forEach((tri) => shards.push({ points: tri.map((p) => p.join(",")).join(" "), fill: pick() }));
    }
  }
  return shards;
}

// Card back: mosaic with a panot flower (Barcelona's sidewalk tile) in the center
export const MosaicBack = memo(function MosaicBack({ seed = 1 }) {
  const random = seededRandom(seed);
  const shards = buildShards(100, 140, 5, 7, random, mosaicPalette);
  const petal = mosaicPalette[seed % mosaicPalette.length];

  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 140" preserveAspectRatio="none">
      <Rect width="100" height="140" fill={colors.cream} />
      {shards.map((s, i) => (
        <Polygon key={i} points={s.points} fill={s.fill} stroke={colors.cream} strokeWidth={2.2} strokeLinejoin="round" />
      ))}
      <Circle cx="50" cy="70" r="24" fill={colors.cream} />
      {[0, 45, 90, 135].map((angle) => (
        <Ellipse key={angle} cx="50" cy="70" rx="5.5" ry="18" fill={angle % 90 ? colors.saffron : petal}
          transform={`rotate(${angle} 50 70)`} opacity={0.9} />
      ))}
      <Circle cx="50" cy="70" r="5" fill={colors.red} />
    </Svg>
  );
});

// Narrow mosaic strip for the card fronts and the header
export const MosaicBand = memo(function MosaicBand({ seed = 7, palette = mosaicPalette, height = 10 }) {
  const random = seededRandom(seed);
  const shards = buildShards(200, 10, 16, 1, random, palette);
  return (
    <Svg width="100%" height={height} viewBox="0 0 200 10" preserveAspectRatio="none">
      <Rect width="200" height="10" fill={colors.cream} />
      {shards.map((s, i) => (
        <Polygon key={i} points={s.points} fill={s.fill} stroke={colors.cream} strokeWidth={1.2} />
      ))}
    </Svg>
  );
});

import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const source = "public/images/hero-bulk-execution-v7.webp";
const outputDirectory = path.resolve("public/images/hero-halftone");
const width = 1600;
const height = 640;
const cell = 7;
const navy = "#172432";
const orange = "#E47E3D";

const phases = [
  { id: "plan", center: 0.15, spread: 0.23 },
  { id: "verify", center: 0.39, spread: 0.20 },
  { id: "move", center: 0.66, spread: 0.22 },
  { id: "receive-and-approve", center: 0.89, spread: 0.19 },
];

const resized = sharp(source).resize(width, height, { fit: "fill" });
const { data } = await resized.clone().blur(2.1).removeAlpha().raw().toBuffer({ resolveWithObject: true });

const sample = (x, y) => {
  const offset = (Math.min(height - 1, y) * width + Math.min(width - 1, x)) * 3;
  return [data[offset], data[offset + 1], data[offset + 2]];
};

const svgFor = (phase) => {
  const circles = [];
  for (let y = Math.floor(cell / 2); y < height; y += cell) {
    for (let x = Math.floor(cell / 2); x < width; x += cell) {
      const [red, green, blue] = sample(x, y);
      const luminance = (red * 0.2126 + green * 0.7152 + blue * 0.0722) / 255;
      const darkness = Math.pow(1 - luminance, 0.82);
      const warm = red > 105 && red > green * 1.08 && red > blue * 1.22;
      const normalizedX = x / width;
      const phaseWeight = phase ? Math.exp(-Math.pow((normalizedX - phase.center) / phase.spread, 2) * 2.35) : 1;
      if (phase && phaseWeight < 0.035) continue;
      const radius = phase
        ? (0.7 + darkness * 2.45) * (0.35 + phaseWeight * 0.75)
        : 0.55 + darkness * 2.15;
      const opacity = phase
        ? Math.min(0.98, (0.18 + darkness * 0.82) * phaseWeight)
        : 0.30 + darkness * 0.62;
      circles.push(`<circle cx="${x}" cy="${y}" r="${radius.toFixed(2)}" fill="${warm ? orange : navy}" fill-opacity="${opacity.toFixed(3)}"/>`);
    }
  }
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${circles.join("")}</svg>`);
};

await mkdir(outputDirectory, { recursive: true });
await sharp(svgFor(null)).webp({ lossless: true, effort: 6 }).toFile(path.join(outputDirectory, "base.webp"));
for (const phase of phases) {
  await sharp(svgFor(phase)).webp({ lossless: true, effort: 6 }).toFile(path.join(outputDirectory, `${phase.id}.webp`));
}

console.log(`Generated fixed-grid halftone panorama and ${phases.length} phase spotlight overlays.`);

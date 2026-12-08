import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const width = 360;
const height = 188;
const particleCount = 6200;
const scenes = [
  { id: "plan", source: "public/images/execution-flow/08-procurement.webp", position: "attention" },
  { id: "verify", source: "public/images/execution-flow/05-inspection-visit.webp", position: "attention" },
  { id: "move", source: "public/images/execution-flow/09-inland-transportation.webp", position: "centre" },
  { id: "receive-and-approve", source: "public/images/hero-bulk-execution-v7.webp", position: "center" },
];

const hash = (x, y, salt) => {
  let value = Math.imul(x + 17, 374761393) ^ Math.imul(y + 29, 668265263) ^ Math.imul(salt + 11, 1274126177);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967295;
};

const morton = (x, y) => {
  const spread = (value) => {
    let n = Math.max(0, Math.min(1023, value));
    n = (n | (n << 16)) & 0x030000ff;
    n = (n | (n << 8)) & 0x0300f00f;
    n = (n | (n << 4)) & 0x030c30c3;
    n = (n | (n << 2)) & 0x09249249;
    return n;
  };
  return spread(x) | (spread(y) << 1);
};

async function generateScene(scene, sceneIndex) {
  const { data } = await sharp(scene.source).resize(width, height, { fit: "cover", position: scene.position }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const luminanceAt = (x, y) => {
    const offset = (y * width + x) * 3;
    return (data[offset] * 0.2126 + data[offset + 1] * 0.7152 + data[offset + 2] * 0.0722) / 255;
  };
  const candidates = [];
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const offset = (y * width + x) * 3;
      const red = data[offset];
      const green = data[offset + 1];
      const blue = data[offset + 2];
      const luminance = luminanceAt(x, y);
      const edge = Math.min(1, Math.abs(luminanceAt(x + 1, y) - luminanceAt(x - 1, y)) * 2.8 + Math.abs(luminanceAt(x, y + 1) - luminanceAt(x, y - 1)) * 2.8);
      const darkness = 1 - luminance;
      const centerBias = 1 - Math.min(1, Math.hypot((x / width) - 0.5, (y / height) - 0.5) * 1.25);
      const ranking = (darkness * 0.46 + edge * 0.92 + centerBias * 0.10) * 0.76 + hash(x, y, sceneIndex) * 0.42;
      candidates.push({ x, y, luminance, edge, ranking, warmAccent: red > 115 && red > green * 1.12 && green > blue * 0.88 });
    }
  }
  const points = candidates.sort((a, b) => b.ranking - a.ranking).slice(0, particleCount).map((point) => ({
    x: Number(((point.x / (width - 1)) * 2 - 1).toFixed(5)),
    y: Number((1 - (point.y / (height - 1)) * 2).toFixed(5)),
    tone: Number(Math.max(0.16, 1 - point.luminance).toFixed(4)),
    size: Number((0.74 + point.edge * 1.5 + (1 - point.luminance) * 0.42).toFixed(3)),
    accent: point.warmAccent ? 1 : 0,
    order: morton(Math.round((point.x / width) * 1023), Math.round((point.y / height) * 1023)),
  })).sort((a, b) => a.order - b.order).map(({ order: _order, ...point }) => point);
  return { id: scene.id, source: `/${scene.source.replace(/^public\//, "")}`, points };
}

const generated = { version: 1, width, height, particleCount, scenes: await Promise.all(scenes.map(generateScene)) };
const outputDirectory = path.resolve("public/hero-particles");
await mkdir(outputDirectory, { recursive: true });
await writeFile(path.join(outputDirectory, "scenes.json"), JSON.stringify(generated));
console.log(`Generated ${generated.scenes.length} hero scenes with ${particleCount} matched particles each.`);

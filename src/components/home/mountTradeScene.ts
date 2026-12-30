import {
  AdditiveBlending,
  CatmullRomCurve3,
  Group,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";

const ROTATION_PERIOD = 78000;
const MARKER_START = 260;
const MARKER_INTERVAL = 65;
const MARKER_FADE = 210;
const ROUTE_SEGMENTS = 36;
const ROUTE_RADIAL_SEGMENTS = 6;
const INDICES_PER_SEGMENT = ROUTE_RADIAL_SEGMENTS * 6;

const ports = {
  mumbai: { name: "Mumbai", location: [18.95, 72.85] },
  kochi: { name: "Kochi", location: [9.96, 76.25] },
  mundra: { name: "Mundra", location: [22.75, 69.71] },
  naviMumbai: { name: "Navi Mumbai (JNPA)", location: [18.95, 72.95] },
  chennai: { name: "Chennai", location: [13.10, 80.30] },
  visakhapatnam: { name: "Visakhapatnam", location: [17.69, 83.29] },
  kolkata: { name: "Kolkata", location: [22.54, 88.31] },
  cartagena: { name: "Cartagena, Colombia", location: [10.39, -75.54] },
  newYork: { name: "New York / New Jersey", location: [40.68, -74.15] },
  vancouver: { name: "Vancouver, Canada", location: [49.29, -123.07] },
  yokohama: { name: "Yokohama", location: [35.45, 139.67] },
  busan: { name: "Busan", location: [35.10, 129.05] },
  rotterdam: { name: "Rotterdam", location: [51.95, 4.14] },
  mombasa: { name: "Mombasa", location: [-4.06, 39.65] },
  durban: { name: "Durban", location: [-29.88, 31.04] },
  jebelAli: { name: "Jebel Ali", location: [25.01, 55.06] },
  singapore: { name: "Singapore", location: [1.26, 103.82] },
} as const;

// Order example routes westward so each destination faces the viewer on arrival.
const connections = [
  ["mumbai", "jebelAli", 0.10],
  ["kochi", "mombasa", 0.13],
  ["mundra", "rotterdam", 0.15],
  ["chennai", "cartagena", 0.09],
  ["visakhapatnam", "newYork", 0.09],
  ["kolkata", "vancouver", 0.09],
  ["naviMumbai", "yokohama", 0.12],
  ["visakhapatnam", "busan", 0.12],
  ["kolkata", "singapore", 0.10],
  ["kochi", "durban", 0.13],
] as const;

const HOP_DURATION = ROTATION_PERIOD / connections.length;

function toGlobePoint([latitude, longitude]: readonly [number, number]) {
  const lat = latitude * Math.PI / 180;
  const lon = (longitude + 180) * Math.PI / 180;
  return new Vector3(-Math.cos(lon) * Math.cos(lat), Math.sin(lat), Math.sin(lon) * Math.cos(lat));
}

function createTradeRoutes(onRouteChange: (origin: string, destination: string) => void) {
  const group = new Group();
  const line = new MeshBasicMaterial({ color: "#bd853f", transparent: true, opacity: 0.39, depthWrite: false });
  const trail = new MeshBasicMaterial({ color: "#ffd083" });
  const glow = new MeshBasicMaterial({
    color: "#ff9b35",
    blending: AdditiveBlending,
    transparent: true,
    opacity: 0.23,
    depthWrite: false,
  });
  const beacon = new MeshBasicMaterial({ color: "#fff1bb" });
  const points = new SphereGeometry(0.011, 12, 8);
  const halos = new SphereGeometry(0.025, 12, 8);

  const markers = Object.values(ports).map(({ location }) => {
    const marker = new Group();
    marker.position.copy(toGlobePoint(location)).multiplyScalar(1.011);
    marker.add(new Mesh(points, beacon), new Mesh(halos, glow));
    group.add(marker);
    return marker;
  });
  const routeStart = MARKER_START + (markers.length - 1) * MARKER_INTERVAL + MARKER_FADE;
  let introducing = true;

  const routes = connections.map(([origin, destination, height]) => {
    const from = toGlobePoint(ports[origin].location);
    const to = toGlobePoint(ports[destination].location);
    const angle = from.angleTo(to);
    const points = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24;
      return from.clone()
        .multiplyScalar(Math.sin((1 - t) * angle) / Math.sin(angle))
        .addScaledVector(to, Math.sin(t * angle) / Math.sin(angle))
        .multiplyScalar(1.011 + Math.sin(Math.PI * t) * height);
    });
    const curve = new CatmullRomCurve3(points);
    const geometry = new TubeGeometry(curve, ROUTE_SEGMENTS, 0.004, ROUTE_RADIAL_SEGMENTS, false);
    group.add(new Mesh(geometry, line));
    const highlight = new Mesh(geometry.clone(), trail);
    highlight.visible = false;
    group.add(highlight);
    return { curve, geometry, highlight, origin: ports[origin].name, destination: ports[destination].name };
  });

  const pulse = new Group();
  pulse.add(new Mesh(points, beacon), new Mesh(halos, glow));
  pulse.scale.setScalar(1.5);
  pulse.visible = false;
  group.add(pulse);

  let hop = -1;
  let active = routes[0];

  return {
    group,
    update(elapsed: number) {
      if (introducing) {
        markers.forEach((marker, index) => {
          const progress = Math.max(0, Math.min(1, (elapsed - MARKER_START - index * MARKER_INTERVAL) / MARKER_FADE));
          marker.visible = progress > 0;
          marker.scale.setScalar(1 - (1 - progress) ** 2);
        });
        line.opacity = 0.39 * Math.max(0, Math.min(1, (elapsed - MARKER_START) / (routeStart - MARKER_START)));
        if (elapsed < routeStart) return 0;
        introducing = false;
      }

      elapsed -= routeStart;

      const nextHop = Math.floor(elapsed / HOP_DURATION);
      if (nextHop !== hop) {
        active.highlight.visible = false;
        active = routes[nextHop % routes.length];
        hop = nextHop;
        onRouteChange(active.origin, active.destination);
      }

      const phase = (elapsed % HOP_DURATION) / HOP_DURATION;
      const position = Math.min(1, phase / 0.72);
      const tail = Math.max(0, position - 0.22);
      const first = Math.floor(tail * ROUTE_SEGMENTS);
      const last = Math.ceil(position * ROUTE_SEGMENTS);
      active.highlight.geometry.setDrawRange(first * INDICES_PER_SEGMENT, (last - first) * INDICES_PER_SEGMENT);
      active.highlight.visible = phase < 0.94;
      pulse.visible = phase < 0.94;
      active.curve.getPointAt(position, pulse.position);
      return elapsed;
    },
    dispose() {
      points.dispose();
      halos.dispose();
      for (const { geometry, highlight } of routes) {
        geometry.dispose();
        highlight.geometry.dispose();
      }
      line.dispose();
      trail.dispose();
      glow.dispose();
      beacon.dispose();
    },
  };
}

export async function mountTradeScene(
  host: HTMLDivElement,
  cancelled: () => boolean,
  onFallback: () => void,
  onRouteChange: (origin: string, destination: string) => void,
) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;

  const map = await new TextureLoader().loadAsync("/images/trade-hero/earth-surface.webp");
  if (cancelled()) {
    map.dispose();
    return;
  }

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  } catch (error) {
    map.dispose();
    throw error;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  map.colorSpace = SRGBColorSpace;

  const geometry = new SphereGeometry(1, 64, 40);
  const material = new ShaderMaterial({
    uniforms: { earthMap: { value: map } },
    vertexShader: `
      varying vec2 mapUV;
      varying vec3 surfaceNormal;

      void main() {
        mapUV = uv;
        surfaceNormal = normalMatrix * normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D earthMap;
      varying vec2 mapUV;
      varying vec3 surfaceNormal;

      void main() {
        vec3 normal = normalize(surfaceNormal);
        float light = max(0.0, dot(normal, vec3(-0.35, 0.55, 0.75)));
        float rim = pow(1.0 - max(normal.z, 0.0), 3.0);
        vec3 color = texture2D(earthMap, mapUV).rgb * (0.64 + 0.54 * light);
        float rimLight = 0.52 + 0.48 * max(0.0, dot(normal, vec3(-0.75, 0.65, 0.0)));
        color += vec3(0.11, 0.24, 0.41) * rim * rimLight;
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });

  const earth = new Mesh(geometry, material);
  const routes = createTradeRoutes(onRouteChange);
  earth.add(routes.group);
  const scene = new Scene();
  scene.add(earth);
  const extent = 1 / 0.985;
  const camera = new OrthographicCamera(-extent, extent, extent, -extent, 0.1, 10);
  camera.position.z = 3;

  let frame = 0;
  let elapsed = 0;
  let previousTime: number | undefined;
  let slowFrames = 0;
  let failed = false;

  const render = () => {
    const rotationTime = routes.update(elapsed);
    earth.rotation.y = -Math.PI / 2 - (68 * Math.PI / 180) + (rotationTime % ROTATION_PERIOD) / ROTATION_PERIOD * Math.PI * 2;
    renderer.render(scene, camera);
  };

  const suspend = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = undefined;
    slowFrames = 0;
  };

  const fallback = () => {
    failed = true;
    suspend();
    delete host.dataset.live;
    host.dataset.sceneState = "fallback";
    onFallback();
  };

  const draw = (time: number) => {
    const delta = previousTime === undefined ? 0 : time - previousTime;
    if (previousTime !== undefined && delta < 30) {
      frame = requestAnimationFrame(draw);
      return;
    }
    slowFrames = delta > 100 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames >= 10) {
      fallback();
      return;
    }
    elapsed += Math.min(delta, 100);
    previousTime = time;
    render();
    frame = requestAnimationFrame(draw);
  };

  const resize = () => {
    const width = Math.min(host.clientWidth, 850);
    if (width <= 0 || failed) return;
    renderer.setSize(width, width, false);
    render();
  };
  const observer = new ResizeObserver(resize);
  canvas.addEventListener("webglcontextlost", fallback);
  host.append(canvas);
  resize();
  observer.observe(host);

  return {
    setRunning(running: boolean) {
      if (failed) return;
      if (running) {
        host.dataset.live = "true";
        host.dataset.sceneState = "playing";
        if (!frame) frame = requestAnimationFrame(draw);
      } else {
        suspend();
        host.dataset.sceneState = "paused";
        if (host.dataset.motion === "reduced") delete host.dataset.live;
      }
    },
    dispose() {
      suspend();
      delete host.dataset.live;
      delete host.dataset.sceneState;
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", fallback);
      canvas.remove();
      routes.dispose();
      geometry.dispose();
      material.dispose();
      map.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

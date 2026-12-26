/**
 * Dibujos de los pisos de baldosas, hechos con las piezas del logo: barra,
 * cuartos de círculo y volcanes de laderas cóncavas. Se dibujan en unidades de
 * baldosa sobre un área de W por H, así que sirven para cualquier tamaño.
 */
export const colors = {
  ink: "#1b1d20",
  ink2: "#2c3036",
  blue: "#2f55ff",
  deep: "#2443d6",
  sky: "#7e97ff",
  pale: "#dce3ff",
  mist: "#f0f2f6",
  white: "#ffffff",
};

type Color = keyof typeof colors;

const turn = Math.PI / 2;

/**
 * r: rectángulo. q: cuarto de círculo; `d` es el cuadrante (0 abajo-derecha, y
 * sigue en el sentido del reloj). c: círculo. t: polígono. v: volcán. k: isotipo.
 */
const brush = (g: CanvasRenderingContext2D) => ({
  r: (x: number, y: number, w: number, h: number, c: Color) => {
    g.fillStyle = colors[c];
    g.fillRect(x, y, w, h);
  },
  // cuarto de círculo con centro en x,y. d: 0 abajo-derecha, 1 abajo-izquierda, 2 arriba-izquierda, 3 arriba-derecha
  q: (x: number, y: number, r: number, d: number, c: Color) => {
    g.fillStyle = colors[c];
    g.beginPath();
    g.moveTo(x, y);
    g.arc(x, y, r, d * turn, (d + 1) * turn);
    g.fill();
  },
  c: (x: number, y: number, r: number, c: Color) => {
    g.fillStyle = colors[c];
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  },
  t: (p: [number, number][], c: Color) => {
    g.fillStyle = colors[c];
    g.beginPath();
    p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.fill();
  },
  // volcán: dos cuartos de círculo cóncavos
  v: (x: number, b: number, h: number, n: number, c: Color, cap?: Color) => {
    const f = 1.17,
      R = h / (1 - Math.cos(f)),
      L = R * Math.sin(f) + n;
    g.save();
    g.fillStyle = colors[c];
    g.beginPath();
    g.moveTo(x - L, b);
    g.arc(x - L, b - R, R, turn, turn - f, true);
    g.lineTo(x + n, b - h);
    g.arc(x + L, b - R, R, turn + f, turn, true);
    g.closePath();
    g.fill();
    if (cap) {
      g.clip();
      g.fillStyle = colors[cap];
      g.fillRect(x - L, b - h, 2 * L, h * 0.3);
    }
    g.restore();
  },
  k: (x: number, y: number, h: number, a: Color, b: Color) => {
    const u = h / 52;
    g.fillStyle = colors[a];
    g.fillRect(x, y, 18 * u, h);
    g.beginPath();
    g.moveTo(x + 22 * u, y + h);
    g.arc(x + 22 * u, y + h, 24 * u, -turn, 0);
    g.fill();
    g.fillStyle = colors[b];
    g.beginPath();
    g.moveTo(x + 22 * u, y);
    g.arc(x + 22 * u, y, 24 * u, 0, turn);
    g.fill();
  },
  persona: (x: number, y: number, u: number, a: Color, b: Color) => {
    g.fillStyle = colors[a];
    g.beginPath();
    g.arc(x, y + u * 0.55, u * 0.5, 0, 7);
    g.fill();
    g.fillStyle = colors[b];
    g.beginPath();
    g.arc(x, y + u * 2.15, u, 2 * turn, 4 * turn);
    g.fill();
  },
  humo: (x: number, y: number, u: number, c: Color) => {
    g.fillStyle = colors[c];
    for (const [a, b, r] of [
      [0, 0, 0.28],
      [0.42, -0.45, 0.4],
      [1.05, -0.8, 0.55],
      [1.8, -0.85, 0.42],
    ]) {
      g.beginPath();
      g.arc(x + a * u, y + b * u, r * u, 0, 7);
      g.fill();
    }
  },
});

type Brush = ReturnType<typeof brush>;

const drawings = {
  // Portada: la K y, a su lado, lo que Kaled construye
  home(p: Brush, W: number, H: number) {
    p.r(0, 0, W, H, "blue");
    const n = W < 7,
      h = H * 0.8,
      s = H / 10;
    if (n) {
      p.c(W * 0.86, H * 0.3, H * 0.2, "pale");
      p.v(W * 0.04, H, H * 0.6, 0.3, "deep", "sky");
      p.v(W * 0.95, H, H * 0.5, 0.3, "sky", "white");
      p.k(W * 0.12, H - h, h, "white", "ink");
      return;
    }
    p.v(W * 0.05, H, H * 0.62, 0.3, "deep", "sky");
    p.c(W * 0.43, H * 0.36, H * 0.22, "pale");
    p.v(W * 0.47, H, H * 0.66, 0.3, "ink", "white");
    p.humo(W * 0.47, H * 0.27, H * 0.12, "white");
    p.v(W * 0.97, H, H * 0.5, 0.3, "deep", "sky");
    p.k(W * 0.12, H - h, h, "white", "ink");
    let x = W * 0.6,
      y = H * 0.2;
    p.r(x, y, 9 * s, 1.1 * s, "ink");
    for (const i of [0, 1, 2])
      p.c(
        x + (0.6 + i * 0.6) * s,
        y + 0.55 * s,
        0.19 * s,
        (["sky", "pale", "white"] as const)[i]!,
      );
    p.r(x, y + 1.1 * s, 9 * s, 6.9 * s, "white");
    p.r(x + 0.7 * s, y + 2 * s, 3.4 * s, 0.7 * s, "ink");
    p.r(x + 0.7 * s, y + 3 * s, 2.5 * s, 0.7 * s, "ink");
    p.r(x + 0.7 * s, y + 4.3 * s, 2.9 * s, 0.25 * s, "sky");
    p.r(x + 0.7 * s, y + 4.8 * s, 2.2 * s, 0.25 * s, "sky");
    p.r(x + 0.7 * s, y + 5.8 * s, 2 * s, 0.8 * s, "blue");
    p.r(x + 4.8 * s, y + 2 * s, 3.5 * s, 4.6 * s, "pale");
    p.q(x + 4.8 * s, y + 6.6 * s, 3.5 * s, 3, "blue");
    x += 10 * s;
    y = H - 7 * s;
    if (x + 3.4 * s < W) {
      p.r(x, y, 3.4 * s, 3.4 * s, "ink");
      p.persona(x + 1.7 * s, y + 0.25 * s, 1.45 * s, "sky", "white");
      p.r(x, y + 3.4 * s, 3.4 * s, 3.6 * s, "pale");
      [1, 1.9, 1.4, 2.7].forEach((k, i) =>
        p.r(
          x + (0.4 + i * 0.68) * s,
          H - k * s - 0.4 * s,
          0.5 * s,
          k * s,
          i == 3 ? "blue" : "ink",
        ),
      );
    }
  },
  web(p: Brush, W: number, H: number) {
    p.r(0, 0, W, H, "sky");
    const s = Math.min(W / 8, H / 6.4),
      x = (W - 7 * s) / 2,
      y = (H - 5.2 * s) / 2;
    p.q(0, 0, 2 * s, 0, "blue");
    p.q(W, H, 2.6 * s, 2, "deep");
    p.r(x, y, 6.4 * s, 0.8 * s, "ink");
    for (const i of [0, 1, 2])
      p.c(
        x + (0.45 + i * 0.42) * s,
        y + 0.4 * s,
        0.13 * s,
        (["sky", "pale", "white"] as const)[i]!,
      );
    p.r(x, y + 0.8 * s, 6.4 * s, 4.2 * s, "white");
    p.r(x + 0.5 * s, y + 1.4 * s, 2.4 * s, 0.5 * s, "ink");
    p.r(x + 0.5 * s, y + 2.1 * s, 1.8 * s, 0.5 * s, "ink");
    p.r(x + 0.5 * s, y + 3 * s, 2 * s, 0.18 * s, "sky");
    p.r(x + 0.5 * s, y + 3.35 * s, 1.5 * s, 0.18 * s, "sky");
    p.r(x + 0.5 * s, y + 3.95 * s, 1.4 * s, 0.5 * s, "blue");
    p.r(x + 3.4 * s, y + 1.4 * s, 2.5 * s, 3.1 * s, "pale");
    p.q(x + 3.4 * s, y + 4.5 * s, 2.5 * s, 3, "blue");
    p.c(x + 5.2 * s, y + 1.95 * s, 0.32 * s, "ink");
    p.r(x + 5.5 * s, y + 2.5 * s, 1.7 * s, 3 * s, "ink");
    p.r(x + 5.65 * s, y + 2.75 * s, 1.4 * s, 2.45 * s, "mist");
    p.q(x + 5.65 * s, y + 2.75 * s, 1.4 * s, 0, "blue");
    p.r(x + 5.85 * s, y + 4.45 * s, 1 * s, 0.4 * s, "ink");
  },
  crm(p: Brush, W: number, H: number) {
    p.r(0, 0, W, H, "blue");
    const s = 2,
      n = Math.ceil(W / s),
      m = Math.ceil(H / s);
    const f: [Color, Color, Color][] = [
      ["deep", "white", "sky"],
      ["white", "ink", "blue"],
      ["sky", "ink", "white"],
      ["ink", "sky", "white"],
      ["pale", "blue", "ink"],
      ["blue", "pale", "white"],
    ];
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const [b, c, d] = f[(i + j * 2 + (j % 2) * 3) % 6]!;
        const x = i * s,
          y = H - (j + 1) * s;
        p.r(x, y, s, s, b);
        p.persona(x + 1, y + 0.12, 0.86, c, d);
      }
  },
  automation(p: Brush, W: number, H: number) {
    p.r(0, 0, W, H, "pale");
    const u = Math.min(H / 6, W / 6.6),
      b = H - Math.max(1.6 * u, (H - 4.6 * u) / 2);
    p.q(W, 0, 1.6 * u, 1, "sky");
    p.r(0, b, W, 0.6 * u, "ink");
    for (let x = 0.5 * u; x < W; x += 1.1 * u)
      p.c(x, b + 0.3 * u, 0.16 * u, "sky");
    for (let x = 1.2 * u; x < W; x += 3 * u)
      p.r(x, b + 0.6 * u, 0.35 * u, H, "ink2");
    const m = W / 2 - 1.25 * u;
    for (let x = m + 3.1 * u, i = 0; x < W; x += 1.35 * u, i++) {
      p.r(
        x,
        b - 1.1 * u,
        1.1 * u,
        1.1 * u,
        (["deep", "white", "blue"] as const)[i % 3]!,
      );
      p.q(
        x,
        b - 1.1 * u,
        1.1 * u,
        0,
        (["sky", "blue", "ink"] as const)[i % 3]!,
      );
    }
    for (let x = m - 1.5 * u, i = 0; x > -u; x -= 1.35 * u, i++)
      i % 3 == 0
        ? p.c(x + 0.55 * u, b - 0.55 * u, 0.55 * u, "blue")
        : i % 3 == 1
          ? p.q(x, b, 1.1 * u, 3, "ink")
          : p.t(
              [
                [x, b],
                [x + 1.1 * u, b],
                [x + 0.55 * u, b - 1.1 * u],
              ],
              "deep",
            );
    p.r(m, b - 2.9 * u, 2.5 * u, 2.9 * u, "blue");
    p.r(m + 0.55 * u, b - 1.35 * u, 1.4 * u, 1.35 * u, "ink");
    p.r(m - 0.25 * u, b - 3.7 * u, 3 * u, 0.95 * u, "ink");
    p.k(m + 0.93 * u, b - 2.45 * u, 0.75 * u, "white", "sky");
  },
  system(p: Brush, W: number, H: number) {
    p.r(0, 0, W, H, "mist");
    const s = Math.min(W / 7, H / 6.4),
      x = (W - 6 * s) / 2,
      y = (H - 6 * s) / 2;
    const c = (i: number, j: number, k: Color) =>
      p.r(x + i * 2 * s, y + j * 2 * s, 2 * s, 2 * s, k);
    c(0, 0, "blue");
    c(1, 0, "white");
    c(2, 0, "ink");
    c(0, 1, "ink");
    c(1, 1, "pale");
    c(2, 1, "deep");
    c(0, 2, "sky");
    c(1, 2, "ink");
    c(2, 2, "white");
    p.q(x, y + 2 * s, 2 * s, 3, "white");
    [0.6, 1.1, 0.8, 1.55].forEach((h, i) =>
      p.r(
        x + (2.25 + i * 0.4) * s,
        y + (1.8 - h) * s,
        0.3 * s,
        h * s,
        i == 3 ? "blue" : "ink",
      ),
    );
    p.c(x + 5 * s, y + s, 0.7 * s, "sky");
    p.q(x + 5 * s, y + s, 0.7 * s, 3, "white");
    for (const i of [0, 1, 2]) {
      p.r(x + 0.3 * s, y + (2.4 + i * 0.5) * s, 0.24 * s, 0.24 * s, "sky");
      p.r(
        x + 0.7 * s,
        y + (2.45 + i * 0.5) * s,
        (1 - i * 0.2) * s,
        0.14 * s,
        "white",
      );
    }
    p.persona(x + 3 * s, y + 2.12 * s, 0.86 * s, "deep", "ink");
    p.v(x + 5 * s, y + 4 * s, 0.8 * s, 0.12 * s, "white", "sky");
    p.q(x + 2 * s, y + 4 * s, 2 * s, 1, "ink");
    p.r(x + 2.3 * s, y + 4.9 * s, 1.4 * s, 0.2 * s, "white");
    p.r(x + 2.75 * s, y + 4.55 * s, 0.5 * s, 0.9 * s, "blue");
    p.k(x + 4.4 * s, y + 4.35 * s, 1.3 * s, "ink", "blue");
  },
  person(p: Brush, W: number, H: number) {
    p.r(0, 0, W, H, "sky");
    p.c(W * 0.8, H * 0.3, H * 0.17, "white");
    p.v(W * 0.12, H, H * 0.75, 0.3, "deep", "white");
    p.v(W * 0.88, H, H * 0.55, 0.3, "blue", "pale");
    const u = Math.min(H * 0.42, W * 0.3);
    p.c(W / 2, H - u * 1.62, u * 0.52, "ink");
    p.q(W / 2, H, u * 1.05, 2, "white");
    p.q(W / 2, H, u * 1.05, 3, "white");
    p.k(W / 2 - u * 0.21, H - u * 0.609, u * 0.441, "ink", "blue");
  },
  letter(p: Brush, W: number, H: number) {
    p.r(0, 0, W, H, "deep");
    const s = Math.min(W / 6.4, H / 6),
      x = (W - 5 * s) / 2,
      y = (H - 3.6 * s) / 2;
    p.q(0, H, 2 * s, 3, "blue");
    p.q(W, 0, 2.4 * s, 1, "sky");
    p.q(0, 0, 1.2 * s, 0, "ink");
    p.r(x, y, 5 * s, 3.6 * s, "white");
    p.q(x, y + 3.6 * s, 1.8 * s, 3, "pale");
    p.q(x + 5 * s, y + 3.6 * s, 1.8 * s, 2, "pale");
    p.t(
      [
        [x, y],
        [x + 5 * s, y],
        [x + 2.5 * s, y + 2.2 * s],
      ],
      "sky",
    );
    p.c(x + 2.5 * s, y + 2 * s, 0.62 * s, "ink");
    p.k(x + 2.25 * s, y + 1.7 * s, 0.6 * s, "white", "sky");
  },
  range(p: Brush, W: number, H: number) {
    p.r(0, 0, W, H, "blue");
    const c: [Color, Color][] = [
      ["deep", "sky"],
      ["ink", "white"],
      ["sky", "pale"],
      ["ink", "sky"],
      ["deep", "white"],
    ];
    let i = 0;
    for (let x = H * 0.4; x < W + H; x += H * 0.95, i++) {
      const r = H * [0.5, 0.68, 0.4, 0.58, 0.46][i % 5]!;
      p.v(x, H, r, H * 0.05, ...c[i % 5]!);
      if (i % 5 == 1) p.humo(x, H - r - H * 0.02, H * 0.1, "white");
    }
  },
  missing(p: Brush, W: number, H: number) {
    p.r(0, 0, W, H, "ink");
    const s = Math.min(W / 10, H / 4),
      x = (W - 9 * s) / 2,
      y = (H - 3 * s) / 2;
    for (const o of [0, 6]) {
      p.q(x + (o + 2) * s, y, 2 * s, 1, "white");
      p.r(x + (o + 2) * s, y, 0.9 * s, 3 * s, o ? "blue" : "white");
    }
    p.c(x + 4.4 * s, y + 1.5 * s, 1.5 * s, "sky");
    p.c(x + 4.4 * s, y + 1.5 * s, 0.62 * s, "ink");
  },
} satisfies Record<string, (p: Brush, W: number, H: number) => void>;

export type FloorArt = keyof typeof drawings;

/** Color que se ve antes de que cargue el dibujo. */
export const artBackground: Record<FloorArt, string> = {
  home: "bg-blue",
  web: "bg-sky",
  crm: "bg-blue",
  automation: "bg-pale",
  system: "bg-mist",
  person: "bg-sky",
  letter: "bg-deep",
  range: "bg-blue",
  missing: "bg-ink",
};

export const draw = (
  art: FloorArt,
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
) => drawings[art](brush(context), width, height);

import { colors, draw, type FloorArt } from "./art";

type Tile = {
  /** Puesto en el que se ordena, de 0 a 1. */
  rank: number;
  /** Cuartos de vuelta que tiene cuando está desordenada. */
  messy: number;
  angle: number;
  from: number;
  to: number;
  /** Inicio del giro en curso; `null` si está quieta. */
  start: number | null;
  timer?: ReturnType<typeof setTimeout>;
};

const quarter = Math.PI / 2;
const spin = 520;
const easeOut = (value: number) => 1 - (1 - value) ** 4;

/**
 * Piso de baldosas en un canvas: corta un dibujo en cuadros que giran hasta
 * quedar en orden. Solo dibuja mientras algo se mueve.
 */
export class FloorEngine {
  private context: CanvasRenderingContext2D;
  private picture = document.createElement("canvas");
  private tiles: Tile[] = [];
  private columns = 0;
  private cell = 0;
  private picturePixels = 0;
  private offset = 0;
  private width = 0;
  private height = 0;
  private frame = 0;
  private last = -1;
  private resize: ResizeObserver;
  private still = matchMedia("(prefers-reduced-motion: reduce)");

  constructor(
    private canvas: HTMLCanvasElement,
    private art: FloorArt,
    /** Parte ordenada, de 0 a 1. */
    private order: number,
  ) {
    this.context = canvas.getContext("2d")!;
    this.resize = new ResizeObserver(() => this.measure());
    this.resize.observe(canvas);
  }

  destroy() {
    this.resize.disconnect();
    cancelAnimationFrame(this.frame);
    for (const tile of this.tiles) clearTimeout(tile.timer);
  }

  /** Ordena las baldosas hasta esa parte; `sweep` avanza de izquierda a derecha. */
  setOrder(order: number, sweep = false) {
    this.order = order;
    this.tiles.forEach((tile, index) => {
      const target = tile.rank < order ? 0 : tile.messy;
      if (tile.to % 4 === target) return;
      const column = (index % this.columns) / this.columns;
      this.turn(
        tile,
        target,
        sweep ? column * 380 + tile.rank * 220 : tile.rank * 250,
      );
    });
    this.run();
  }

  /** Gira la baldosa bajo el puntero, que vuelve sola a su lugar. */
  nudge(clientX: number, clientY: number) {
    if (this.still.matches || !this.columns) return;
    const box = this.canvas.getBoundingClientRect();
    const size = box.width / this.columns;
    const rows = this.tiles.length / this.columns;
    const column = Math.floor((clientX - box.left) / size);
    const row = Math.floor(
      (clientY - box.top - (box.height - rows * size)) / size,
    );
    const index = row * this.columns + column;
    const tile = this.tiles[index];
    if (!tile || index === this.last || tile.start !== null) return;
    this.last = index;
    this.turn(tile, Math.round(tile.angle) + 1, 0);
    clearTimeout(tile.timer);
    tile.timer = setTimeout(() => {
      if (tile.rank >= this.order) return;
      this.turn(tile, Math.ceil(tile.to / 4) * 4, 0);
      this.run();
    }, 1400);
    this.run();
  }

  private turn(tile: Tile, to: number, delay: number) {
    if (this.still.matches) {
      tile.angle = tile.to = 0;
      return;
    }
    tile.from = tile.angle;
    tile.to = to;
    tile.start = performance.now() + delay;
  }

  private measure() {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    if (!width || !height || (width === this.width && height === this.height))
      return;
    this.width = width;
    this.height = height;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    this.columns = Math.max(4, Math.round(width / (width < 600 ? 64 : 96)));
    const size = width / this.columns;
    const visibleRows = height / size;
    const rows = Math.ceil(visibleRows - 0.02);
    this.canvas.width = width * ratio;
    this.canvas.height = height * ratio;
    this.cell = size * ratio;
    // La fila de arriba puede quedar cortada: el piso se apoya abajo.
    this.offset = height * ratio - rows * this.cell;
    this.paint(rows, visibleRows, Math.ceil(size * ratio));

    const count = this.columns * rows;
    for (const tile of this.tiles) clearTimeout(tile.timer);
    this.tiles = Array.from({ length: count }, (_, index) => {
      const rank = ((index * 7919) % count) / count;
      const messy =
        1 + ((index * 31 + Math.floor(index / this.columns) * 17) % 3);
      const angle = rank < this.order || this.still.matches ? 0 : messy;
      return { rank, messy, angle, from: angle, to: angle, start: null };
    });
    this.last = -1;
    this.render();
  }

  private paint(rows: number, visibleRows: number, pixels: number) {
    this.picturePixels = pixels;
    this.picture.width = this.columns * pixels;
    this.picture.height = rows * pixels;
    const context = this.picture.getContext("2d")!;
    const hidden = Math.max(0, rows - visibleRows);
    context.scale(pixels, pixels);
    context.translate(0, hidden);
    draw(this.art, context, this.columns, visibleRows);
    if (hidden < 0.01) return;
    // Prolonga la primera línea visible: esa franja se ve cuando giran.
    const line = Math.ceil(hidden * pixels) + 1;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.drawImage(
      this.picture,
      0,
      line,
      this.picture.width,
      1,
      0,
      0,
      this.picture.width,
      line,
    );
  }

  private run() {
    if (this.still.matches) this.render();
    else this.frame ||= requestAnimationFrame((now) => this.step(now));
  }

  private step(now: number) {
    this.frame = 0;
    let moving = false;
    for (const tile of this.tiles) {
      if (tile.start === null) continue;
      const progress = Math.min(1, Math.max(0, (now - tile.start) / spin));
      tile.angle = tile.from + (tile.to - tile.from) * easeOut(progress);
      if (progress < 1) moving = true;
      else {
        tile.angle = tile.to = tile.to % 4;
        tile.start = null;
      }
    }
    this.render();
    if (moving) this.run();
  }

  private render() {
    const { context, cell, columns, picturePixels: pixels } = this;
    if (!columns) return;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = colors.ink;
    context.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.tiles.forEach((tile, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const cos = Math.cos(tile.angle * quarter);
      const sin = Math.sin(tile.angle * quarter);
      // Al girar se encoge lo justo para no salirse de su cuadro.
      const size = cell / (Math.abs(cos) + Math.abs(sin)) + 0.8;
      context.setTransform(
        cos,
        sin,
        -sin,
        cos,
        (column + 0.5) * cell,
        this.offset + (row + 0.5) * cell,
      );
      context.drawImage(
        this.picture,
        column * pixels,
        row * pixels,
        pixels,
        pixels,
        -size / 2,
        -size / 2,
        size,
        size,
      );
    });
  }
}

/**
 * A very small stand-in for the browser's DOM: enough for the board shell (src/ui/k1/panel.ts) and the bake
 * (src/art/bake.ts) to run in Node. Canvases remember what was last put into them.
 */

export class FakeNode {
  parent: FakeEl | null = null;
  constructor(public text = '') {}
  get textContent(): string {
    return this.text;
  }
  set textContent(v: string) {
    this.text = v;
  }
}

type Listener = (e: Record<string, unknown>) => void;

export class FakeEl extends FakeNode {
  kids: FakeNode[] = [];
  attrs = new Map<string, string>();
  listeners = new Map<string, Listener[]>();
  style: Record<string, unknown> = { setProperty: () => undefined };
  dataset: Record<string, string> = {};
  className = '';
  id = '';
  disabled = false;
  tabIndex = 0;
  width = 0;
  height = 0;
  /** The bytes of the last `putImageData`. */
  pixels: Uint8ClampedArray | null = null;
  constructor(public tagName: string) {
    super();
  }
  get classList() {
    const list = (): string[] => this.className.split(/\s+/).filter(Boolean);
    const add = (...cs: string[]): void => void (this.className = [...new Set([...list(), ...cs])].join(' '));
    const remove = (...cs: string[]): void => void (this.className = list().filter((x) => !cs.includes(x)).join(' '));
    return { contains: (c: string) => list().includes(c), add, remove, toggle: (c: string, on = !list().includes(c)) => (on ? add(c) : remove(c), on) };
  }
  override get textContent(): string {
    return this.kids.map((k) => k.textContent).join('');
  }
  override set textContent(v: string) {
    this.kids = v === '' ? [] : [new FakeNode(v)];
  }
  set innerHTML(_v: string) {
    this.kids = [];
  }
  get children(): FakeEl[] {
    return this.kids.filter((k): k is FakeEl => k instanceof FakeEl);
  }
  get childElementCount(): number {
    return this.children.length;
  }
  get lastElementChild(): FakeEl | null {
    return this.children.at(-1) ?? null;
  }
  get isConnected(): boolean {
    return true;
  }
  append(...ns: Array<FakeNode | string | null>): void {
    for (const n of ns) {
      if (n === null || n === undefined) continue;
      const node = typeof n === 'string' ? new FakeNode(n) : n;
      if (node.parent) node.parent.kids = node.parent.kids.filter((k) => k !== node);
      node.parent = this;
      this.kids.push(node);
    }
  }
  replaceChildren(...ns: Array<FakeNode | string | null>): void {
    this.kids = [];
    this.append(...ns);
  }
  remove(): void {
    if (this.parent) this.parent.kids = this.parent.kids.filter((k) => k !== this);
    this.parent = null;
  }
  contains(n: FakeNode | null): boolean {
    for (let p: FakeNode | null = n; p; p = p.parent) if (p === this) return true;
    return false;
  }
  setAttribute(k: string, v: string): void {
    this.attrs.set(k, String(v));
    if (k === 'id') this.id = String(v);
    if (k === 'width' || k === 'height') this[k] = Number(v);
    if (k.startsWith('data-')) this.dataset[k.slice(5)] = String(v);
  }
  getAttribute(k: string): string | null {
    return this.attrs.get(k) ?? null;
  }
  hasAttribute(k: string): boolean {
    return this.attrs.has(k);
  }
  removeAttribute(k: string): void {
    this.attrs.delete(k);
  }
  addEventListener(type: string, fn: Listener): void {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), fn]);
  }
  removeEventListener(type: string, fn: Listener): void {
    this.listeners.set(type, (this.listeners.get(type) ?? []).filter((f) => f !== fn));
  }
  /** What a click (or another event) does. */
  fire(type: string): void {
    for (const fn of this.listeners.get(type) ?? []) fn({ type, target: this, detail: 0, stopPropagation: () => undefined, preventDefault: () => undefined });
  }
  all(): FakeEl[] {
    return [this, ...this.children.flatMap((c) => c.all())];
  }
  querySelector(sel: string): FakeEl | null {
    return this.all().slice(1).find((e) => (sel.startsWith('.') ? e.classList.contains(sel.slice(1)) : e.tagName === sel)) ?? null;
  }
  matches(): boolean {
    return false;
  }
  closest(): null {
    return null;
  }
  focus(): void {}
  scrollIntoView(): void {}
  getBoundingClientRect(): { left: number; top: number; width: number; height: number } {
    return { left: 0, top: 0, width: this.width, height: this.height };
  }
  getContext(): unknown {
    return {
      createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
      putImageData: (img: { data: Uint8ClampedArray }) => void (this.pixels = img.data.slice()),
    };
  }
}

/** Puts the stand-ins where the game looks for the browser. Timers and the clock stay the real ones. */
export function installFakeDom(): void {
  const g = globalThis as Record<string, unknown>;
  g.document = { createElement: (tag: string) => new FakeEl(tag), createTextNode: (t: string) => new FakeNode(t), activeElement: null };
  g.window = { innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, addEventListener: () => undefined, removeEventListener: () => undefined, matchMedia: () => ({ matches: false }), setTimeout, clearTimeout };
  Object.defineProperty(g, 'navigator', { value: { maxTouchPoints: 0 }, configurable: true });
  // The board's own animation loop is not needed: a test repaints when it wants to.
  g.requestAnimationFrame = () => 0;
  g.cancelAnimationFrame = () => undefined;
}

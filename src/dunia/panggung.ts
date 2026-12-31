import * as THREE from 'three';
import type { Fase } from '../inti/sesi';
import type { NamaTokoh } from '../inti/nama';
import type { Adegan } from './adegan';
import { potretTokoh } from './potret';

/** Satu renderer untuk seluruh aplikasi; memasang satu adegan pada satu waktu. */
export class Panggung {
  private render: THREE.WebGLRenderer;
  private adegan: Adegan | null = null;
  private lalu = 0;
  private gambarTokoh: Record<NamaTokoh, string> | null = null;
  private sentuh: { id: number; x: number; y: number; geser: boolean } | null = null;
  fase: Fase = 'siang';
  /** Mode malam menurut jam setempat. */
  gelap = false;

  constructor(private kanvas: HTMLCanvasElement) {
    this.render = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'low-power' });
    this.render.setPixelRatio(Math.min(devicePixelRatio, 2));
    addEventListener('resize', () => this.tata());
    document.addEventListener('visibilitychange', () => this.putar(!document.hidden));
    this.putar(true);

    kanvas.addEventListener('pointerdown', (e) => {
      if (this.sentuh) return;
      this.sentuh = { id: e.pointerId, x: e.clientX, y: e.clientY, geser: false };
      kanvas.setPointerCapture(e.pointerId);
    });
    kanvas.addEventListener('pointermove', (e) => {
      const s = this.sentuh;
      if (s?.id !== e.pointerId) return;
      if (!s.geser && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 12) return;
      if (s.geser) this.adegan?.saatGeser?.(e.clientX - s.x);
      s.geser = true;
      s.x = e.clientX;
    });
    const lepas = (e: PointerEvent) => {
      const s = this.sentuh;
      if (s?.id !== e.pointerId) return;
      this.sentuh = null;
      if (!s.geser && e.type === 'pointerup') this.adegan?.saatKetuk?.(e.clientX, e.clientY);
    };
    kanvas.addEventListener('pointerup', lepas);
    kanvas.addEventListener('pointercancel', lepas);
  }

  private putar(jalan: boolean) {
    this.lalu = 0;
    this.render.setAnimationLoop(jalan ? (t) => this.bingkai(t) : null);
  }
  private bingkai(t: number) {
    const dt = this.lalu ? Math.min(0.05, (t - this.lalu) / 1000) : 0;
    this.lalu = t;
    if (!this.adegan) return;
    this.adegan.suasana(this.fase, this.gelap, Math.min(1, dt * 0.8));
    this.adegan.perbarui(dt);
    this.render.render(this.adegan.scene, this.adegan.kamera);
    this.kanvas.dataset.gambar = `${this.render.info.render.calls}/${this.render.info.render.triangles}`;
  }
  /** Gambar kecil setiap tokoh, dibuat sekali. Adegan digambar ulang seketika supaya layar tidak berkedip. */
  potret(): Record<NamaTokoh, string> {
    if (!this.gambarTokoh) {
      this.gambarTokoh = potretTokoh(this.render);
      this.tata();
      if (this.adegan) this.render.render(this.adegan.scene, this.adegan.kamera);
    }
    return this.gambarTokoh;
  }
  tata() {
    this.render.setSize(innerWidth, innerHeight, false);
    this.adegan?.tata(innerWidth, innerHeight);
  }
  pasang(a: Adegan) {
    this.adegan?.buang();
    this.adegan = a;
    a.suasana(this.fase, this.gelap);
    this.tata();
  }
}

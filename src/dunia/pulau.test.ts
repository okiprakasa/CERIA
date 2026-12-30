import { expect, test } from 'vitest';
import { dataAwal } from '../inti/data';
import { Pulau, PULAU } from './pulau';

const UKURAN = [[360, 720], [390, 844], [375, 550], [768, 1024], [900, 900], [1024, 900], [1024, 768], [1280, 720], [2000, 1085], [2560, 1080]];

test.each(UKURAN)('semua pulau tujuan terlihat di layar %i x %i', (w, h) => {
  for (const nama of PULAU) {
    const p = new Pulau(dataAwal(), nama);
    p.tata(w, h);
    expect(p.tujuan).toHaveLength(PULAU.length - 1);
    for (const { grup } of p.tujuan) {
      const { x, y } = p.keLayar(grup.position);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(w);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(h - 40);
    }
    p.buang();
  }
});

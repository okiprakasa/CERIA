import { expect, test } from 'vitest';
import { cadangkan, daftarRekaman, hapusSemua, pulihkan, rekaman, simpanRekaman } from './simpanan';
import { UCAPAN } from './ucapan';
import lama from './ucapan-lama.json';

const suara = (isi: number) => ({ tipe: 'audio/mp4', isi: new Uint8Array([isi]).buffer, teks: 'x' });
const isi = async (k: string) => new Uint8Array((await rekaman(k))!.isi)[0];

// Rekaman orang tua disimpan menurut kunci ucapan. Kunci atau kalimat yang berubah membuat rekamannya tidak terpakai.
test('ucapan yang sudah pernah terbit tidak dihapus, tidak berganti kunci, dan tidak berubah kalimatnya', () => {
  for (const [k, teks] of Object.entries(lama)) expect([k, UCAPAN.get(k)?.teks]).toEqual([k, teks]);
});

test('memulihkan cadangan tidak menghapus rekaman yang ada di HP', async () => {
  await simpanRekaman('kata.bola', suara(1));
  await simpanRekaman('versi.lain', suara(2)); // ucapan dari versi yang lebih baru
  const berkas = await cadangkan();
  await hapusSemua();
  await simpanRekaman('kata.bola', suara(3));
  await simpanRekaman('kata.buku', suara(4));
  expect(await pulihkan(berkas)).toBe(2);
  expect((await daftarRekaman()).sort()).toEqual(['kata.bola', 'kata.buku', 'versi.lain']);
  expect([await isi('kata.bola'), await isi('kata.buku'), await isi('versi.lain')]).toEqual([1, 4, 2]);
});

test('cadangan yang rusak tidak mengubah rekaman, dan kunci yang tidak wajar dilewati', async () => {
  await hapusSemua();
  await simpanRekaman('kata.bola', suara(5));
  for (const rusak of ['', '{}', '{"aplikasi":"CERIA","data":null}', '{"aplikasi":"CERIA","data":{},"rekaman":{"kata.bola":{"tipe":"a","isi":"***"}}}']) await expect(pulihkan(rusak)).rejects.toThrow();
  expect(await pulihkan('{"aplikasi":"CERIA","data":{},"rekaman":{"__proto__":{"tipe":"a","isi":""},"<b>":{"tipe":"a","isi":""}}}')).toBe(0);
  expect(await isi('kata.bola')).toBe(5);
});
test('semua kunci ucapan bisa dipulihkan dari cadangan', () => {
  for (const k of UCAPAN.keys()) expect(k).toMatch(/^[a-z]+(\.[a-z0-9 ]{1,40}){1,2}$/);
});

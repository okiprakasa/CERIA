import { registerSW } from 'virtual:pwa-register';
import './gaya.css';
import { Aplikasi } from './aplikasi';
import { Panggung } from './dunia/panggung';

// Versi baru hanya dipasang di layar judul, supaya permainan tidak terputus.
let diJudul = true;
const perbarui = registerSW({ onNeedRefresh: () => { if (diJudul) void perbarui(true); } });

for (const jenis of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(jenis, (e) => e.preventDefault());

const panggung = new Panggung(document.querySelector<HTMLCanvasElement>('#dunia')!);
void new Aplikasi(panggung, (ya) => { diJudul = ya; }).mulai();

import './gaya.css';
import { Aplikasi } from './aplikasi';
import { Panggung } from './dunia/panggung';
import { aturJudul, mulaiPembaruan } from './pembaruan';

mulaiPembaruan();

for (const jenis of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(jenis, (e) => e.preventDefault());

const panggung = new Panggung(document.querySelector<HTMLCanvasElement>('#dunia')!);
void new Aplikasi(panggung, aturJudul).mulai();

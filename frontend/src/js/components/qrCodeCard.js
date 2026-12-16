import qrcode from '../vendor/qrcode.mjs';
import { esc } from '../core/utils.js';

export function buildClinicalQrPayload(idoso, meds) {
  const continuos = meds
    .filter(m => m.critico)
    .map(m => `${m.nome} ${m.dose} (${m.hora})`)
    .join('; ');

  return [
    'AMPAROAPP - FICHA CLINICA DE EMERGENCIA (MVP)',
    `Paciente: ${idoso.nome} (${idoso.idade} anos)`,
    `Tipo Sanguineo: ${idoso.sangue}`,
    `ALERGIAS: ${idoso.alergias.join(', ')}`,
    `Condicoes: ${idoso.cronicas}`,
    `Cartao SUS: ${idoso.sus}`,
    `Emergencia: ${idoso.contatoEmergencia || 'Carlos Ribeiro (61) 90000-0001'}`,
    `Medico: ${idoso.medicoReferencia || 'Dra. Paula Lima'}`,
    `Uso Continuo: ${continuos || 'Nenhum informado'}`
  ].join('\n');
}

export function renderQrCodeSection(idoso) {
  return `
    <section class="card qr-card" aria-labelledby="titulo-qr">
      <h3 id="titulo-qr">QR Code da Ficha Clínica</h3>
      <p class="qr-desc">
        Médicos, socorristas ou novos cuidadores podem escanear ou salvar este QR Code com os dados essenciais de <strong>${esc(idoso.nome)}</strong>.
      </p>
      <div class="qr-canvas-wrap">
        <canvas id="ficha-qrcode-canvas" width="240" height="240" aria-label="QR Code da ficha clínica de ${esc(idoso.nome)}"></canvas>
      </div>
      <button type="button" class="pri" data-a="baixarQr">⬇️ Baixar QR Code (PNG)</button>
    </section>`;
}

export function drawQrOnCanvas(canvas, text) {
  if (!canvas) return;
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();

  const count = qr.getModuleCount();
  const quietZone = 4;
  const totalModules = count + quietZone * 2;
  const size = 264;
  const cellSize = Math.floor(size / totalModules);
  const actualSize = cellSize * totalModules;

  canvas.width = actualSize;
  canvas.height = actualSize;

  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, actualSize, actualSize);

  ctx.fillStyle = '#0F4C5C';
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (qr.isDark(row, col)) {
        ctx.fillRect(
          (col + quietZone) * cellSize,
          (row + quietZone) * cellSize,
          cellSize,
          cellSize
        );
      }
    }
  }
}

export function downloadQrCanvas(canvas, fileName = 'ficha-clinica-amparoapp.png') {
  if (!canvas) return false;
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

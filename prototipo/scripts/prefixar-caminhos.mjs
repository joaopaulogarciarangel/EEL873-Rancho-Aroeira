// Depois do `next build`: imagens referenciadas por caminho absoluto
// (/site/..., /marca/..., /design-system/...) recebem o prefixo do GitHub Pages.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BASE = '/EEL873-Rancho-Aroeira/prototipo';
const padrao = /(["'(`])\/(site|marca|design-system)\//g;

function percorrer(dir) {
  for (const nome of readdirSync(dir)) {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) percorrer(caminho);
    else if (/\.(html|js|css|txt)$/.test(nome)) {
      const texto = readFileSync(caminho, 'utf8');
      const novo = texto.replace(padrao, `$1${BASE}/$2/`);
      if (novo !== texto) writeFileSync(caminho, novo);
    }
  }
}
percorrer('out');

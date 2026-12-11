# Protótipo navegável — Rancho Aroeira

Esboço das telas do sistema (site público, cardápio da mesa, app do garçom, monitor da cozinha e painel do gestor). Entrada: https://joaopaulogarciarangel.github.io/EEL873-Rancho-Aroeira/prototipo/sistema/

- Sem servidor: banco de dados e rotas simulados no navegador (`lib/supabase.ts`, `lib/api-simulada.ts`), com dados fictícios (`lib/dados-exemplo.ts`).
- Telas internas já abrem logadas (depois de "Sair", qualquer e-mail e senha entram); PIN da área financeira: `1234`.

```bash
npm install
npm run build   # gera out/, copiado para docs/prototipo/
```

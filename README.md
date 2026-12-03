# Transporte Escolar Rural (Ida) — PWA offline

App instalável no celular/tablet Android (e iOS) para a monitora ou o motorista registrar, todo dia, a viagem de ida do transporte escolar. Funciona 100% sem internet: tudo fica no aparelho (IndexedDB) e é enviado depois como arquivo de backup.

## Como funciona no dia a dia

1. **Primeiro uso** (Ajustes): informa o nome, escolhe "celular pessoal" ou "tablet da escola" e a linha padrão.
2. **Cadastros**: linhas/rotas e alunos (turma, ponto de embarque, responsável, ativo/inativo).
3. **Registro** (tela inicial): data de hoje + linha → situação do trajeto → horário de saída → motivo (só se não passou normal) → chamada (só se passou) → Salvar. Avisa se já existe registro da linha no dia.
4. **Relatórios**: filtros por período, linha, turma, aluno e ocorrência. Abas: execução por linha, frequência dos alunos, alertas, histórico completo. Botões de planilha (CSV) e imprimir/PDF. "Corrigir" abre o registro para edição com histórico de alterações.
5. **Envio para a secretaria** (Ajustes → "Gerar backup e enviar"): gera um arquivo `.json` e abre o compartilhamento do Android (WhatsApp, e-mail…). O topo mostra quantos registros ainda não foram enviados.
6. **Na secretaria**: instala o mesmo app, vai em Ajustes → "Importar backup recebido" e importa os arquivos de cada aparelho. Os registros se juntam e os relatórios saem consolidados. Para mandar cadastros novos pras monitoras, basta exportar o backup da secretaria e elas importarem.

## Rodar localmente

```
npm install
npm run dev      # desenvolvimento
npm test         # testes dos cálculos dos relatórios
npm run build    # gera a pasta dist/ pronta pra publicar
```

## Publicar (precisa de HTTPS pra instalar como app)

Qualquer hospedagem estática serve. Mais fácil: [Netlify Drop](https://app.netlify.com/drop) — arrasta a pasta `dist/` e pronto. Também funciona no Vercel, Cloudflare Pages ou GitHub Pages (neste último, ajuste `base` no `vite.config.js` pro nome do repositório).

No celular: abre o link no Chrome → menu ⋮ → "Instalar app" / "Adicionar à tela inicial".

## Estrutura

- `src/db.js` — banco local (Dexie), rótulos, backup (exportar/importar).
- `src/calc.js` — cálculos dos relatórios (funções puras) · `src/calc.test.js` testes.
- `src/Registro.jsx` — fluxo diário · `src/Cadastros.jsx` · `src/Relatorios.jsx` · `src/Ajustes.jsx`.
- `vite.config.js` — manifesto e service worker do PWA (`vite-plugin-pwa`).

## Próximos passos possíveis

- Sincronização automática com um servidor (Supabase/Firebase) no lugar do backup por arquivo: o campo `enviadoEm` dos registros já está preparado pra isso.
- Limites dos alertas configuráveis (hoje: 3 faltas seguidas, 2 ocorrências do mesmo motivo).

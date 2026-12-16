# Mensagem pra mandar pro Rodrigo (WhatsApp)

Rodrigo, a primeira versão do app de controle do transporte tá pronta pra teste. Link:

https://amrl-writer.github.io/transporte-escolar/

*Pra instalar no celular ou tablet (Android):*
1. Abre o link no Chrome.
2. Toca nos três pontinhos (⋮) no canto de cima → *Instalar app* (ou *Adicionar à tela inicial*).
3. Pronto, vira um ícone de ônibus na tela inicial. Abre em tela cheia e funciona sem internet.

*Primeira vez que abrir:*
1. Em *Ajustes*, coloca o nome de quem vai usar aquele aparelho e salva.
2. Em *Cadastros*, cadastra as linhas e depois os alunos de cada linha.
3. A tela *Registro* é a da monitora, todo dia de manhã. A tela *Relatórios* é a sua.

*Como os dados chegam até você nesta versão de teste:*
A monitora vai em *Ajustes → Gerar backup e enviar* e manda o arquivo pelo WhatsApp. Você abre o app no seu aparelho, vai em *Ajustes → Importar backup recebido* e escolhe o arquivo. Os relatórios aparecem consolidados. Na versão final isso vai ser automático, sem a monitora precisar fazer nada.

Testa com uma linha por uns dias e me fala o que tá ruim ou faltando. Vale também mandar prints.

Observações sobre o teste:
- Os dados ficam só no aparelho. Se desinstalar o app ou limpar o Chrome, apaga tudo. Gera um backup antes.
- Cada aparelho tem seus próprios dados. O tablet da escola e o celular da monitora não se enxergam sem o backup.

---

# Resposta ao bug do "Não passou" (11/12/2026)

Rodrigo, corrigido! Já tá no ar no mesmo link.

Agora, quando marcar *Não passou*, o campo "Horário da saída" nem aparece. É só marcar *Não passou*, o motivo da ocorrência, e salvar.

*Pra pegar a atualização no celular/tablet:* o app atualiza sozinho na próxima vez que abrir com internet. Se abrir e ainda aparecer o horário da saída, fecha o app por completo (tira da lista de apps abertos) e abre de novo.

*Sobre o registro do dia 10/12 da linha Donizete - Zetti:* como você teve que marcar uma saída qualquer pra conseguir salvar, dá pra limpar isso:
1. Vai em *Relatórios* → aba *Histórico*
2. Acha o dia 10/12 e toca em *Corrigir*
3. Confere que tá marcado *Não passou* e toca em *Salvar correção*

A saída errada some sozinha e nos relatórios esse dia aparece como "Sem saída".

Qualquer outra coisa que aparecer, me manda do mesmo jeito que mandou essa. Ficou bem claro.

---

# Resposta aos áudios de 13/12 (novas funções) — 16/12/2026

Rodrigo, ouvi os áudios e já tá tudo no ar no mesmo link. O que entrou:

*1. Calendário de 200 dias letivos*
Na tela de Registro, logo abaixo da linha, aparece "X de 200 dias letivos registrados · Y% do calendário" com uma barrinha de progresso. Vai subindo conforme a monitora registra. Se o ano tiver outro número de dias, muda em *Ajustes → Dias letivos no ano*.

*2. Gráficos*
Em *Relatórios* agora a primeira aba é *Gráficos*. Mostra, por linha, quantos dos 200 dias o transporte passou, passou parcialmente, não passou ou fez rota alternativa, em barras com número e percentual.

*3. "Foi por conta própria"*
Na chamada, cada aluno agora tem 4 opções: Presente, Ausente, Justificada e *Conta própria* (pra quando o transporte passou, o aluno não tava no ponto, mas o pai levou na escola). Isso não conta como falta.

*4. Gráfico por aluno*
Na aba Gráficos, escolhe o aluno no filtro *Aluno* e aparece o gráfico dele: quantos dias usou o transporte, foi por conta própria, faltou sem ou com justificativa, e quantos dias o transporte não passou.

*5. Relatório detalhado dia a dia*
Já existe: aba *Histórico* em Relatórios, com o botão *Imprimir / PDF*. Os filtros de período, linha, turma e aluno valem pra impressão também.

Pra pegar a atualização: abre o app com internet; se não aparecer, fecha por completo e abre de novo.

Detalhe: os percentuais dos gráficos são sobre os 200 dias do ano, como você pediu. No começo do ano as barras ficam curtinhas e vão crescendo. Se preferir que seja sobre os dias já registrados, é só falar.

---

# Roteiro de testes das novas funções — 16/12/2026

Rodrigo, pra testar as novidades, segue um roteiro rapidinho. Leva uns 10 minutos. Pode fazer com dados de mentira, depois a gente apaga.

*Antes de começar:* abre o app com internet, fecha por completo (tira da lista de apps abertos) e abre de novo. Confere que em *Relatórios* a primeira aba é *Gráficos*. Se não for, ainda tá na versão antiga, me avisa.

*Teste 1 – Calendário de dias letivos*
1. Vai em *Registro* e escolhe uma linha
2. Logo abaixo deve aparecer "X de 200 dias letivos registrados · Y% do calendário" com uma barrinha
3. Salva um registro de um dia novo e volta na tela: o X tem que subir 1
4. Salva um segundo registro do *mesmo dia* (ele vai avisar que já existe, confirma): o X *não* pode subir, porque é o mesmo dia

*Teste 2 – Conta própria*
1. Faz um registro com *Passou*, horário normal
2. Na chamada, marca um aluno como *Conta própria* (botão azul) e outro como *Ausente*
3. Salva
4. Vai em *Relatórios → Frequência*: o da conta própria tem que aparecer na coluna *CP*, não na *F*
5. Abre a aba *Alertas*: o aluno de conta própria não pode aparecer como falta

*Teste 3 – Gráficos por linha*
1. *Relatórios → Gráficos*
2. Pra cada linha aparece a barrinha do calendário e 4 barras: Passou, Passou parcialmente, Não passou, Rota alternativa, cada uma com número e percentual
3. Confere se os números batem com o que você registrou. Uma situação que nunca aconteceu tem que mostrar "0 · 0%" com a barra vazia

*Teste 4 – Gráfico por aluno*
1. Na mesma aba, no filtro *Aluno*, escolhe um aluno
2. Tem que aparecer o gráfico dele: usou o transporte, foi por conta própria, faltou sem justificativa, faltou com justificativa, transporte não passou
3. Troca o filtro *Linha* pra outra linha: o aluno sai do filtro e volta a mensagem "Escolha um aluno"

*Teste 5 – Dias letivos no ano*
1. *Ajustes → Dias letivos no ano*: troca de 200 pra 190 e toca fora do campo
2. Volta em *Registro*: tem que mostrar "X de 190"
3. Volta e põe 200 de novo

*Teste 6 – Planilha e impressão*
1. Na aba *Gráficos*, toca em *Planilha (CSV)*: tem que sair um arquivo com uma tabela por linha e outra por aluno
2. Na aba *Histórico*, toca em *Imprimir / PDF*: confere se sai o dia a dia com a chamada de cada dia

*Teste 7 – Backup*
1. *Ajustes → Enviar / exportar backup* e manda o arquivo pra você mesmo
2. Se tiver outro aparelho, importa lá e confere se os gráficos ficam iguais, inclusive o número de dias letivos

*O que me mandar de volta:* pra cada teste, só "ok" ou o que deu diferente. Se der algo estranho, print da tela ajuda muito. E se tiver alguma coisa que você faria diferente no dia a dia da escola (nome de botão, ordem das coisas, o que a monitora vai estranhar), fala também, que é a hora de mudar.

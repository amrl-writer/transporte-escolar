// Cálculos dos relatórios: funções puras, sem banco, para dar pra testar
export const dentro = (r, f) =>
  (!f.dataIni || r.data >= f.dataIni) &&
  (!f.dataFim || r.data <= f.dataFim) &&
  (!f.linhaId || r.linhaId === f.linhaId) &&
  (!f.motivo || (r.motivos || []).includes(f.motivo))

export function execucaoPorLinha(registros, linhas) {
  return linhas.map((linha) => {
    const regs = registros.filter((r) => r.linhaId === linha.id).sort((a, b) => a.data.localeCompare(b.data))
    const total = regs.length
    const porSituacao = { passou: 0, parcial: 0, nao_passou: 0, alternativa: 0 }
    const saidas = { normal: 0, diferenciada: 0 }
    const motivos = {}
    for (const r of regs) {
      porSituacao[r.situacao]++
      if (r.saida) saidas[r.saida]++ // "não passou" não tem saída
      for (const m of r.motivos || []) {
        ;(motivos[m] ||= []).push({ data: r.data, obs: m === 'outro' ? r.motivoOutro : '' })
      }
    }
    const pct = (n) => (total ? Math.round((n / total) * 100) : 0)
    const dias = new Set(regs.map((r) => r.data)).size // dias letivos já registrados
    return { linha, total, dias, porSituacao, pct, saidas, motivos, registros: regs }
  })
}

export function frequenciaAlunos(registros, alunos, f = {}) {
  const regs = [...registros].sort((a, b) => a.data.localeCompare(b.data))
  return alunos
    .filter((a) => (!f.turma || a.turma === f.turma) && (!f.alunoId || a.id === f.alunoId))
    .map((aluno) => {
      const historico = []
      for (const r of regs) {
        const c = (r.chamada || []).find((x) => x.alunoId === aluno.id)
        if (c) historico.push({ data: r.data, status: c.status, justificativa: c.justificativa || '', situacao: r.situacao })
      }
      const cont = { presente: 0, ausente: 0, justificada: 0, proprio: 0, sem_transporte: 0, diasParcial: 0 }
      for (const h of historico) {
        cont[h.status] = (cont[h.status] || 0) + 1 // status desconhecido não vira NaN
        if (h.situacao === 'parcial') cont.diasParcial++
      }
      return { aluno, ...cont, historico, maxConsecutivas: maxConsecutivas(historico) }
    })
}

// Maior sequência de ausências sem justificativa. Dias sem transporte não contam nem quebram a sequência.
export function maxConsecutivas(historico) {
  let max = 0, run = 0
  for (const h of historico) {
    if (h.status === 'ausente') run++
    else if (h.status !== 'sem_transporte') run = 0
    max = Math.max(max, run)
  }
  return max
}

// shortcut: limites fixos (3 faltas seguidas, 2 ocorrências do mesmo motivo), virar configuração se a escola pedir
export function alertas(registros, alunos, linhas, f = {}) {
  const alunosAlerta = frequenciaAlunos(registros, alunos, f).filter((x) => x.maxConsecutivas >= 3)
  const linhasAlerta = []
  for (const e of execucaoPorLinha(registros, linhas)) {
    for (const [motivo, lista] of Object.entries(e.motivos)) {
      if (lista.length >= 2) linhasAlerta.push({ linha: e.linha, motivo, vezes: lista.length, datas: lista.map((x) => x.data) })
    }
  }
  return { alunos: alunosAlerta, linhas: linhasAlerta }
}

export const csv = (linhas) =>
  '\uFEFF' + linhas.map((l) => l.map((v) => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(';')).join('\r\n')

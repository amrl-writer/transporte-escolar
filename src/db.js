import Dexie from 'dexie'

export const db = new Dexie('transporteEscolar')
db.version(1).stores({
  linhas: 'id, nome',
  alunos: 'id, linhaId, turma, nome',
  registros: 'id, data, linhaId, [linhaId+data]',
  config: 'chave',
})

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2))
// data local no formato YYYY-MM-DD (o locale sueco usa ISO)
export const hoje = () => new Date().toLocaleDateString('sv')
export const fmtData = (iso) => (iso ? iso.split('-').reverse().join('/') : '')
export const fmtHora = (iso) => (iso ? new Date(iso).toLocaleString('pt-BR') : '')

export const SITUACOES = {
  passou: 'Passou',
  parcial: 'Passou parcialmente',
  nao_passou: 'Não passou',
  alternativa: 'Rota alternativa',
}
export const SAIDAS = { normal: 'Saída horário normal', diferenciada: 'Saída horário diferenciado' }
export const MOTIVOS = {
  carro: 'Carro quebrou / defeito / falta de gasolina',
  estrada: 'Problemas na estrada',
  clima: 'Problemas climáticos',
  adoeceu: 'Motorista adoeceu',
  faltou: 'Motorista faltou',
  substituto: 'Falta de motorista substituto',
  outro: 'Outro motivo',
}
export const STATUS_ALUNO = {
  presente: 'Presente',
  ausente: 'Ausente sem justificativa',
  justificada: 'Ausente com justificativa',
  proprio: 'Foi por conta própria',
  sem_transporte: 'Transporte não passou',
}
export const DIAS_LETIVOS_PADRAO = 200
// cores dos gráficos (validadas pra daltonismo); cinza = sem transporte
export const CORES = {
  passou: '#1b7f3b', parcial: '#d98c00', nao_passou: '#c62828', alternativa: '#2a6fbd',
  presente: '#1b7f3b', ausente: '#c62828', justificada: '#d98c00', proprio: '#2a6fbd', sem_transporte: '#8a949e',
}

export async function getConfig() {
  const rows = await db.config.toArray()
  return Object.fromEntries(rows.map((r) => [r.chave, r.valor]))
}
export const setConfig = (chave, valor) => db.config.put({ chave, valor })

export async function compartilharArquivo(nome, conteudo, tipo) {
  const file = new File([conteudo], nome, { type: tipo })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: nome })
      return true
    } catch (e) {
      if (e.name === 'AbortError') return false
    }
  }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: nome })
  a.click()
  return true
}

export async function exportarBackup(responsavel) {
  const [linhas, alunos, registros] = await Promise.all([db.linhas.toArray(), db.alunos.toArray(), db.registros.toArray()])
  const agora = new Date().toISOString()
  const { diasLetivos } = await getConfig()
  const backup = { versao: 1, exportadoEm: agora, responsavel, diasLetivos, linhas, alunos, registros }
  const nome = `backup-transporte-${hoje()}.json`
  const ok = await compartilharArquivo(nome, JSON.stringify(backup), 'application/json')
  if (ok) await db.registros.bulkPut(registros.map((r) => ({ ...r, enviadoEm: r.enviadoEm || agora })))
  return ok
}

// Mescla um backup: o mais recente (atualizadoEm) vence, nada é apagado
export async function importarBackup(texto) {
  const b = JSON.parse(texto)
  if (b.versao !== 1 || !Array.isArray(b.registros)) throw new Error('Arquivo de backup inválido')
  let novos = 0
  await db.transaction('rw', db.linhas, db.alunos, db.registros, db.config, async () => {
    if (b.diasLetivos) await db.config.put({ chave: 'diasLetivos', valor: b.diasLetivos }) // só essa config viaja; nome/modo são do aparelho
    for (const [tabela, itens] of [[db.linhas, b.linhas], [db.alunos, b.alunos], [db.registros, b.registros]]) {
      for (const item of itens || []) {
        const atual = await tabela.get(item.id)
        if (!atual || (item.atualizadoEm || '') > (atual.atualizadoEm || '')) {
          await tabela.put(item)
          novos++
        }
      }
    }
  })
  return novos
}

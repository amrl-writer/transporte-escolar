import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, setConfig, exportarBackup, importarBackup, fmtHora, DIAS_LETIVOS_PADRAO } from './db.js'

export default function Ajustes({ config }) {
  const linhas = useLiveQuery(() => db.linhas.orderBy('nome').toArray(), [], [])
  const totais = useLiveQuery(async () => ({
    registros: await db.registros.count(),
    pendentes: await db.registros.filter((r) => !r.enviadoEm).count(),
    ultimoEnvio: (await db.registros.toArray()).map((r) => r.enviadoEm).filter(Boolean).sort().pop(),
  }), [], { registros: 0, pendentes: 0 })
  const [nome, setNome] = useState(config.responsavel || '')
  const [msg, setMsg] = useState('')

  const salvarNome = async () => {
    if (!nome.trim()) return alert('Informe o nome.')
    await setConfig('responsavel', nome.trim())
    setMsg('Nome salvo.')
  }
  const exportar = async () => {
    const ok = await exportarBackup(config.responsavel)
    setMsg(ok ? 'Backup gerado. Envie o arquivo para a secretaria (ex.: WhatsApp).' : 'Envio cancelado.')
  }
  const importar = async (e) => {
    const f = e.target.files[0]
    if (!f) return
    try {
      const n = await importarBackup(await f.text())
      setMsg(`Backup importado: ${n} item(ns) novo(s) ou atualizado(s).`)
    } catch (err) {
      setMsg('Erro ao importar: ' + err.message)
    }
    e.target.value = ''
  }

  return (
    <>
      {!config.responsavel && <div className="aviso">👋 Bem-vindo! Informe seu nome para começar. Ele identifica quem fez cada registro.</div>}
      {msg && <div className="sucesso no-print">{msg}</div>}

      <div className="card">
        <h2>Quem usa este aparelho</h2>
        <label>Seu nome (monitora / motorista / secretaria)</label>
        <input value={nome} onChange={(e) => setNome(e.target.value)} />
        <button className="btn-primario" onClick={salvarNome}>Salvar nome</button>

        <label>Tipo de aparelho</label>
        <select value={config.modo || 'pessoal'} onChange={(e) => setConfig('modo', e.target.value)}>
          <option value="pessoal">Celular pessoal (linha fixa, mais rápido)</option>
          <option value="tablet">Tablet da escola (troca de linha e de quem preenche)</option>
        </select>

        <label>Linha padrão</label>
        <select value={config.linhaPadrao || ''} onChange={(e) => setConfig('linhaPadrao', e.target.value)}>
          <option value="">Nenhuma</option>
          {linhas.map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}
        </select>
      </div>

      <div className="card">
        <h2>Ano letivo</h2>
        <label>Dias letivos no ano</label>
        <input type="number" min="1" max="366" defaultValue={config.diasLetivos || DIAS_LETIVOS_PADRAO}
          onBlur={(e) => { const v = Math.min(366, Math.max(1, Number(e.target.value) || DIAS_LETIVOS_PADRAO)); e.target.value = v; setConfig('diasLetivos', v) }} />
        <p className="muted">Base para o percentual do calendário cumprido e para os gráficos. Padrão: {DIAS_LETIVOS_PADRAO}.</p>
      </div>

      <div className="card">
        <h2>Envio e backup</h2>
        <p>Registros no aparelho: <b>{totais.registros}</b> · aguardando envio: <b>{totais.pendentes}</b></p>
        <p className="muted">Último envio: {totais.ultimoEnvio ? fmtHora(totais.ultimoEnvio) : 'nunca'}</p>
        <button className="btn-primario" onClick={exportar}>📤 Gerar backup e enviar</button>
        <p className="muted">Gera um arquivo com linhas, alunos e todos os registros deste aparelho para compartilhar com a secretaria.</p>
        <label>Importar backup recebido</label>
        <input type="file" accept=".json,application/json" onChange={importar} />
        <p className="muted">Na secretaria: importe os arquivos recebidos de cada aparelho. Nas monitoras: importe o arquivo com os cadastros atualizados. Nada é apagado, só o mais recente vale.</p>
      </div>
    </>
  )
}

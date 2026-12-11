import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, hoje, fmtData, fmtHora, SITUACOES, SAIDAS, MOTIVOS, STATUS_ALUNO, compartilharArquivo } from './db.js'
import { dentro, execucaoPorLinha, frequenciaAlunos, alertas, csv } from './calc.js'

const inicioMes = () => hoje().slice(0, 8) + '01'
const ABAS = [['execucao', 'Execução por linha'], ['frequencia', 'Frequência'], ['alertas', 'Alertas'], ['log', 'Histórico']]
const ausentes = (r) => (r.chamada || []).filter((c) => c.status === 'ausente' || c.status === 'justificada')

export default function Relatorios({ onEditar }) {
  const [aba, setAba] = useState('execucao')
  const [f, setF] = useState({ dataIni: inicioMes(), dataFim: hoje(), linhaId: '', turma: '', alunoId: '', motivo: '' })
  const linhas = useLiveQuery(() => db.linhas.orderBy('nome').toArray(), [], [])
  const alunos = useLiveQuery(() => db.alunos.orderBy('nome').toArray(), [], [])
  const registros = useLiveQuery(() => db.registros.toArray(), [], [])

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const regs = registros.filter((r) => dentro(r, f))
  const linhasF = linhas.filter((l) => !f.linhaId || l.id === f.linhaId)
  const alunosF = alunos.filter((a) => !f.linhaId || a.linhaId === f.linhaId)
  const turmas = [...new Set(alunos.map((a) => a.turma).filter(Boolean))].sort()
  const nomeLinha = (id) => linhas.find((l) => l.id === id)?.nome || '—'
  const nomeAluno = (id) => alunos.find((a) => a.id === id)?.nome || '—'

  const exec = execucaoPorLinha(regs, linhasF)
  const freq = frequenciaAlunos(regs, alunosF, f)
  const alr = alertas(regs, alunosF, linhasF, f)
  const log = [...regs].sort((a, b) => b.data.localeCompare(a.data) || b.criadoEm.localeCompare(a.criadoEm))

  const baixarCsv = () => {
    const tabelas = {
      execucao: [['Linha', 'Registros', ...Object.values(SITUACOES), 'Saída normal', 'Saída diferenciada', 'Motivos'],
        ...exec.map((e) => [e.linha.nome, e.total, ...Object.keys(SITUACOES).map((k) => e.porSituacao[k]), e.saidas.normal, e.saidas.diferenciada,
          Object.entries(e.motivos).map(([m, l]) => `${MOTIVOS[m]}: ${l.length}`).join(' | ')])],
      frequencia: [['Aluno', 'Turma', 'Linha', 'Data', 'Situação', 'Justificativa', 'Transporte'],
        ...freq.flatMap((x) => x.historico.map((h) => [x.aluno.nome, x.aluno.turma, nomeLinha(x.aluno.linhaId), fmtData(h.data), STATUS_ALUNO[h.status], h.justificativa, SITUACOES[h.situacao]]))],
      alertas: [['Tipo', 'Quem', 'Detalhe'],
        ...alr.alunos.map((x) => ['Aluno', x.aluno.nome, `${x.maxConsecutivas} faltas seguidas sem justificativa`]),
        ...alr.linhas.map((x) => ['Linha', x.linha.nome, `${MOTIVOS[x.motivo]}: ${x.vezes} vezes (${x.datas.map(fmtData).join(', ')})`])],
      log: [['Data', 'Registrado em', 'Enviado em', 'Linha', 'Responsável', 'Situação', 'Saída', 'Detalhe saída', 'Motivos', 'Outro motivo', 'Ausentes'],
        ...log.map((r) => [fmtData(r.data), fmtHora(r.criadoEm), fmtHora(r.enviadoEm), nomeLinha(r.linhaId), r.responsavel, SITUACOES[r.situacao], SAIDAS[r.saida] || '', r.saidaDetalhe,
          (r.motivos || []).map((m) => MOTIVOS[m]).join(' | '), r.motivoOutro, ausentes(r).map((c) => `${nomeAluno(c.alunoId)} (${STATUS_ALUNO[c.status]}${c.justificativa ? ': ' + c.justificativa : ''})`).join(' | ')])],
    }
    compartilharArquivo(`relatorio-${aba}-${f.dataIni}-a-${f.dataFim}.csv`, csv(tabelas[aba]), 'text/csv')
  }

  return (
    <>
      <div className="card filtros">
        <div className="linha-campos">
          <div><label>De</label><input type="date" value={f.dataIni} onChange={set('dataIni')} /></div>
          <div><label>Até</label><input type="date" value={f.dataFim} onChange={set('dataFim')} /></div>
        </div>
        <div className="linha-campos">
          <div><label>Linha</label><select value={f.linhaId} onChange={set('linhaId')}><option value="">Todas</option>{linhas.map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}</select></div>
          <div><label>Turma</label><select value={f.turma} onChange={set('turma')}><option value="">Todas</option>{turmas.map((t) => <option key={t}>{t}</option>)}</select></div>
        </div>
        <div className="linha-campos">
          <div><label>Aluno</label><select value={f.alunoId} onChange={set('alunoId')}><option value="">Todos</option>{alunosF.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}</select></div>
          <div><label>Ocorrência</label><select value={f.motivo} onChange={set('motivo')}><option value="">Todas</option>{Object.entries(MOTIVOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        </div>
      </div>

      <div className="abas">{ABAS.map(([k, v]) => <button key={k} className={aba === k ? 'ativo' : ''} onClick={() => setAba(k)}>{v}</button>)}</div>
      <div className="acoes-rel">
        <button className="btn-sec" onClick={baixarCsv}>⬇️ Planilha (CSV)</button>
        <button className="btn-sec" onClick={() => window.print()}>🖨️ Imprimir / PDF</button>
        <span className="muted" style={{ alignSelf: 'center' }}>{regs.length} registro(s) no período {fmtData(f.dataIni)} a {fmtData(f.dataFim)}</span>
      </div>

      {aba === 'execucao' && (
        <div className="card">
          <h2>Execução por linha</h2>
          {exec.map((e) => (
            <div key={e.linha.id} style={{ marginBottom: 18 }}>
              <h3>{e.linha.nome} <span className="muted">· {e.total} dia(s) registrado(s)</span></h3>
              <div className="tabela-scroll"><table><tbody>
                {Object.entries(SITUACOES).map(([k, v]) => <tr key={k}><td><span className={'tag ' + k}>{v}</span></td><td className="num">{e.porSituacao[k]}</td><td className="num">{e.pct(e.porSituacao[k])}%</td></tr>)}
                <tr><td>Saída horário normal</td><td className="num">{e.saidas.normal}</td><td className="num">{e.pct(e.saidas.normal)}%</td></tr>
                <tr><td>Saída horário diferenciado</td><td className="num">{e.saidas.diferenciada}</td><td className="num">{e.pct(e.saidas.diferenciada)}%</td></tr>
              </tbody></table></div>
              {Object.keys(e.motivos).length > 0 && (
                <details><summary>Motivos de falha ({Object.values(e.motivos).reduce((s, l) => s + l.length, 0)})</summary>
                  <table><tbody>{Object.entries(e.motivos).map(([m, l]) => (
                    <tr key={m}><td>{MOTIVOS[m]}</td><td className="num">{l.length}</td><td>{l.map((x) => fmtData(x.data) + (x.obs ? ` (${x.obs})` : '')).join(', ')}</td></tr>
                  ))}</tbody></table>
                </details>
              )}
            </div>
          ))}
          {!exec.length && <p className="muted">Nenhuma linha.</p>}
        </div>
      )}

      {aba === 'frequencia' && (
        <div className="card">
          <h2>Frequência dos alunos</h2>
          <p className="muted">P = presente · F = falta sem justificativa · J = falta justificada · ST = transporte não passou (não é falta do aluno) · TP = dias em que o transporte passou parcialmente</p>
          <div className="tabela-scroll"><table>
            <thead><tr><th>Aluno</th><th>Turma</th><th className="num">P</th><th className="num">F</th><th className="num">J</th><th className="num">ST</th><th className="num">TP</th></tr></thead>
            <tbody>{freq.map((x) => (
              <tr key={x.aluno.id}><td>
                <details><summary>{x.aluno.nome}</summary>
                  <table><tbody>{x.historico.map((h) => (
                    <tr key={h.data}><td>{fmtData(h.data)}</td><td><span className={'tag ' + h.status}>{STATUS_ALUNO[h.status]}</span>{h.justificativa && <div className="muted">{h.justificativa}</div>}</td><td className="muted">{SITUACOES[h.situacao]}</td></tr>
                  ))}</tbody></table>
                </details>
              </td><td>{x.aluno.turma}</td><td className="num">{x.presente}</td><td className="num">{x.ausente}</td><td className="num">{x.justificada}</td><td className="num">{x.sem_transporte}</td><td className="num">{x.diasParcial}</td></tr>
            ))}</tbody>
          </table></div>
        </div>
      )}

      {aba === 'alertas' && (
        <div className="card">
          <h2>Alertas e pontos de atenção</h2>
          <h3>Alunos com 3 ou mais faltas seguidas sem justificativa</h3>
          {!alr.alunos.length && <p className="muted">Nenhum.</p>}
          {alr.alunos.map((x) => <div className="lista-item" key={x.aluno.id}><div><b>{x.aluno.nome}</b> <span className="muted">· {x.aluno.turma} · {nomeLinha(x.aluno.linhaId)}</span></div><span className="tag ausente">{x.maxConsecutivas} seguidas</span></div>)}
          <h3>Linhas com problema recorrente (2 ou mais vezes)</h3>
          {!alr.linhas.length && <p className="muted">Nenhuma.</p>}
          {alr.linhas.map((x, i) => <div className="lista-item" key={i}><div><b>{x.linha.nome}</b><div className="muted">{MOTIVOS[x.motivo]} · {x.datas.map(fmtData).join(', ')}</div></div><span className="tag parcial">{x.vezes}×</span></div>)}
        </div>
      )}

      {aba === 'log' && (
        <div className="card">
          <h2>Histórico completo</h2>
          {!log.length && <p className="muted">Nenhum registro no período.</p>}
          {log.map((r) => (
            <div className="lista-item" key={r.id} style={{ alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <b>{fmtData(r.data)}</b> · {nomeLinha(r.linhaId)} <span className={'tag ' + r.situacao}>{SITUACOES[r.situacao]}</span>
                <div className="muted">{SAIDAS[r.saida] || 'Sem saída'}{r.saidaDetalhe ? ` (${r.saidaDetalhe})` : ''} · por {r.responsavel}</div>
                {r.motivos?.length > 0 && <div className="muted">Motivos: {r.motivos.map((m) => MOTIVOS[m]).join(', ')}{r.motivoOutro ? ` (${r.motivoOutro})` : ''}</div>}
                <div className="muted">Registrado {fmtHora(r.criadoEm)}{r.enviadoEm ? ` · enviado ${fmtHora(r.enviadoEm)}` : ' · não enviado'}{r.historico?.length > 1 ? ` · ${r.historico.length - 1} correção(ões)` : ''}</div>
                <details><summary className="muted">Alunos ({(r.chamada || []).length}) · {ausentes(r).length} ausente(s)</summary>
                  {(r.chamada || []).map((c) => <div key={c.alunoId} className="muted">{nomeAluno(c.alunoId)}: {STATUS_ALUNO[c.status]}{c.justificativa ? ` — ${c.justificativa}` : ''}</div>)}
                </details>
              </div>
              <button className="btn-sec no-print" onClick={() => onEditar(r.id)}>Corrigir</button>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, uid, hoje, fmtData, SITUACOES, SAIDAS, MOTIVOS, DIAS_LETIVOS_PADRAO } from './db.js'

const CLASSE = { passou: '', parcial: 'meio', nao_passou: 'ruim', alternativa: 'meio' }

export default function Registro({ config, editId, limparEdit }) {
  const linhas = useLiveQuery(() => db.linhas.orderBy('nome').toArray(), [], [])
  const [data, setData] = useState(hoje())
  const [linhaId, setLinhaId] = useState(config.linhaPadrao || '')
  const [responsavel, setResponsavel] = useState(config.responsavel || '')
  const [situacao, setSituacao] = useState('')
  const [saida, setSaida] = useState('')
  const [saidaDetalhe, setSaidaDetalhe] = useState('')
  const [motivos, setMotivos] = useState([])
  const [motivoOutro, setMotivoOutro] = useState('')
  const [chamada, setChamada] = useState({})
  const [existente, setExistente] = useState(null) // registro já salvo para linha+data
  const [editando, setEditando] = useState(null) // registro carregado para edição
  const [salvo, setSalvo] = useState('')

  const alunos = useLiveQuery(
    () => (linhaId ? db.alunos.where('linhaId').equals(linhaId).filter((a) => a.ativo !== false).sortBy('nome') : []),
    [linhaId], [],
  )
  const diasLetivos = config.diasLetivos || DIAS_LETIVOS_PADRAO
  const diasRegistrados = useLiveQuery(
    // só o ano da data escolhida: senão o calendário soma anos anteriores
    () => (linhaId ? db.registros.where('linhaId').equals(linhaId).filter((r) => r.data.slice(0, 4) === data.slice(0, 4)).toArray().then((rs) => new Set(rs.map((r) => r.data)).size) : 0),
    [linhaId, data, salvo], 0,
  )

  const carregar = (r) => {
    setEditando(r); setData(r.data); setLinhaId(r.linhaId); setResponsavel(r.responsavel)
    setSituacao(r.situacao); setSaida(r.saida); setSaidaDetalhe(r.saidaDetalhe || '')
    setMotivos(r.motivos || []); setMotivoOutro(r.motivoOutro || '')
    setChamada(Object.fromEntries((r.chamada || []).map((c) => [c.alunoId, c])))
    setSalvo('')
  }
  const limpar = () => {
    setEditando(null); setData(hoje()); setLinhaId(config.linhaPadrao || ''); setResponsavel(config.responsavel || '')
    setSituacao(''); setSaida(''); setSaidaDetalhe(''); setMotivos([]); setMotivoOutro(''); setChamada({})
  }

  useEffect(() => {
    if (!editId) return
    db.registros.get(editId).then((r) => { if (r) carregar(r); limparEdit() })
  }, [editId])

  useEffect(() => {
    if (!linhaId || !data) return setExistente(null)
    db.registros.where('[linhaId+data]').equals([linhaId, data]).first().then((r) => setExistente(r && r.id !== editando?.id ? r : null))
  }, [linhaId, data, editando, salvo])

  const alternarMotivo = (m) => setMotivos((l) => (l.includes(m) ? l.filter((x) => x !== m) : [...l, m]))
  const marcar = (alunoId, status) => setChamada((c) => ({ ...c, [alunoId]: { ...c[alunoId], alunoId, status } }))
  const justificar = (alunoId, justificativa) => setChamada((c) => ({ ...c, [alunoId]: { ...c[alunoId], alunoId, justificativa } }))

  const naoPassou = situacao === 'nao_passou'
  const mostraMotivo = situacao && situacao !== 'passou'
  const mostraChamada = situacao && !naoPassou

  const salvar = async () => {
    if (!linhaId) return alert('Escolha a linha / rota.')
    if (!responsavel.trim()) return alert('Informe quem está preenchendo.')
    if (!situacao) return alert('Marque a situação do trajeto.')
    if (!saida && !naoPassou) return alert('Marque o horário de saída.')
    if (existente && !confirm(`Já existe um registro desta linha em ${fmtData(data)}. Salvar mesmo assim cria um segundo registro. Continuar?`)) return
    const agora = new Date().toISOString()
    const chamadaFinal = alunos.map((a) =>
      situacao === 'nao_passou'
        ? { alunoId: a.id, status: 'sem_transporte', justificativa: '' }
        : { alunoId: a.id, status: chamada[a.id]?.status || 'presente', justificativa: chamada[a.id]?.status === 'justificada' ? chamada[a.id]?.justificativa || '' : '' },
    )
    await db.registros.put({
      id: editando?.id || uid(),
      data, linhaId, responsavel: responsavel.trim(), situacao,
      saida: naoPassou ? '' : saida, // sem saída quando o transporte não passou
      saidaDetalhe: !naoPassou && saida === 'diferenciada' ? saidaDetalhe.trim() : '',
      motivos: mostraMotivo ? motivos : [],
      motivoOutro: mostraMotivo && motivos.includes('outro') ? motivoOutro.trim() : '',
      chamada: chamadaFinal,
      criadoEm: editando?.criadoEm || agora,
      atualizadoEm: agora,
      enviadoEm: null,
      historico: [...(editando?.historico || []), { em: agora, por: responsavel.trim() }],
    })
    const nome = linhas.find((l) => l.id === linhaId)?.nome
    limpar()
    setSalvo(`Registro de ${nome} em ${fmtData(data)} salvo com sucesso!`)
    window.scrollTo(0, 0)
  }

  if (!linhas.length) return <div className="aviso">Nenhuma linha cadastrada ainda. Vá em <b>Cadastros</b> e cadastre as linhas e os alunos.</div>

  return (
    <>
      {salvo && <div className="sucesso">✅ {salvo}</div>}
      {editando && (
        <div className="aviso">✏️ Editando registro de <b>{fmtData(editando.data)}</b>. <button className="btn-link" onClick={limpar}>Cancelar edição</button></div>
      )}
      {existente && (
        <div className="aviso">⚠️ Já existe um registro desta linha em <b>{fmtData(data)}</b>, feito por {existente.responsavel}.{' '}
          <button className="btn-link" onClick={() => carregar(existente)}>Abrir para corrigir</button>
        </div>
      )}

      <div className="card">
        <div className="linha-campos">
          <div><label>Data</label><input type="date" value={data} onChange={(e) => setData(e.target.value)} /></div>
          <div><label>Linha / Rota</label>
            <select value={linhaId} onChange={(e) => { setLinhaId(e.target.value); setChamada({}) }}>
              <option value="">Escolha...</option>
              {linhas.map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}
            </select>
          </div>
        </div>
        {(config.modo === 'tablet' || !config.responsavel) && (
          <><label>Quem está preenchendo</label><input value={responsavel} onChange={(e) => setResponsavel(e.target.value)} placeholder="Nome da monitora / motorista" /></>
        )}
        {linhaId && (
          <div className="progresso" title="Dias letivos já registrados nesta linha">
            <div className="muted">📅 {diasRegistrados} de {diasLetivos} dias letivos registrados · <b>{Math.round((diasRegistrados / diasLetivos) * 100)}%</b> do calendário</div>
            <div className="progresso-trilho"><div className="progresso-barra" style={{ width: Math.min(100, (diasRegistrados / diasLetivos) * 100) + '%' }} /></div>
          </div>
        )}
      </div>

      <div className="card">
        <h2>1. Status do transporte</h2>
        <label>Situação do trajeto</label>
        <div className="opcoes">
          {Object.entries(SITUACOES).map(([k, v]) => (
            <button key={k} className={situacao === k ? 'sel ' + CLASSE[k] : ''} onClick={() => setSituacao(k)}>{v}</button>
          ))}
        </div>
        {!naoPassou && (
          <>
            <label>Horário da saída</label>
            <div className="opcoes">
              {Object.entries(SAIDAS).map(([k, v]) => (
                <button key={k} className={saida === k ? 'sel ' + (k === 'diferenciada' ? 'meio' : '') : ''} onClick={() => setSaida(k)}>{v}</button>
              ))}
            </div>
            {saida === 'diferenciada' && (
              <input value={saidaDetalhe} onChange={(e) => setSaidaDetalhe(e.target.value)} placeholder="Horário real ou minutos de atraso/adiantamento" style={{ marginTop: 8 }} />
            )}
          </>
        )}
      </div>

      {mostraMotivo && (
        <div className="card">
          <h2>2. Motivo da ocorrência</h2>
          <p className="muted">Pode marcar mais de um.</p>
          <div className="opcoes uma">
            {Object.entries(MOTIVOS).map(([k, v]) => (
              <button key={k} className={motivos.includes(k) ? 'sel meio' : ''} onClick={() => alternarMotivo(k)}>{motivos.includes(k) ? '☑ ' : '☐ '}{v}</button>
            ))}
          </div>
          {motivos.includes('outro') && <input value={motivoOutro} onChange={(e) => setMotivoOutro(e.target.value)} placeholder="Descreva o motivo (opcional)" style={{ marginTop: 8 }} />}
        </div>
      )}

      {mostraChamada && (
        <div className="card">
          <h2>{mostraMotivo ? '3' : '2'}. Chamada dos alunos</h2>
          {!alunos.length && <p className="muted">Nenhum aluno ativo nesta linha.</p>}
          {alunos.length > 0 && (
            <p className="muted">Todos começam como <b>presentes</b>. Altere só quem faltou ou foi por conta própria.{' '}
              <button className="btn-link" onClick={() => setChamada({})}>Marcar todos presentes</button>
            </p>
          )}
          {alunos.map((a) => {
            const st = chamada[a.id]?.status || 'presente'
            return (
              <div className="aluno" key={a.id}>
                <div className="nome">{a.nome} <span className="muted">· {a.turma}</span></div>
                {a.ponto && <div className="ponto">📍 {a.ponto}</div>}
                <div className="opcoes">
                  <button className={st === 'presente' ? 'sel' : ''} onClick={() => marcar(a.id, 'presente')}>Presente</button>
                  <button className={st === 'ausente' ? 'sel ruim' : ''} onClick={() => marcar(a.id, 'ausente')}>Ausente</button>
                  <button className={st === 'justificada' ? 'sel meio' : ''} onClick={() => marcar(a.id, 'justificada')}>Justificada</button>
                  <button className={st === 'proprio' ? 'sel azul' : ''} onClick={() => marcar(a.id, 'proprio')} title="Não estava no ponto, mas foi à escola por conta própria">Conta própria</button>
                </div>
                {st === 'justificada' && (
                  <input value={chamada[a.id]?.justificativa || ''} onChange={(e) => justificar(a.id, e.target.value)} placeholder="Motivo da justificativa (opcional)" style={{ marginTop: 8 }} />
                )}
              </div>
            )
          })}
        </div>
      )}

      {situacao === 'nao_passou' && <div className="aviso">Como o transporte <b>não passou</b>, a chamada não é feita e os alunos desta linha ficam registrados como "sem transporte" (não conta como falta do aluno).</div>}

      {situacao && (saida || naoPassou) && <button className="btn-primario" onClick={salvar}>{editando ? '💾 Salvar correção' : '💾 Salvar registro'}</button>}
    </>
  )
}

import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, uid } from './db.js'

const LINHA_VAZIA = { nome: '', percurso: '', responsavel: '', horarioSaida: '' }
const ALUNO_VAZIO = { nome: '', turma: '', ponto: '', responsavelNome: '', responsavelTel: '', linhaId: '', ativo: true }

export default function Cadastros() {
  const [aba, setAba] = useState('linhas')
  const linhas = useLiveQuery(() => db.linhas.orderBy('nome').toArray(), [], [])
  const alunos = useLiveQuery(() => db.alunos.orderBy('nome').toArray(), [], [])
  const [filtroLinha, setFiltroLinha] = useState('')
  const [form, setForm] = useState(null)

  const campo = (k) => ({ value: form[k] ?? '', onChange: (e) => setForm({ ...form, [k]: e.target.value }) })
  const nomeLinha = (id) => linhas.find((l) => l.id === id)?.nome || '—'

  const salvar = async () => {
    if (!form.nome.trim()) return alert('Informe o nome.')
    if (aba === 'alunos' && !form.linhaId) return alert('Escolha a linha do aluno.')
    const item = { ...form, nome: form.nome.trim(), id: form.id || uid(), atualizadoEm: new Date().toISOString() }
    await (aba === 'linhas' ? db.linhas : db.alunos).put(item)
    setForm(null)
  }
  const excluirLinha = async (l) => {
    const n = await db.alunos.where('linhaId').equals(l.id).count()
    if (n) return alert(`Esta linha tem ${n} aluno(s). Mova ou exclua os alunos antes.`)
    if (confirm(`Excluir a linha "${l.nome}"?`)) await db.linhas.delete(l.id)
  }
  const alternarAtivo = (a) => db.alunos.update(a.id, { ativo: a.ativo === false, atualizadoEm: new Date().toISOString() })

  const listaAlunos = alunos.filter((a) => !filtroLinha || a.linhaId === filtroLinha)

  return (
    <>
      <div className="abas">
        <button className={aba === 'linhas' ? 'ativo' : ''} onClick={() => { setAba('linhas'); setForm(null) }}>Linhas / Rotas ({linhas.length})</button>
        <button className={aba === 'alunos' ? 'ativo' : ''} onClick={() => { setAba('alunos'); setForm(null) }}>Alunos ({alunos.length})</button>
      </div>

      {form && aba === 'linhas' && (
        <div className="card">
          <h2>{form.id ? 'Editar linha' : 'Nova linha'}</h2>
          <label>Nome / identificação</label><input {...campo('nome')} placeholder="Ex.: Linha 1 - Sítio Boa Vista" />
          <label>Descrição do percurso</label><textarea rows={2} {...campo('percurso')} placeholder="Pontos principais do trajeto rural" />
          <label>Monitora / motorista vinculado</label><input {...campo('responsavel')} />
          <label>Horário previsto de saída</label><input type="time" {...campo('horarioSaida')} />
          <button className="btn-primario" onClick={salvar}>Salvar linha</button>
          <button className="btn-link" onClick={() => setForm(null)}>Cancelar</button>
        </div>
      )}
      {form && aba === 'alunos' && (
        <div className="card">
          <h2>{form.id ? 'Editar aluno' : 'Novo aluno'}</h2>
          <label>Nome completo</label><input {...campo('nome')} />
          <div className="linha-campos">
            <div><label>Turma / ano</label><input {...campo('turma')} placeholder="Ex.: 5º ano" /></div>
            <div><label>Linha / rota</label>
              <select {...campo('linhaId')}><option value="">Escolha...</option>{linhas.map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}</select>
            </div>
          </div>
          <label>Ponto de embarque / referência</label><input {...campo('ponto')} />
          <div className="linha-campos">
            <div><label>Nome do responsável</label><input {...campo('responsavelNome')} /></div>
            <div><label>Telefone</label><input type="tel" {...campo('responsavelTel')} /></div>
          </div>
          <button className="btn-primario" onClick={salvar}>Salvar aluno</button>
          <button className="btn-link" onClick={() => setForm(null)}>Cancelar</button>
        </div>
      )}

      {!form && (
        <div className="card">
          <button className="btn-primario" style={{ marginTop: 0 }} onClick={() => setForm(aba === 'linhas' ? LINHA_VAZIA : { ...ALUNO_VAZIO, linhaId: filtroLinha })}>
            ➕ {aba === 'linhas' ? 'Nova linha' : 'Novo aluno'}
          </button>
          {aba === 'alunos' && linhas.length > 0 && (
            <select value={filtroLinha} onChange={(e) => setFiltroLinha(e.target.value)} style={{ marginTop: 10 }}>
              <option value="">Todas as linhas</option>{linhas.map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}
            </select>
          )}
          <div style={{ marginTop: 12 }}>
            {aba === 'linhas' && linhas.map((l) => (
              <div className="lista-item" key={l.id}>
                <div><b>{l.nome}</b><div className="muted">{[l.responsavel, l.horarioSaida, l.percurso].filter(Boolean).join(' · ')}</div></div>
                <div className="acoes">
                  <button className="btn-sec" onClick={() => setForm(l)}>Editar</button>
                  <button className="btn-sec btn-perigo" onClick={() => excluirLinha(l)}>Excluir</button>
                </div>
              </div>
            ))}
            {aba === 'alunos' && listaAlunos.map((a) => (
              <div className={'lista-item' + (a.ativo === false ? ' inativo' : '')} key={a.id}>
                <div><b>{a.nome}</b> <span className="muted">· {a.turma}</span>
                  <div className="muted">{nomeLinha(a.linhaId)}{a.ponto ? ' · 📍 ' + a.ponto : ''}{a.responsavelNome ? ' · ' + a.responsavelNome : ''}{a.responsavelTel ? ' ' + a.responsavelTel : ''}</div>
                </div>
                <div className="acoes">
                  <button className="btn-sec" onClick={() => setForm(a)}>Editar</button>
                  <button className="btn-sec" onClick={() => alternarAtivo(a)}>{a.ativo === false ? 'Ativar' : 'Inativar'}</button>
                </div>
              </div>
            ))}
            {aba === 'alunos' && !listaAlunos.length && <p className="muted">Nenhum aluno cadastrado.</p>}
            {aba === 'linhas' && !linhas.length && <p className="muted">Nenhuma linha cadastrada.</p>}
          </div>
        </div>
      )}
    </>
  )
}

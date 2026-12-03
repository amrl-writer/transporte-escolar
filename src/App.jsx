import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, getConfig } from './db.js'
import Registro from './Registro.jsx'
import Cadastros from './Cadastros.jsx'
import Relatorios from './Relatorios.jsx'
import Ajustes from './Ajustes.jsx'

const TELAS = [
  ['registro', '📝', 'Registro'],
  ['relatorios', '📊', 'Relatórios'],
  ['cadastros', '👥', 'Cadastros'],
  ['ajustes', '⚙️', 'Ajustes'],
]

export default function App() {
  const [tela, setTela] = useState('registro')
  const [editId, setEditId] = useState(null)
  const [online, setOnline] = useState(navigator.onLine)
  const config = useLiveQuery(getConfig, [], null)
  const pendentes = useLiveQuery(() => db.registros.filter((r) => !r.enviadoEm).count(), [], 0)

  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])

  // primeiro uso: pede o nome de quem preenche antes de tudo
  useEffect(() => { if (config && !config.responsavel) setTela('ajustes') }, [config])

  if (config === null) return null

  const editar = (id) => { setEditId(id); setTela('registro') }

  return (
    <>
      <header className="topo">
        <strong>🚌 Transporte Escolar</strong>
        <span className={'status' + (pendentes ? ' pendente' : '')}>
          {online ? '● Online' : '○ Offline'} · {pendentes ? `${pendentes} a enviar` : 'tudo enviado'}
        </span>
      </header>
      <main>
        {tela === 'registro' && <Registro config={config} editId={editId} limparEdit={() => setEditId(null)} />}
        {tela === 'relatorios' && <Relatorios onEditar={editar} />}
        {tela === 'cadastros' && <Cadastros />}
        {tela === 'ajustes' && <Ajustes config={config} />}
      </main>
      <nav className="nav">
        {TELAS.map(([id, icone, nome]) => (
          <button key={id} className={tela === id ? 'ativo' : ''} onClick={() => { setEditId(null); setTela(id) }}>
            <span>{icone}</span>{nome}
          </button>
        ))}
      </nav>
    </>
  )
}

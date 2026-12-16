import test from 'node:test'
import assert from 'node:assert/strict'
import { execucaoPorLinha, frequenciaAlunos, alertas, maxConsecutivas, dentro, csv } from './calc.js'

const linhas = [{ id: 'L1', nome: 'Linha 1' }]
const alunos = [
  { id: 'A1', nome: 'Ana', turma: '5º', linhaId: 'L1' },
  { id: 'A2', nome: 'Bia', turma: '6º', linhaId: 'L1' },
]
const reg = (data, situacao, chamada, extra = {}) => ({
  id: data, data, linhaId: 'L1', situacao, saida: 'normal', motivos: [], chamada, ...extra,
})
const registros = [
  reg('2026-03-02', 'passou', [{ alunoId: 'A1', status: 'ausente' }, { alunoId: 'A2', status: 'presente' }]),
  reg('2026-03-03', 'nao_passou', [{ alunoId: 'A1', status: 'sem_transporte' }, { alunoId: 'A2', status: 'sem_transporte' }], { motivos: ['carro'], saida: '' }),
  reg('2026-03-04', 'parcial', [{ alunoId: 'A1', status: 'ausente' }, { alunoId: 'A2', status: 'justificada', justificativa: 'médico' }], { motivos: ['carro', 'estrada'], saida: 'diferenciada' }),
  reg('2026-03-05', 'passou', [{ alunoId: 'A1', status: 'ausente' }, { alunoId: 'A2', status: 'proprio' }]),
]

test('execução por linha conta situações, saídas e motivos', () => {
  const [e] = execucaoPorLinha(registros, linhas)
  assert.equal(e.total, 4)
  assert.equal(e.dias, 4)
  assert.deepEqual(e.porSituacao, { passou: 2, parcial: 1, nao_passou: 1, alternativa: 0 })
  assert.equal(e.pct(2), 50)
  assert.deepEqual(e.saidas, { normal: 2, diferenciada: 1 }) // dia "não passou" não tem saída
  assert.equal(e.motivos.carro.length, 2)
  assert.equal(e.motivos.estrada.length, 1)
})

test('dias letivos contam datas distintas, não registros', () => {
  const duplicado = { ...reg('2026-03-05', 'passou', [{ alunoId: 'A1', status: 'desconhecido' }]), id: 'dup' }
  const [e] = execucaoPorLinha([...registros, duplicado], linhas)
  assert.equal(e.total, 5)
  assert.equal(e.dias, 4)
  const [ana] = frequenciaAlunos([...registros, duplicado], alunos)
  assert.equal(ana.desconhecido, 1) // status fora da lista não vira NaN
  assert.equal(ana.ausente, 3)
})

test('frequência separa falta do aluno de falha do transporte', () => {
  const [ana, bia] = frequenciaAlunos(registros, alunos)
  assert.equal(ana.ausente, 3)
  assert.equal(ana.sem_transporte, 1)
  assert.equal(bia.justificada, 1)
  assert.equal(bia.proprio, 1)
  assert.equal(bia.presente, 1)
  assert.equal(bia.historico[2].justificativa, 'médico')
  assert.equal(frequenciaAlunos(registros, alunos, { turma: '6º' }).length, 1)
})

test('faltas consecutivas ignoram dias sem transporte', () => {
  assert.equal(maxConsecutivas([{ status: 'ausente' }, { status: 'sem_transporte' }, { status: 'ausente' }, { status: 'presente' }, { status: 'ausente' }]), 2)
})

test('alertas: aluno com 3 faltas seguidas e linha com motivo repetido', () => {
  const a = alertas(registros, alunos, linhas)
  assert.deepEqual(a.alunos.map((x) => x.aluno.id), ['A1'])
  assert.deepEqual(a.linhas.map((x) => [x.motivo, x.vezes]), [['carro', 2]])
})

test('filtro por período, linha e motivo', () => {
  assert.equal(registros.filter((r) => dentro(r, { dataIni: '2026-03-03', dataFim: '2026-03-04' })).length, 2)
  assert.equal(registros.filter((r) => dentro(r, { motivo: 'estrada' })).length, 1)
  assert.equal(registros.filter((r) => dentro(r, { linhaId: 'L2' })).length, 0)
})

test('csv escapa aspas e usa ponto e vírgula', () => {
  assert.equal(csv([['a', 'b"c'], [1, null]]), '\uFEFF"a";"b""c"\r\n"1";""')
})

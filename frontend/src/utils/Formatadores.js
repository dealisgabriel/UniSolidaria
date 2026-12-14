export const AREAS = {
  MATEMATICA_BASICA: {
    nome: 'Matemática Básica',
    descricao:
      'Apoio para as disciplinas da faculdade que usam matemática, como Cálculo, Álgebra Linear e Matemática Discreta.',
  },
  PROGRAMACAO_BASICA: {
    nome: 'Programação Básica',
    descricao:
      'Apoio para as disciplinas de computação, como Algoritmos, Introdução à Programação e Estruturas de Dados.',
  },
}

export function formatarHora(hora) {
  if (!hora) return ''
  return hora.slice(0, 5)
}

export function formatarData(data) {
  if (!data) return '-'
  const [ano, mes, dia] = data.slice(0, 10).split('-')
  return `${dia}/${mes}/${ano}`
}

export const DIAS_SEMANA = [
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
]

export const ESTADOS_CONSERVACAO = ['Novo', 'Muito bom', 'Bom', 'Regular']

export function dataParaInput(diasAPartirDeHoje = 0) {
  const data = new Date()
  data.setDate(data.getDate() + diasAPartirDeHoje)
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}
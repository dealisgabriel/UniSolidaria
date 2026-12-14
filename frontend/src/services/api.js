const API_URL = 'http://localhost:8080'

async function requisicao(caminho, metodo = 'GET', dados = null) {
  const opcoes = {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
  }

  if (dados !== null) {
    opcoes.body = JSON.stringify(dados)
  }

  let resposta
  try {
    resposta = await fetch(API_URL + caminho, opcoes)
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Verifique se o backend está ligado.')
  }

  if (!resposta.ok) {
    const texto = await resposta.text()
    const erro = new Error(texto || `Erro ${resposta.status}`)
    erro.status = resposta.status
    throw erro
  }

  if (resposta.status === 204) {
    return null
  }

  return resposta.json()
}

export const api = {
  get: (caminho) => requisicao(caminho),
  post: (caminho, dados) => requisicao(caminho, 'POST', dados),
  put: (caminho, dados) => requisicao(caminho, 'PUT', dados),
  delete: (caminho) => requisicao(caminho, 'DELETE'),
}
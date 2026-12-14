import './StatusBadge.css'

const STATUS = {
  // Status dos empréstimos
  PENDENTE: { texto: 'Pendente', cor: 'amarelo' },
  ATIVO: { texto: 'Ativo', cor: 'verde' },
  DEVOLVIDO: { texto: 'Devolvido', cor: 'cinza' },
  RECUSADO: { texto: 'Recusado', cor: 'vermelho' },

  // Status dos laptops
  EM_ANALISE: { texto: 'Em análise', cor: 'amarelo' },
  DISPONIVEL: { texto: 'Disponível', cor: 'verde' },
  EMPRESTADO: { texto: 'Emprestado', cor: 'azul' },
  MANUTENCAO: { texto: 'Manutenção', cor: 'cinza' },

  // Níveis de prioridade dos pedidos
  ALTA: { texto: 'Alta', cor: 'verde' },
  MEDIA: { texto: 'Média', cor: 'amarelo' },
  BAIXA: { texto: 'Baixa', cor: 'cinza' },
}

function StatusBadge({ status }) {
  const info = STATUS[status] ?? { texto: status, cor: 'cinza' }

  return <span className={`status-badge status-${info.cor}`}>{info.texto}</span>
}

export default StatusBadge
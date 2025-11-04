export default async function handler(req, res) {
  // Extrair o parâmetro id da URL
  const { id } = req.query;

  // Verificar se o ID foi fornecido
  if (!id) {
    return res.status(404).json({ 
      error: "Deploy não encontrado" 
    });
  }

  // Verificar se o método HTTP é permitido
  if (req.method !== 'GET') {
    return res.status(405).json({ 
      error: "Método não permitido",
      allowedMethods: ['GET']
    });
  }

  try {
    // Simular dados de deploy (substitua pela lógica real conforme necessário)
    const deployData = {
      id: id,
      status: "success",
      message: "Deploy route working",
      timestamp: new Date().toISOString(),
      url: `https://example.com/deploy/${id}`,
      environment: "production"
    };

    // Verificar se é um ID válido (exemplo: deve ser numérico)
    if (!/^\d+$/.test(id)) {
      return res.status(404).json({ 
        error: "Deploy não encontrado",
        details: "ID deve ser numérico"
      });
    }

    // Retornar dados do deploy
    return res.status(200).json(deployData);

  } catch (error) {
    console.error('Erro na rota /api/deploy/[id]:', error);
    
    return res.status(500).json({ 
      error: "Erro interno do servidor",
      message: "Não foi possível processar a solicitação"
    });
  }
}
import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import Button from '../UI/Button';
import { Obra } from '../../types/types';

interface NovaObraFormProps {
  onClose: () => void;
}

const tipoObraOptions = [
  'Residencial',
  'Comercial',
  'Industrial',
  'Reforma',
  'Infraestrutura'
];

const subtipoObraMap: { [key: string]: string[] } = {
  'Residencial': [
    'Casa Popular',
    'Casa de Médio Padrão',
    'Casa de Alto Padrão',
    'Minha Casa Minha Vida',
    'Casas Geminadas',
    'Apartamento',
    'Sobrado'
  ],
  'Comercial': [
    'Loja',
    'Escritório',
    'Galpão',
    'Shopping',
    'Hotel',
    'Restaurante'
  ],
  'Industrial': [
    'Fábrica',
    'Armazém',
    'Usina',
    'Laboratório'
  ],
  'Reforma': [
    'Residencial',
    'Comercial',
    'Industrial'
  ],
  'Infraestrutura': [
    'Estrada',
    'Ponte',
    'Saneamento',
    'Energia'
  ]
};

const NovaObraForm: React.FC<NovaObraFormProps> = ({ onClose }) => {
  const { addObra } = useAppContext();
  const [formData, setFormData] = useState({
    nome: '',
    tipoObra: '',
    subtipoObra: '',
    endereco: '',
    tamanhoTerreno: '',
    areaConstruida: '',
    orcamento: '',
    dataInicio: new Date().toISOString().split('T')[0],
    previsaoConclusao: '',
    responsavel: '',
    descricao: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação dos campos obrigatórios
    const camposObrigatorios = ['nome', 'tipoObra', 'subtipoObra', 'endereco', 'orcamento', 'dataInicio', 'previsaoConclusao', 'responsavel'];
    const camposVazios = camposObrigatorios.filter(campo => !formData[campo as keyof typeof formData]);
    
    if (camposVazios.length > 0) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const novaObra: Obra = {
      nome: formData.nome,
      tipoObra: formData.tipoObra,
      subtipoObra: formData.subtipoObra,
      endereco: formData.endereco,
      tamanhoTerreno: formData.tamanhoTerreno ? Number(formData.tamanhoTerreno) : undefined,
      areaConstruida: formData.areaConstruida ? Number(formData.areaConstruida) : undefined,
      orcamento: Number(formData.orcamento),
      dataInicio: new Date(formData.dataInicio),
      previsaoConclusao: new Date(formData.previsaoConclusao),
      dataFim: null,
      status: 'ativa',
      responsavel: formData.responsavel,
      descricao: formData.descricao || undefined,
      gastos: [],
      arquivos: []
    };

    const success = await addObra(novaObra);
    if (success) {
      onClose();
    } else {
      alert('Erro ao criar obra. Tente novamente.');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Se mudou o tipo de obra, resetar o subtipo
    if (name === 'tipoObra') {
      setFormData(prev => ({ 
        ...prev, 
        [name]: value,
        subtipoObra: '' // Reset subtipo quando tipo muda
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const subtipoOptions = formData.tipoObra ? subtipoObraMap[formData.tipoObra] || [] : [];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Informações Básicas */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
          Informações Básicas
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-2">
              Nome da Obra *
            </label>
            <input
              type="text"
              id="nome"
              name="nome"
              value={formData.nome}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
              placeholder="Ex: Residencial Vista Alegre"
              required
            />
          </div>

          <div>
            <label htmlFor="tipoObra" className="block text-sm font-medium text-gray-700 mb-2">
              Tipo de Obra *
            </label>
            <select
              id="tipoObra"
              name="tipoObra"
              value={formData.tipoObra}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
              required
            >
              <option value="">Selecione o tipo</option>
              {tipoObraOptions.map(tipo => (
                <option key={tipo} value={tipo}>{tipo}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="subtipoObra" className="block text-sm font-medium text-gray-700 mb-2">
              Subtipo *
            </label>
            <select
              id="subtipoObra"
              name="subtipoObra"
              value={formData.subtipoObra}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
              required
              disabled={!formData.tipoObra}
            >
              <option value="">
                {formData.tipoObra ? 'Selecione o subtipo' : 'Primeiro selecione o tipo'}
              </option>
              {subtipoOptions.map(subtipo => (
                <option key={subtipo} value={subtipo}>{subtipo}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="endereco" className="block text-sm font-medium text-gray-700 mb-2">
              Endereço *
            </label>
            <input
              type="text"
              id="endereco"
              name="endereco"
              value={formData.endereco}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
              placeholder="Rua das Flores, 123 - Centro"
              required
            />
          </div>

          <div>
            <label htmlFor="tamanhoTerreno" className="block text-sm font-medium text-gray-700 mb-2">
              Tamanho do Terreno (m²)
            </label>
            <input
              type="number"
              id="tamanhoTerreno"
              name="tamanhoTerreno"
              value={formData.tamanhoTerreno}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
              placeholder="300"
              min="0"
            />
          </div>

          <div>
            <label htmlFor="areaConstruida" className="block text-sm font-medium text-gray-700 mb-2">
              Área Construída (m²)
            </label>
            <input
              type="number"
              id="areaConstruida"
              name="areaConstruida"
              value={formData.areaConstruida}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
              placeholder="120"
              min="0"
            />
          </div>
        </div>
      </div>

      {/* Cronograma */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
          Cronograma
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="dataInicio" className="block text-sm font-medium text-gray-700 mb-2">
              Data de Início *
            </label>
            <input
              type="date"
              id="dataInicio"
              name="dataInicio"
              value={formData.dataInicio}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label htmlFor="previsaoConclusao" className="block text-sm font-medium text-gray-700 mb-2">
              Previsão de Conclusão *
            </label>
            <input
              type="date"
              id="previsaoConclusao"
              name="previsaoConclusao"
              value={formData.previsaoConclusao}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
              required
            />
          </div>
        </div>
      </div>

      {/* Orçamento e Responsável */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
          Orçamento e Responsável
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="orcamento" className="block text-sm font-medium text-gray-700 mb-2">
              Valor Orçado (R$) *
            </label>
            <input
              type="number"
              id="orcamento"
              name="orcamento"
              value={formData.orcamento}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
              placeholder="250000.00"
              min="0"
              step="0.01"
              required
            />
          </div>

          <div>
            <label htmlFor="responsavel" className="block text-sm font-medium text-gray-700 mb-2">
              Responsável *
            </label>
            <input
              type="text"
              id="responsavel"
              name="responsavel"
              value={formData.responsavel}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
              placeholder="Nome do responsável pela obra"
              required
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="descricao" className="block text-sm font-medium text-gray-700 mb-2">
              Descrição
            </label>
            <textarea
              id="descricao"
              name="descricao"
              value={formData.descricao}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
              placeholder="Descrição detalhada da obra (opcional)"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
        <Button variant="secondary" type="button" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit">
          Criar Obra
        </Button>
      </div>
    </form>
  );
};

export default NovaObraForm;
import React, { useState } from 'react';
import { CheckCircle } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import { FinalizacaoData, MeioPagamento } from '../../types/types';

interface FinalizarObraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: FinalizacaoData) => Promise<void>;
  obraNome: string;
}

const MEIOS_PAGAMENTO: MeioPagamento[] = [
  'Dinheiro',
  'Financiamento',
  'Parcelado',
  'Transferência',
  'Permuta',
  'Misto'
];

const FinalizarObraModal: React.FC<FinalizarObraModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  obraNome
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [displayValue, setDisplayValue] = useState('');
  const [formData, setFormData] = useState<{
    valorVenda: string;
    dataFinalizacao: string;
    dataVenda: string;
    meioPagamento: MeioPagamento;
    nomeComprador: string;
  }>({
    valorVenda: '',
    dataFinalizacao: new Date().toISOString().split('T')[0],
    dataVenda: '',
    meioPagamento: 'Dinheiro',
    nomeComprador: ''
  });

  const [errors, setErrors] = useState<{
    valorVenda?: string;
    dataFinalizacao?: string;
    dataVenda?: string;
    nomeComprador?: string;
  }>({});

  const validateForm = (): boolean => {
    const newErrors: typeof errors = {};

    if (!formData.valorVenda || Number(formData.valorVenda) <= 0) {
      newErrors.valorVenda = 'Valor de venda deve ser maior que zero';
    }

    if (!formData.dataFinalizacao) {
      newErrors.dataFinalizacao = 'Data de finalização é obrigatória';
    }

    if (formData.dataVenda && formData.dataFinalizacao) {
      const dataFim = new Date(formData.dataFinalizacao);
      const dataVenda = new Date(formData.dataVenda);
      if (dataVenda < dataFim) {
        newErrors.dataVenda = 'Data de venda deve ser posterior à data de finalização';
      }
    }

    if (!formData.nomeComprador.trim()) {
      newErrors.nomeComprador = 'Nome do comprador é obrigatório';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const finalizacaoData: FinalizacaoData = {
        valorVenda: Number(formData.valorVenda),
        dataFinalizacao: new Date(formData.dataFinalizacao),
        dataVenda: formData.dataVenda ? new Date(formData.dataVenda) : undefined,
        meioPagamento: formData.meioPagamento,
        nomeComprador: formData.nomeComprador.trim()
      };

      await onConfirm(finalizacaoData);

      setDisplayValue('');
      setFormData({
        valorVenda: '',
        dataFinalizacao: new Date().toISOString().split('T')[0],
        dataVenda: '',
        meioPagamento: 'Dinheiro',
        nomeComprador: ''
      });
      setErrors({});
    } catch (error) {
      console.error('Erro ao finalizar obra:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const formatCurrency = (value: string) => {
    const numericValue = value.replace(/\D/g, '');
    if (!numericValue || numericValue === '0') return '';

    const numberValue = Number(numericValue) / 100;
    return numberValue.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const handleCurrencyChange = (inputValue: string) => {
    const numericValue = inputValue.replace(/\D/g, '');

    if (!numericValue) {
      setDisplayValue('');
      setFormData(prev => ({ ...prev, valorVenda: '' }));
      if (errors.valorVenda) {
        setErrors(prev => ({ ...prev, valorVenda: undefined }));
      }
      return;
    }

    const numberValue = Number(numericValue) / 100;
    const formatted = numberValue.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    setDisplayValue(formatted);
    setFormData(prev => ({ ...prev, valorVenda: numberValue.toString() }));

    if (errors.valorVenda) {
      setErrors(prev => ({ ...prev, valorVenda: undefined }));
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Finalizar Obra" size="lg">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start">
            <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
            <div>
              <h3 className="text-sm font-semibold text-blue-900 mb-1">
                Você está finalizando: {obraNome}
              </h3>
              <p className="text-sm text-blue-700">
                Preencha as informações de venda do imóvel. Esta ação não poderá ser desfeita.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label htmlFor="valorVenda" className="block text-sm font-medium text-gray-700 mb-2">
              Valor de Venda do Imóvel *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">R$</span>
              <input
                id="valorVenda"
                type="text"
                value={displayValue}
                onChange={(e) => handleCurrencyChange(e.target.value)}
                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.valorVenda ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="0,00"
              />
            </div>
            {errors.valorVenda && (
              <p className="text-sm text-red-600 mt-1">{errors.valorVenda}</p>
            )}
          </div>

          <div>
            <label htmlFor="dataFinalizacao" className="block text-sm font-medium text-gray-700 mb-2">
              Data de Finalização *
            </label>
            <input
              id="dataFinalizacao"
              type="date"
              value={formData.dataFinalizacao}
              onChange={(e) => handleChange('dataFinalizacao', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.dataFinalizacao ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.dataFinalizacao && (
              <p className="text-sm text-red-600 mt-1">{errors.dataFinalizacao}</p>
            )}
          </div>

          <div>
            <label htmlFor="dataVenda" className="block text-sm font-medium text-gray-700 mb-2">
              Data da Venda
            </label>
            <input
              id="dataVenda"
              type="date"
              value={formData.dataVenda}
              onChange={(e) => handleChange('dataVenda', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.dataVenda ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.dataVenda && (
              <p className="text-sm text-red-600 mt-1">{errors.dataVenda}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">Opcional - deixe em branco se ainda não foi vendido</p>
          </div>

          <div>
            <label htmlFor="meioPagamento" className="block text-sm font-medium text-gray-700 mb-2">
              Meio de Pagamento *
            </label>
            <select
              id="meioPagamento"
              value={formData.meioPagamento}
              onChange={(e) => handleChange('meioPagamento', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {MEIOS_PAGAMENTO.map(meio => (
                <option key={meio} value={meio}>{meio}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="nomeComprador" className="block text-sm font-medium text-gray-700 mb-2">
              Nome do Comprador *
            </label>
            <input
              id="nomeComprador"
              type="text"
              value={formData.nomeComprador}
              onChange={(e) => handleChange('nomeComprador', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.nomeComprador ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Nome completo do comprador"
            />
            {errors.nomeComprador && (
              <p className="text-sm text-red-600 mt-1">{errors.nomeComprador}</p>
            )}
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <p className="text-sm text-gray-600">
            <span className="font-semibold">Atenção:</span> Após confirmar, um relatório completo será criado com
            todos os dados da obra, gastos, documentos e métricas financeiras. Esta ação não poderá ser desfeita.
          </p>
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="success"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Finalizando...
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Finalizar Obra
              </>
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default FinalizarObraModal;

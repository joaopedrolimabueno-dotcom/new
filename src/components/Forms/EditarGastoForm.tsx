import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import Button from '../UI/Button';
import { Gasto } from '../../types/types';
import { CATEGORY_COLORS } from '../../lib/categoryColors';

interface EditarGastoFormProps {
  gasto: Gasto;
  onClose: () => void;
}

const categorias = [
  'Materiais',
  'Equipamentos',
  'Mão de obra',
  'Acabamento',
  'Terreno',
  'Projeto',
  'Taxas',
  'Outro'
];

const unidades = [
  'Unidade',
  'Metro',
  'm²',
  'm³',
  'Kg',
  'Litros'
];

const tiposMaoDeObra = [
  'Empreita',
  'Diaria',
  'Outro'
];

const EditarGastoForm: React.FC<EditarGastoFormProps> = ({ gasto, onClose }) => {
  const { updateGasto } = useAppContext();
  const [formData, setFormData] = useState({
    descricao: gasto.descricao,
    valorTotal: gasto.valorTotal.toString(),
    quantidade: gasto.quantidade?.toString() || '',
    unidade: gasto.unidade || 'Unidade',
    categoria: gasto.categoria,
    tipoMaoDeObra: gasto.tipoMaoDeObra || '',
    data: gasto.data instanceof Date
      ? gasto.data.toISOString().split('T')[0]
      : new Date(gasto.data).toISOString().split('T')[0]
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const valorUnitario = React.useMemo(() => {
    const total = Number(formData.valorTotal) || 0;
    const quantidade = Number(formData.quantidade) || 1;
    return quantidade > 0 ? total / quantidade : total;
  }, [formData.valorTotal, formData.quantidade]);

  const descricaoPlaceholder = React.useMemo(() => {
    return formData.categoria === 'Mão de obra'
      ? 'Ex: Pedreiro, pintor, eletricista'
      : 'Ex: Cimento, ferragem, areia';
  }, [formData.categoria]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: { [key: string]: string } = {};

    if (!formData.descricao.trim()) {
      newErrors.descricao = 'Descrição é obrigatória';
    }

    if (!formData.categoria) {
      newErrors.categoria = 'Categoria é obrigatória';
    }

    if (formData.categoria === 'Mão de obra' && !formData.tipoMaoDeObra) {
      newErrors.tipoMaoDeObra = 'Tipo de mão de obra é obrigatório';
    }

    if (!formData.valorTotal || Number(formData.valorTotal) <= 0) {
      newErrors.valorTotal = 'Valor total é obrigatório e deve ser maior que zero';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const gastoAtualizado: Gasto = {
      ...gasto,
      descricao: formData.descricao,
      valorTotal: Number(formData.valorTotal),
      quantidade: formData.quantidade ? Number(formData.quantidade) : undefined,
      unidade: formData.quantidade ? formData.unidade : undefined,
      valorUnitario: formData.quantidade ? valorUnitario : Number(formData.valorTotal),
      categoria: formData.categoria,
      corCategoria: CATEGORY_COLORS[formData.categoria]?.chart || '#6B7280',
      tipoMaoDeObra: formData.categoria === 'Mão de obra' ? formData.tipoMaoDeObra : undefined,
      data: new Date(formData.data)
    };

    const success = await updateGasto(gastoAtualizado);
    if (success) {
      setErrors({});
      onClose();
    } else {
      setErrors({ descricao: 'Erro ao atualizar gasto. Tente novamente.' });
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    if (name === 'categoria') {
      setFormData(prev => ({
        ...prev,
        [name]: value,
        tipoMaoDeObra: value === 'Mão de obra' ? prev.tipoMaoDeObra : ''
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-h-[70vh] overflow-y-auto">
      <div>
        <label htmlFor="categoria" className="block text-sm font-medium text-gray-700 mb-2">
          Categoria *
        </label>
        <div className="relative">
          <select
            id="categoria"
            name="categoria"
            value={formData.categoria}
            onChange={handleChange}
            className={`w-full px-3 py-2 pl-8 border rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent ${
              errors.categoria ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            {categorias.map(categoria => (
              <option key={categoria} value={categoria}>{categoria}</option>
            ))}
          </select>
          <div
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full pointer-events-none"
            style={{ backgroundColor: CATEGORY_COLORS[formData.categoria]?.chart || '#6B7280' }}
          />
        </div>
        {errors.categoria && (
          <p className="text-red-500 text-sm mt-1">{errors.categoria}</p>
        )}
      </div>

      {formData.categoria === 'Mão de obra' && (
        <div>
          <label htmlFor="tipoMaoDeObra" className="block text-sm font-medium text-gray-700 mb-2">
            Tipo de mão de obra *
          </label>
          <select
            id="tipoMaoDeObra"
            name="tipoMaoDeObra"
            value={formData.tipoMaoDeObra}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent ${
              errors.tipoMaoDeObra ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Selecione o tipo</option>
            {tiposMaoDeObra.map(tipo => (
              <option key={tipo} value={tipo}>{tipo}</option>
            ))}
          </select>
          {errors.tipoMaoDeObra && (
            <p className="text-red-500 text-sm mt-1">{errors.tipoMaoDeObra}</p>
          )}
        </div>
      )}

      <div>
        <label htmlFor="descricao" className="block text-sm font-medium text-gray-700 mb-2">
          Descrição do Gasto *
        </label>
        <input
          type="text"
          id="descricao"
          name="descricao"
          value={formData.descricao}
          onChange={handleChange}
          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent ${
            errors.descricao ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder={descricaoPlaceholder}
        />
        {errors.descricao && (
          <p className="text-red-500 text-sm mt-1">{errors.descricao}</p>
        )}
      </div>

      <div>
        <label htmlFor="valorTotal" className="block text-sm font-medium text-gray-700 mb-2">
          Valor Total (R$) *
        </label>
        <input
          type="number"
          id="valorTotal"
          name="valorTotal"
          value={formData.valorTotal}
          onChange={handleChange}
          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent ${
            errors.valorTotal ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="1500.00"
          min="0"
          step="0.01"
        />
        {errors.valorTotal && (
          <p className="text-red-500 text-sm mt-1">{errors.valorTotal}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="quantidade" className="block text-sm font-medium text-gray-700 mb-2">
            Quantidade
          </label>
          <input
            type="number"
            id="quantidade"
            name="quantidade"
            value={formData.quantidade}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
            placeholder="1"
            min="0"
            step="0.01"
          />
        </div>

        <div>
          <label htmlFor="unidade" className="block text-sm font-medium text-gray-700 mb-2">
            Unidade
          </label>
          <select
            id="unidade"
            name="unidade"
            value={formData.unidade}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
          >
            {unidades.map(unidade => (
              <option key={unidade} value={unidade}>{unidade}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="valorUnitario" className="block text-sm font-medium text-gray-700 mb-2">
          Valor Unitário (R$)
        </label>
        <input
          type="text"
          id="valorUnitario"
          value={valorUnitario.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
          readOnly
        />
        <p className="text-xs text-gray-500 mt-1">
          Calculado automaticamente: Valor Total ÷ Quantidade
        </p>
      </div>

      <div>
        <label htmlFor="data" className="block text-sm font-medium text-gray-700 mb-2">
          Data
        </label>
        <input
          type="date"
          id="data"
          name="data"
          value={formData.data}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button variant="secondary" type="button" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit">
          Salvar Alterações
        </Button>
      </div>
    </form>
  );
};

export default EditarGastoForm;

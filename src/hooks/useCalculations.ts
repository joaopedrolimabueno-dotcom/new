import { useMemo } from 'react';
import { useAppContext } from '../context/AppContext';

export const useCalculations = () => {
  const { state } = useAppContext();

  const calculations = useMemo(() => {
    const obrasAtivas = state.obras.filter(obra => obra.status === 'ativa');
    const obrasConcluidas = state.obras.filter(obra => obra.status === 'concluida');

    const faturamentoTotal = obrasAtivas.reduce((acc, obra) => acc + obra.orcamento, 0);
    const gastosTotais = obrasAtivas.reduce((acc, obra) =>
      acc + obra.gastos.reduce((gastoAcc, gasto) => gastoAcc + gasto.valorTotal, 0), 0
    );

    const lucroTotal = faturamentoTotal - gastosTotais;
    const margemLucro = faturamentoTotal > 0 ? (lucroTotal / faturamentoTotal) * 100 : 0;

    const calcularROI = (obra: any) => {
      const gastoTotal = obra.gastos.reduce((acc: number, gasto: any) => acc + gasto.valorTotal, 0);
      if (gastoTotal === 0) return 0;
      return ((obra.orcamento - gastoTotal) / gastoTotal) * 100;
    };

    const roiMedio = (() => {
      if (state.obrasFinalizadas.length === 0) return 0;

      const totalCustos = state.obrasFinalizadas.reduce((acc, obra) => acc + obra.custoTotal, 0);
      const totalLucros = state.obrasFinalizadas.reduce((acc, obra) => acc + obra.lucroLiquido, 0);

      if (totalCustos === 0) return 0;

      return (totalLucros / totalCustos) * 100;
    })();

    return {
      obrasAtivas,
      obrasConcluidas,
      faturamentoTotal,
      gastosTotais,
      lucroTotal,
      margemLucro,
      roiMedio,
      calcularROI
    };
  }, [state.obras, state.obrasFinalizadas]);

  return calculations;
};
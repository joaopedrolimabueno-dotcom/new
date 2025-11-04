import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Obra, Gasto, ObraFinalizada } from '../types/types';

const CATEGORY_COLORS: { [key: string]: string } = {
  'Materiais': '#3A8DFF',
  'Equipamentos': '#00D924',
  'Mão de obra': '#FF6B35',
  'Acabamento': '#8B5CF6',
  'Terreno': '#F59E0B',
  'Projeto': '#EC4899',
  'Taxas': '#EF4444',
  'Outro': '#6B7280'
};

export const generateObraPDF = async (obra: Obra) => {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 15;
  let yPosition = margin;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const addNewPageIfNeeded = (requiredSpace: number) => {
    if (yPosition + requiredSpace > pageHeight - margin) {
      pdf.addPage();
      yPosition = margin;
      return true;
    }
    return false;
  };

  const drawLine = (y: number, color = '#E5E7EB') => {
    pdf.setDrawColor(color);
    pdf.setLineWidth(0.2);
    pdf.line(margin, y, pageWidth - margin, y);
  };

  pdf.setFontSize(20);
  pdf.setTextColor('#1F2937');
  pdf.setFont('helvetica', 'bold');
  pdf.text('Relatório da Obra', margin, yPosition);
  yPosition += 8;

  pdf.setFontSize(10);
  pdf.setTextColor('#6B7280');
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Gerado em: ${format(new Date(), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}`, margin, yPosition);
  yPosition += 10;

  drawLine(yPosition);
  yPosition += 8;

  pdf.setFontSize(16);
  pdf.setTextColor('#1F2937');
  pdf.setFont('helvetica', 'bold');
  pdf.text(obra.nome, margin, yPosition);
  yPosition += 6;

  pdf.setFontSize(10);
  pdf.setTextColor('#6B7280');
  pdf.setFont('helvetica', 'normal');
  pdf.text(obra.endereco, margin, yPosition);
  yPosition += 10;

  const infoBoxY = yPosition;
  pdf.setFillColor(248, 250, 252);
  pdf.rect(margin, infoBoxY, pageWidth - 2 * margin, 35, 'F');

  pdf.setFontSize(9);
  pdf.setTextColor('#6B7280');
  pdf.setFont('helvetica', 'bold');

  const col1X = margin + 5;
  const col2X = pageWidth / 2;
  let infoY = infoBoxY + 7;

  pdf.text('TIPO', col1X, infoY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor('#1F2937');
  pdf.text(obra.tipoObra, col1X, infoY + 4);

  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor('#6B7280');
  pdf.text('SUBTIPO', col2X, infoY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor('#1F2937');
  pdf.text(obra.subtipoObra, col2X, infoY + 4);

  infoY += 10;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor('#6B7280');
  pdf.text('RESPONSÁVEL', col1X, infoY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor('#1F2937');
  pdf.text(obra.responsavel, col1X, infoY + 4);

  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor('#6B7280');
  pdf.text('STATUS', col2X, infoY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor('#1F2937');
  const statusMap = { ativa: 'Ativa', pausada: 'Pausada', concluida: 'Concluída' };
  pdf.text(statusMap[obra.status], col2X, infoY + 4);

  infoY += 10;
  if (obra.tamanhoTerreno) {
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor('#6B7280');
    pdf.text('TERRENO', col1X, infoY);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor('#1F2937');
    pdf.text(`${obra.tamanhoTerreno} m²`, col1X, infoY + 4);
  }

  if (obra.areaConstruida) {
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor('#6B7280');
    pdf.text('ÁREA CONSTRUÍDA', col2X, infoY);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor('#1F2937');
    pdf.text(`${obra.areaConstruida} m²`, col2X, infoY + 4);
  }

  yPosition = infoBoxY + 40;

  const gastoTotal = obra.gastos.reduce((acc, gasto) => acc + gasto.valorTotal, 0);
  const valorRestante = obra.orcamento - gastoTotal;

  const cardWidth = (pageWidth - 2 * margin - 10) / 3;
  const cardHeight = 22;

  pdf.setFillColor(239, 246, 255);
  pdf.rect(margin, yPosition, cardWidth, cardHeight, 'F');
  pdf.setFontSize(8);
  pdf.setTextColor('#6B7280');
  pdf.setFont('helvetica', 'normal');
  pdf.text('Orçamento Estimado', margin + 3, yPosition + 5);
  pdf.setFontSize(12);
  pdf.setTextColor('#1F2937');
  pdf.setFont('helvetica', 'bold');
  pdf.text(formatCurrency(obra.orcamento), margin + 3, yPosition + 12);

  const card2X = margin + cardWidth + 5;
  pdf.setFillColor(254, 242, 242);
  pdf.rect(card2X, yPosition, cardWidth, cardHeight, 'F');
  pdf.setFontSize(8);
  pdf.setTextColor('#6B7280');
  pdf.setFont('helvetica', 'normal');
  pdf.text('Valor Gasto', card2X + 3, yPosition + 5);
  pdf.setFontSize(12);
  pdf.setTextColor('#1F2937');
  pdf.setFont('helvetica', 'bold');
  pdf.text(formatCurrency(gastoTotal), card2X + 3, yPosition + 12);

  const card3X = card2X + cardWidth + 5;
  pdf.setFillColor(valorRestante >= 0 ? 240 : 254, valorRestante >= 0 ? 253 : 242, valorRestante >= 0 ? 244 : 242);
  pdf.rect(card3X, yPosition, cardWidth, cardHeight, 'F');
  pdf.setFontSize(8);
  pdf.setTextColor('#6B7280');
  pdf.setFont('helvetica', 'normal');
  pdf.text('Valor Restante', card3X + 3, yPosition + 5);
  pdf.setFontSize(12);
  pdf.setTextColor(valorRestante >= 0 ? '#059669' : '#DC2626');
  pdf.setFont('helvetica', 'bold');
  pdf.text(formatCurrency(valorRestante), card3X + 3, yPosition + 12);

  yPosition += cardHeight + 12;

  pdf.setFontSize(14);
  pdf.setTextColor('#1F2937');
  pdf.setFont('helvetica', 'bold');
  pdf.text('Gastos Detalhados', margin, yPosition);
  yPosition += 8;

  if (obra.gastos.length > 0) {
    const tableStartY = yPosition;
    const colWidths = {
      descricao: 50,
      categoria: 30,
      tipo: 25,
      qtd: 15,
      unitario: 25,
      total: 30
    };

    pdf.setFillColor(249, 250, 251);
    pdf.rect(margin, yPosition, pageWidth - 2 * margin, 8, 'F');

    pdf.setFontSize(8);
    pdf.setTextColor('#6B7280');
    pdf.setFont('helvetica', 'bold');

    let colX = margin + 2;
    pdf.text('Descrição', colX, yPosition + 5);
    colX += colWidths.descricao;
    pdf.text('Categoria', colX, yPosition + 5);
    colX += colWidths.categoria;
    pdf.text('Tipo', colX, yPosition + 5);
    colX += colWidths.tipo;
    pdf.text('Qtd', colX, yPosition + 5);
    colX += colWidths.qtd;
    pdf.text('Valor Unit.', colX, yPosition + 5);
    colX += colWidths.unitario;
    pdf.text('Total', colX, yPosition + 5);

    yPosition += 8;
    drawLine(yPosition);
    yPosition += 2;

    obra.gastos.forEach((gasto, index) => {
      addNewPageIfNeeded(8);

      pdf.setFontSize(8);
      pdf.setTextColor('#1F2937');
      pdf.setFont('helvetica', 'normal');

      colX = margin + 2;
      const descText = gasto.descricao.length > 35 ? gasto.descricao.substring(0, 35) + '...' : gasto.descricao;
      pdf.text(descText, colX, yPosition + 5);

      colX += colWidths.descricao;
      pdf.text(gasto.categoria, colX, yPosition + 5);

      colX += colWidths.categoria;
      pdf.text(gasto.tipoMaoDeObra || '-', colX, yPosition + 5);

      colX += colWidths.tipo;
      pdf.text(gasto.quantidade?.toString() || '-', colX, yPosition + 5);

      colX += colWidths.qtd;
      pdf.text(gasto.valorUnitario ? formatCurrency(gasto.valorUnitario) : '-', colX, yPosition + 5);

      colX += colWidths.unitario;
      pdf.setFont('helvetica', 'bold');
      pdf.text(formatCurrency(gasto.valorTotal), colX, yPosition + 5);

      yPosition += 8;
      if (index < obra.gastos.length - 1) {
        drawLine(yPosition, '#F3F4F6');
      }
      yPosition += 2;
    });

    drawLine(yPosition);
    yPosition += 8;

    pdf.setFontSize(10);
    pdf.setTextColor('#1F2937');
    pdf.setFont('helvetica', 'bold');
    pdf.text('Total Geral:', pageWidth - margin - 50, yPosition);
    pdf.setFontSize(12);
    pdf.text(formatCurrency(gastoTotal), pageWidth - margin - 35, yPosition);
    yPosition += 10;
  } else {
    pdf.setFontSize(10);
    pdf.setTextColor('#6B7280');
    pdf.setFont('helvetica', 'italic');
    pdf.text('Nenhum gasto registrado nesta obra.', margin, yPosition);
    yPosition += 10;
  }

  addNewPageIfNeeded(40);

  const categorias = obra.gastos.reduce((acc: any, gasto) => {
    acc[gasto.categoria] = (acc[gasto.categoria] || 0) + gasto.valorTotal;
    return acc;
  }, {});

  if (Object.keys(categorias).length > 0) {
    pdf.setFontSize(14);
    pdf.setTextColor('#1F2937');
    pdf.setFont('helvetica', 'bold');
    pdf.text('Gastos por Categoria', margin, yPosition);
    yPosition += 8;

    Object.entries(categorias)
      .sort(([, a], [, b]) => (b as number) - (a as number))
      .forEach(([categoria, valor]) => {
        addNewPageIfNeeded(8);

        const percentage = ((valor as number) / gastoTotal) * 100;
        const barWidth = ((pageWidth - 2 * margin - 60) * percentage) / 100;

        pdf.setFillColor(CATEGORY_COLORS[categoria] || '#6B7280');
        pdf.rect(margin, yPosition, barWidth, 6, 'F');

        pdf.setFontSize(9);
        pdf.setTextColor('#1F2937');
        pdf.setFont('helvetica', 'normal');
        pdf.text(categoria, margin + barWidth + 5, yPosition + 4);

        pdf.setFont('helvetica', 'bold');
        pdf.text(`${formatCurrency(valor as number)} (${percentage.toFixed(1)}%)`, pageWidth - margin - 45, yPosition + 4);

        yPosition += 10;
      });
  }

  yPosition += 10;
  addNewPageIfNeeded(15);
  drawLine(yPosition);
  yPosition += 5;

  pdf.setFontSize(8);
  pdf.setTextColor('#9CA3AF');
  pdf.setFont('helvetica', 'normal');
  pdf.text('Relatório gerado automaticamente pelo Sistema de Gestão de Obras', margin, yPosition);
  pdf.text(`Página ${pdf.getNumberOfPages()}`, pageWidth - margin - 15, yPosition);

  const fileName = `relatorio-${obra.nome.replace(/\s+/g, '-').toLowerCase()}-${format(new Date(), 'yyyy-MM-dd')}.pdf`;
  pdf.save(fileName);
};

export const generateObraFinalizadaPDF = async (obra: ObraFinalizada) => {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 15;
  let yPosition = margin;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const addNewPageIfNeeded = (requiredSpace: number) => {
    if (yPosition + requiredSpace > pageHeight - margin) {
      pdf.addPage();
      yPosition = margin;
      return true;
    }
    return false;
  };

  const drawLine = (y: number, color = '#E5E7EB') => {
    pdf.setDrawColor(color);
    pdf.setLineWidth(0.2);
    pdf.line(margin, y, pageWidth - margin, y);
  };

  pdf.setFontSize(20);
  pdf.setTextColor('#1F2937');
  pdf.setFont('helvetica', 'bold');
  pdf.text('Relatório de Obra Finalizada', margin, yPosition);
  yPosition += 8;

  pdf.setFontSize(10);
  pdf.setTextColor('#6B7280');
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Gerado em: ${format(new Date(), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}`, margin, yPosition);
  yPosition += 10;

  drawLine(yPosition);
  yPosition += 8;

  pdf.setFontSize(16);
  pdf.setTextColor('#1F2937');
  pdf.setFont('helvetica', 'bold');
  pdf.text(obra.nome, margin, yPosition);
  yPosition += 6;

  pdf.setFontSize(10);
  pdf.setTextColor('#6B7280');
  pdf.setFont('helvetica', 'normal');
  pdf.text(obra.endereco, margin, yPosition);
  yPosition += 10;

  const infoBoxY = yPosition;
  pdf.setFillColor(240, 253, 244);
  pdf.rect(margin, infoBoxY, pageWidth - 2 * margin, 45, 'F');

  pdf.setFontSize(9);
  pdf.setTextColor('#6B7280');
  pdf.setFont('helvetica', 'bold');

  const col1X = margin + 5;
  const col2X = pageWidth / 2;
  let infoY = infoBoxY + 7;

  pdf.text('TIPO', col1X, infoY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor('#1F2937');
  pdf.text(obra.tipoObra, col1X, infoY + 4);

  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor('#6B7280');
  pdf.text('RESPONSÁVEL', col2X, infoY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor('#1F2937');
  pdf.text(obra.responsavel, col2X, infoY + 4);

  infoY += 10;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor('#6B7280');
  pdf.text('DATA FINALIZAÇÃO', col1X, infoY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor('#1F2937');
  pdf.text(format(obra.dataFinalizacao, 'dd/MM/yyyy', { locale: ptBR }), col1X, infoY + 4);

  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor('#6B7280');
  pdf.text('COMPRADOR', col2X, infoY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor('#1F2937');
  pdf.text(obra.nomeComprador, col2X, infoY + 4);

  infoY += 10;
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor('#6B7280');
  pdf.text('MEIO DE PAGAMENTO', col1X, infoY);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor('#1F2937');
  pdf.text(obra.meioPagamento, col1X, infoY + 4);

  if (obra.dataVenda) {
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor('#6B7280');
    pdf.text('DATA DE VENDA', col2X, infoY);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor('#1F2937');
    pdf.text(format(obra.dataVenda, 'dd/MM/yyyy', { locale: ptBR }), col2X, infoY + 4);
  }

  yPosition = infoBoxY + 50;

  const cardWidth = (pageWidth - 2 * margin - 15) / 4;
  const cardHeight = 22;

  pdf.setFillColor(239, 246, 255);
  pdf.rect(margin, yPosition, cardWidth, cardHeight, 'F');
  pdf.setFontSize(8);
  pdf.setTextColor('#6B7280');
  pdf.setFont('helvetica', 'normal');
  pdf.text('Custo Total', margin + 3, yPosition + 5);
  pdf.setFontSize(11);
  pdf.setTextColor('#1F2937');
  pdf.setFont('helvetica', 'bold');
  pdf.text(formatCurrency(obra.custoTotal), margin + 3, yPosition + 12);

  const card2X = margin + cardWidth + 5;
  pdf.setFillColor(240, 253, 244);
  pdf.rect(card2X, yPosition, cardWidth, cardHeight, 'F');
  pdf.setFontSize(8);
  pdf.setTextColor('#6B7280');
  pdf.setFont('helvetica', 'normal');
  pdf.text('Valor de Venda', card2X + 3, yPosition + 5);
  pdf.setFontSize(11);
  pdf.setTextColor('#059669');
  pdf.setFont('helvetica', 'bold');
  pdf.text(formatCurrency(obra.valorVenda), card2X + 3, yPosition + 12);

  const card3X = card2X + cardWidth + 5;
  pdf.setFillColor(obra.lucroLiquido >= 0 ? 240 : 254, obra.lucroLiquido >= 0 ? 253 : 242, obra.lucroLiquido >= 0 ? 244 : 242);
  pdf.rect(card3X, yPosition, cardWidth, cardHeight, 'F');
  pdf.setFontSize(8);
  pdf.setTextColor('#6B7280');
  pdf.setFont('helvetica', 'normal');
  pdf.text('Lucro Líquido', card3X + 3, yPosition + 5);
  pdf.setFontSize(11);
  pdf.setTextColor(obra.lucroLiquido >= 0 ? '#059669' : '#DC2626');
  pdf.setFont('helvetica', 'bold');
  pdf.text(formatCurrency(obra.lucroLiquido), card3X + 3, yPosition + 12);

  const card4X = card3X + cardWidth + 5;
  pdf.setFillColor(obra.roi >= 20 ? 240 : obra.roi >= 0 ? 254 : 254, obra.roi >= 20 ? 253 : obra.roi >= 0 ? 243 : 242, obra.roi >= 20 ? 244 : obra.roi >= 0 ? 199 : 242);
  pdf.rect(card4X, yPosition, cardWidth, cardHeight, 'F');
  pdf.setFontSize(8);
  pdf.setTextColor('#6B7280');
  pdf.setFont('helvetica', 'normal');
  pdf.text('ROI', card4X + 3, yPosition + 5);
  pdf.setFontSize(11);
  pdf.setTextColor(obra.roi >= 20 ? '#059669' : obra.roi >= 0 ? '#D97706' : '#DC2626');
  pdf.setFont('helvetica', 'bold');
  pdf.text(`${obra.roi.toFixed(1)}%`, card4X + 3, yPosition + 12);

  yPosition += cardHeight + 12;

  pdf.setFontSize(14);
  pdf.setTextColor('#1F2937');
  pdf.setFont('helvetica', 'bold');
  pdf.text('Análise Orçamentária', margin, yPosition);
  yPosition += 8;

  const budgetData = [
    { label: 'Orçamento Estimado', value: obra.orcamentoEstimado, color: '#3B82F6' },
    { label: 'Orçamento Realizado', value: obra.orcamentoRealizado, color: '#EF4444' },
    { label: 'Variação', value: obra.orcamentoRealizado - obra.orcamentoEstimado, color: obra.orcamentoRealizado <= obra.orcamentoEstimado ? '#10B981' : '#EF4444' }
  ];

  budgetData.forEach(item => {
    addNewPageIfNeeded(8);
    pdf.setFontSize(9);
    pdf.setTextColor('#6B7280');
    pdf.setFont('helvetica', 'normal');
    pdf.text(item.label, margin, yPosition);
    pdf.setTextColor(item.color);
    pdf.setFont('helvetica', 'bold');
    pdf.text(formatCurrency(item.value), pageWidth - margin - 40, yPosition);
    yPosition += 7;
  });

  yPosition += 5;
  addNewPageIfNeeded(40);

  pdf.setFontSize(14);
  pdf.setTextColor('#1F2937');
  pdf.setFont('helvetica', 'bold');
  pdf.text('Gastos Detalhados', margin, yPosition);
  yPosition += 8;

  if (obra.gastosSnapshot.length > 0) {
    const colWidths = {
      descricao: 60,
      categoria: 35,
      total: 30
    };

    pdf.setFillColor(249, 250, 251);
    pdf.rect(margin, yPosition, pageWidth - 2 * margin, 8, 'F');

    pdf.setFontSize(8);
    pdf.setTextColor('#6B7280');
    pdf.setFont('helvetica', 'bold');

    let colX = margin + 2;
    pdf.text('Descrição', colX, yPosition + 5);
    colX += colWidths.descricao;
    pdf.text('Categoria', colX, yPosition + 5);
    colX += colWidths.categoria;
    pdf.text('Total', colX, yPosition + 5);

    yPosition += 8;
    drawLine(yPosition);
    yPosition += 2;

    obra.gastosSnapshot.forEach((gasto: any, index: number) => {
      addNewPageIfNeeded(8);

      pdf.setFontSize(8);
      pdf.setTextColor('#1F2937');
      pdf.setFont('helvetica', 'normal');

      colX = margin + 2;
      const descText = gasto.descricao.length > 45 ? gasto.descricao.substring(0, 45) + '...' : gasto.descricao;
      pdf.text(descText, colX, yPosition + 5);

      colX += colWidths.descricao;
      pdf.text(gasto.categoria, colX, yPosition + 5);

      colX += colWidths.categoria;
      pdf.setFont('helvetica', 'bold');
      pdf.text(formatCurrency(gasto.valorTotal), colX, yPosition + 5);

      yPosition += 8;
      if (index < obra.gastosSnapshot.length - 1) {
        drawLine(yPosition, '#F3F4F6');
      }
      yPosition += 2;
    });

    drawLine(yPosition);
    yPosition += 8;

    pdf.setFontSize(10);
    pdf.setTextColor('#1F2937');
    pdf.setFont('helvetica', 'bold');
    pdf.text('Total Geral:', pageWidth - margin - 50, yPosition);
    pdf.setFontSize(12);
    pdf.text(formatCurrency(obra.custoTotal), pageWidth - margin - 35, yPosition);
    yPosition += 10;
  }

  addNewPageIfNeeded(40);

  const categorias = obra.gastosSnapshot.reduce((acc: any, gasto: any) => {
    acc[gasto.categoria] = (acc[gasto.categoria] || 0) + gasto.valorTotal;
    return acc;
  }, {});

  if (Object.keys(categorias).length > 0) {
    pdf.setFontSize(14);
    pdf.setTextColor('#1F2937');
    pdf.setFont('helvetica', 'bold');
    pdf.text('Gastos por Categoria', margin, yPosition);
    yPosition += 8;

    Object.entries(categorias)
      .sort(([, a], [, b]) => (b as number) - (a as number))
      .forEach(([categoria, valor]) => {
        addNewPageIfNeeded(8);

        const percentage = ((valor as number) / obra.custoTotal) * 100;
        const barWidth = ((pageWidth - 2 * margin - 60) * percentage) / 100;

        pdf.setFillColor(CATEGORY_COLORS[categoria] || '#6B7280');
        pdf.rect(margin, yPosition, barWidth, 6, 'F');

        pdf.setFontSize(9);
        pdf.setTextColor('#1F2937');
        pdf.setFont('helvetica', 'normal');
        pdf.text(categoria, margin + barWidth + 5, yPosition + 4);

        pdf.setFont('helvetica', 'bold');
        pdf.text(`${formatCurrency(valor as number)} (${percentage.toFixed(1)}%)`, pageWidth - margin - 45, yPosition + 4);

        yPosition += 10;
      });
  }

  yPosition += 10;
  addNewPageIfNeeded(20);

  pdf.setFontSize(14);
  pdf.setTextColor('#1F2937');
  pdf.setFont('helvetica', 'bold');
  pdf.text('Documentos Arquivados', margin, yPosition);
  yPosition += 8;

  if (obra.arquivosSnapshot.length > 0) {
    pdf.setFontSize(9);
    pdf.setTextColor('#6B7280');
    pdf.setFont('helvetica', 'normal');
    obra.arquivosSnapshot.forEach((arquivo: any, index: number) => {
      addNewPageIfNeeded(6);
      pdf.text(`${index + 1}. ${arquivo.fileName}`, margin + 2, yPosition);
      yPosition += 6;
    });
  } else {
    pdf.setFontSize(9);
    pdf.setTextColor('#6B7280');
    pdf.setFont('helvetica', 'italic');
    pdf.text('Nenhum documento foi arquivado para esta obra', margin, yPosition);
  }

  yPosition += 10;
  addNewPageIfNeeded(15);
  drawLine(yPosition);
  yPosition += 5;

  pdf.setFontSize(8);
  pdf.setTextColor('#9CA3AF');
  pdf.setFont('helvetica', 'normal');
  pdf.text('Relatório de Obra Finalizada - Sistema de Gestão de Obras', margin, yPosition);
  pdf.text(`Página ${pdf.getNumberOfPages()}`, pageWidth - margin - 15, yPosition);

  const fileName = `relatorio-finalizado-${obra.nome.replace(/\s+/g, '-').toLowerCase()}-${format(new Date(), 'yyyy-MM-dd')}.pdf`;
  pdf.save(fileName);
};

import type { FichaComponente, Placa } from '../tipos';

export const placaDeEstudo = (ficha: FichaComponente): Placa => ({
  id: `estudo-${ficha.id}`,
  nome: ficha.nome.pt,
  sigla: ficha.sigla,
  fabricante: 'Rumo',
  categoria: 'circuito',
  resumo: ficha.resumo,
  usos: ficha.resumo,
  essenciais: ficha.resumo,
  especificacoes: [],
  desenho: { largura: ficha.modelo.largura, altura: ficha.modelo.altura, cor: 'verde', componentes: ficha.modelo.componentes },
  partes: [],
  temas: [],
});

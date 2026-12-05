import type { Etapa, ModuloTrilha } from '../dados/tipos';
import type { Rota } from './estado';

export interface ProgressoEstudo {
  readonly estudo: readonly string[];
  readonly feitos: readonly string[];
}

export const etapaFeita = (etapa: Etapa, p: ProgressoEstudo): boolean => p.estudo.includes(etapa.id) || (etapa.tipo === 'lab' && p.feitos.includes(etapa.alvo));

export const progressoDoModulo = (modulo: ModuloTrilha, p: ProgressoEstudo): { feitas: number; total: number; fracao: number } => {
  const total = modulo.etapas.length;
  const feitas = modulo.etapas.filter((e) => etapaFeita(e, p)).length;
  return { feitas, total, fracao: total ? feitas / total : 0 };
};

export const progressoGeral = (trilha: readonly ModuloTrilha[], p: ProgressoEstudo): { feitas: number; total: number; fracao: number; minutos: number } => {
  const etapas = trilha.flatMap((m) => m.etapas);
  const feitas = etapas.filter((e) => etapaFeita(e, p)).length;
  const minutos = etapas.filter((e) => !etapaFeita(e, p)).reduce((soma, e) => soma + e.minutos, 0);
  return { feitas, total: etapas.length, fracao: etapas.length ? feitas / etapas.length : 0, minutos };
};

export const proximaEtapa = (trilha: readonly ModuloTrilha[], p: ProgressoEstudo): { modulo: ModuloTrilha; etapa: Etapa } | null => {
  for (const modulo of trilha) {
    const etapa = modulo.etapas.find((e) => !etapaFeita(e, p));
    if (etapa) return { modulo, etapa };
  }
  return null;
};

export const alternarEtapa = (estudo: readonly string[], id: string): string[] => (estudo.includes(id) ? estudo.filter((x) => x !== id) : [...estudo, id]);

export const rotaDaEtapa = (etapa: Etapa, placaDoLab: (lab: string) => string | undefined): Rota => {
  switch (etapa.tipo) {
    case 'ficha':
      return { pagina: 'componentes', placa: null, lab: null, extra: etapa.alvo };
    case 'glossario':
      return { pagina: 'glossario', placa: null, lab: null, extra: etapa.alvo };
    case 'calculadora':
      return { pagina: 'calculadoras', placa: null, lab: null, extra: etapa.alvo };
    case 'missao':
      return { pagina: 'bancada', placa: null, lab: null, extra: etapa.alvo };
    case 'quiz':
      return { pagina: 'quiz', placa: etapa.alvo || null, lab: null };
    case 'montagem':
      return { pagina: 'montagem', placa: etapa.alvo, lab: null };
    case 'placa':
      return { pagina: 'placa', placa: etapa.alvo, lab: null };
    case 'lab': {
      const placa = placaDoLab(etapa.alvo);
      return placa ? { pagina: 'lab', placa, lab: etapa.alvo } : { pagina: 'catalogo', placa: null, lab: null };
    }
  }
};

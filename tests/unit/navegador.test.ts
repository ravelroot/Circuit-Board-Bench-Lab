import { describe, expect, it } from 'vitest';
import { normalizar, vizinhas } from '../../src/app/navegador';

describe('navegador de placas', () => {
  it('normaliza acentos, caixa e espaços', () => {
    expect(normalizar('  Sensor  Ultrassônico ')).toBe('sensor ultrassonico');
    expect(normalizar('MÓDULO')).toBe('modulo');
  });

  it('acha as vizinhas dando a volta na lista', () => {
    const lista = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    expect(vizinhas(lista, 'b')).toEqual({ anterior: { id: 'a' }, proxima: { id: 'c' } });
    expect(vizinhas(lista, 'a').anterior).toEqual({ id: 'c' });
    expect(vizinhas(lista, 'c').proxima).toEqual({ id: 'a' });
    expect(vizinhas(lista, 'x')).toEqual({ anterior: undefined, proxima: undefined });
    expect(vizinhas([{ id: 'a' }], 'a')).toEqual({ anterior: undefined, proxima: undefined });
  });
});

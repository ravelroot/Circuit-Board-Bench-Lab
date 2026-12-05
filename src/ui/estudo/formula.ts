import { h } from '../dom';

export const formula = (texto: string): (Node | string)[] => {
  const partes: (Node | string)[] = [];
  let inicio = 0;
  for (const achado of texto.matchAll(/([A-Za-zβτ])_([A-Za-zçãõé0-9()]+)/g)) {
    const i = achado.index ?? 0;
    partes.push(texto.slice(inicio, i), achado[1]!, h('sub', {}, achado[2]!));
    inicio = i + achado[0].length;
  }
  partes.push(texto.slice(inicio));
  return partes.filter((p) => p !== '');
};

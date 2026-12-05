export interface Vizinhas<T> {
  readonly anterior: T | undefined;
  readonly proxima: T | undefined;
}

export const normalizar = (texto: string): string =>
  texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

export const vizinhas = <T extends { readonly id: string }>(lista: readonly T[], id: string | null | undefined): Vizinhas<T> => {
  const i = lista.findIndex((x) => x.id === id);
  if (i < 0 || lista.length < 2) return { anterior: undefined, proxima: undefined };
  return { anterior: lista[(i - 1 + lista.length) % lista.length], proxima: lista[(i + 1) % lista.length] };
};

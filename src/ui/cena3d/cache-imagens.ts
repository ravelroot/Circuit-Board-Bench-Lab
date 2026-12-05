import { MARCA } from '../../marca';

const BANCO = 'rumo-miniaturas';
const LOJA = 'imagens';
const PREFIXO = `${MARCA.versao}:`;

let conexao: Promise<IDBDatabase | null> | null = null;

const limparVersoesAntigas = (banco: IDBDatabase): void => {
  try {
    const loja = banco.transaction(LOJA, 'readwrite').objectStore(LOJA);
    const cursor = loja.openKeyCursor();
    cursor.onsuccess = () => {
      const atual = cursor.result;
      if (!atual) return;
      if (!String(atual.key).startsWith(PREFIXO)) loja.delete(atual.key);
      atual.continue();
    };
  } catch {
    return;
  }
};

const abrir = (): Promise<IDBDatabase | null> =>
  (conexao ??= new Promise((resolver) => {
    try {
      const pedido = indexedDB.open(BANCO, 1);
      pedido.onupgradeneeded = () => pedido.result.createObjectStore(LOJA);
      pedido.onsuccess = () => {
        limparVersoesAntigas(pedido.result);
        resolver(pedido.result);
      };
      pedido.onerror = () => resolver(null);
      pedido.onblocked = () => resolver(null);
    } catch {
      resolver(null);
    }
  }));

export const lerImagem = async (chave: string): Promise<string | null> => {
  const banco = await abrir();
  if (!banco) return null;
  return new Promise((resolver) => {
    try {
      const pedido = banco.transaction(LOJA, 'readonly').objectStore(LOJA).get(PREFIXO + chave);
      pedido.onsuccess = () => resolver(typeof pedido.result === 'string' && pedido.result.startsWith('data:image/') ? pedido.result : null);
      pedido.onerror = () => resolver(null);
    } catch {
      resolver(null);
    }
  });
};

export const guardarImagem = async (chave: string, url: string): Promise<void> => {
  const banco = await abrir();
  if (!banco) return;
  try {
    banco.transaction(LOJA, 'readwrite').objectStore(LOJA).put(url, PREFIXO + chave);
  } catch {
    return;
  }
};

// Placeholder temporal para cNFTs
// Se completará cuando el Merkle tree esté creado

export const TREE_ADDRESS = '';

export const HITOS = [1, 3, 5];

export async function hitoYaEmitido(_comprador: string, _hito: number): Promise<boolean> {
  return false;
}

export async function emitirCnft(_comprador: string, _hito: number): Promise<string> {
  throw new Error('Minteo de cNFT pendiente de configuración del tree.');
}

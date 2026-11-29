// Stub temporal. Los reconocimientos de esta tarea usan cNFTs (cnfts.ts).

export const HITOS = [1, 3, 5];

export async function listarReconocimientos(_comprador: string) {
  return [];
}

export async function hitoYaEmitido(_comprador: string, _hito: number): Promise<boolean> {
  return false;
}

export async function emitirReconocimientoUmi(
  _comprador: string,
  _hito: number,
): Promise<string> {
  throw new Error('Usa emitirCnft de cnfts.ts');
}

import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { mplCore, fetchAssetsByCollection } from '@metaplex-foundation/mpl-core';
import { publicKey } from '@metaplex-foundation/umi';
import { clusterApiUrl } from '@solana/web3.js';

export const COLLECTION = publicKey('ArGcnhVmLkEyttYDGd7N5MXBCmSRqkXWJB3nVeBtCxNF');
export const HITOS = [1, 3, 5];

export async function listarReconocimientos(comprador: string) {
  const umi = createUmi(clusterApiUrl('devnet')).use(mplCore());
  try {
    const assets = await fetchAssetsByCollection(umi, COLLECTION);
    return assets.filter(a => a.owner === comprador);
  } catch {
    return [];
  }
}

export async function hitoYaEmitido(comprador: string, hito: number): Promise<boolean> {
  const assets = await listarReconocimientos(comprador);
  return assets.some(a => 
    a.attributes?.attributeList?.some(attr => attr.key === 'hito' && attr.value === String(hito))
  );
}

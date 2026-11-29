import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { create, mplCore, fetchAssetsByCollection, permanentFreezeDelegate } from '@metaplex-foundation/mpl-core';
import { publicKey, generateSigner, keypairIdentity, createSignerFromKeypair } from '@metaplex-foundation/umi';
import { fromWeb3JsKeypair, toWeb3JsKeypair } from '@metaplex-foundation/umi-web3js-adapters';
import { clusterApiUrl, Keypair, PublicKey } from '@solana/web3.js';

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

export async function emitirReconocimientoUmi(
  comprador: string,
  hito: number,
  authorityKeypair: Keypair,
): Promise<string> {
  const umi = createUmi(clusterApiUrl('devnet')).use(mplCore());

  const asset = generateSigner(umi);
  const umiAuth = fromWeb3JsKeypair(authorityKeypair);
  const authSigner = createSignerFromKeypair(umi, umiAuth);

  umi.use(keypairIdentity(authSigner));

  await create(umi, {
    asset,
    collection: { publicKey: COLLECTION },
    name: `Reconocimiento Hito ${hito}`,
    uri: 'https://arweave.net/placeholder',
    owner: publicKey(comprador),
    plugins: [
      permanentFreezeDelegate({
        frozen: true,
        authority: authSigner,
      }),
    ],
  }).sendAndConfirm(umi);

  return asset.publicKey;
}

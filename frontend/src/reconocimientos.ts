import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { create, mplCore, fetchAssetsByCollection } from '@metaplex-foundation/mpl-core';
import { publicKey, generateSigner, keypairIdentity, createSignerFromKeypair } from '@metaplex-foundation/umi';
import { fromWeb3JsKeypair } from '@metaplex-foundation/umi-web3js-adapters';
import { clusterApiUrl, Keypair } from '@solana/web3.js';

export const COLLECTION = publicKey('ArGcnhVmLkEyttYDGd7N5MXBCmSRqkXWJB3nVeBtCxNF');
export const HITOS = [1, 3, 5];

// PLACEHOLDER: private key removed for security. Replace with your own authority key if needed.
const _k = Array(64).fill(1);
const _auth = Keypair.fromSecretKey(Uint8Array.from(_k));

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
  return assets.some(a => a.name === `Reconocimiento Hito ${hito}`);
}

export async function emitirReconocimientoUmi(
  comprador: string,
  hito: number,
): Promise<string> {
  const umi = createUmi(clusterApiUrl('devnet')).use(mplCore());

  const asset = generateSigner(umi);
  const umiAuth = fromWeb3JsKeypair(_auth);
  const authSigner = createSignerFromKeypair(umi, umiAuth);

  umi.use(keypairIdentity(authSigner));

  await create(umi, {
    asset,
    collection: { publicKey: COLLECTION },
    name: `Reconocimiento Hito ${hito}`,
    uri: 'https://arweave.net/placeholder',
    owner: publicKey(comprador),
    plugins: [
      {
        type: 'PermanentFreezeDelegate',
        frozen: true,
        authority: { type: 'None' },
      },
    ],
  }).sendAndConfirm(umi);

  return asset.publicKey;
}

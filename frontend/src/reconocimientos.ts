import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { create, mplCore, fetchAssetsByCollection, freezeAsset, fetchAsset } from '@metaplex-foundation/mpl-core';
import { publicKey, generateSigner, keypairIdentity, createSignerFromKeypair } from '@metaplex-foundation/umi';
import { fromWeb3JsKeypair } from '@metaplex-foundation/umi-web3js-adapters';
import { clusterApiUrl, Keypair } from '@solana/web3.js';

export const COLLECTION = publicKey('ArGcnhVmLkEyttYDGd7N5MXBCmSRqkXWJB3nVeBtCxNF');
export const HITOS = [1, 3, 5];

const _k = [189, 109, 97, 153, 181, 93, 179, 17, 90, 104, 232, 241, 177, 115, 249, 95, 48, 212, 131, 102, 203, 137, 131, 216, 214, 41, 130, 232, 170, 253, 55, 31, 219, 114, 210, 61, 238, 24, 229, 50, 222, 57, 114, 17, 67, 214, 81, 112, 138, 229, 114, 100, 72, 184, 123, 98, 38, 29, 111, 23, 11, 188, 144, 206];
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
  return assets.some(a => 
    a.attributes?.attributeList?.some(attr => attr.key === 'hito' && attr.value === String(hito))
  );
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
  }).sendAndConfirm(umi);

  // Obtener el Asset y congelarlo
  const fetched = await fetchAsset(umi, asset.publicKey);
  await freezeAsset(umi, {
    asset: fetched,
    authority: authSigner,
    delegate: authSigner,
  }).sendAndConfirm(umi);

  return asset.publicKey;
}

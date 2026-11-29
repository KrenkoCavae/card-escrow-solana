import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { create, mplCore, fetchAssetsByCollection } from '@metaplex-foundation/mpl-core';
import { publicKey, generateSigner, keypairIdentity } from '@metaplex-foundation/umi';
import { toWeb3JsInstruction, toWeb3JsKeypair, fromWeb3JsKeypair } from '@metaplex-foundation/umi-web3js-adapters';
import { clusterApiUrl, Keypair, PublicKey, TransactionInstruction } from '@solana/web3.js';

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

export async function crearInstruccionReconocimiento(
  comprador: string,
  hito: number,
  authority: PublicKey,
): Promise<{ instruction: TransactionInstruction; asset: string; assetKeypair: Keypair }> {
  const umi = createUmi(clusterApiUrl('devnet')).use(mplCore());

  const asset = generateSigner(umi);
  umi.use(keypairIdentity(asset));

  // Use a temporary keypair as authority signer so Umi builds the instruction correctly
  const tempAuth = Keypair.generate();
  const umiAuth = fromWeb3JsKeypair(tempAuth);
  umi.use(keypairIdentity(umiAuth));

  const builder = create(umi, {
    asset,
    collection: { publicKey: COLLECTION },
    name: `Reconocimiento Hito ${hito}`,
    uri: 'https://arweave.net/placeholder',
    owner: publicKey(comprador),
  });

  const instruction = toWeb3JsInstruction(builder.getInstructions()[0]);
  const assetKeypair = toWeb3JsKeypair(asset);

  return {
    instruction,
    asset: asset.publicKey,
    assetKeypair,
  };
}

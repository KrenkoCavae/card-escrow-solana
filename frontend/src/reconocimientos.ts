import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { create, mplCore, fetchAssetsByCollection } from '@metaplex-foundation/mpl-core';
import { publicKey, createNoopSigner, generateSigner, keypairIdentity, createSignerFromKeypair } from '@metaplex-foundation/umi';
import { toWeb3JsInstruction, toWeb3JsKeypair, fromWeb3JsKeypair } from '@metaplex-foundation/umi-web3js-adapters';
import { clusterApiUrl, Keypair, PublicKey, TransactionInstruction } from '@solana/web3.js';

export const COLLECTION = publicKey('En7e82HvDzSpnt8PDG3XTrknHwCvUfN6ZNJTET2rEVod');
export const HITOS = [1, 3, 5];

export async function hitoYaEmitido(comprador: string, hito: number): Promise<boolean> {
  const umi = createUmi(clusterApiUrl('devnet')).use(mplCore());
  try {
    const assets = await fetchAssetsByCollection(umi, COLLECTION);
    return assets.some(a => 
      a.owner === comprador && 
      a.attributes?.attributeList?.some(attr => attr.key === 'hito' && attr.value === String(hito))
    );
  } catch {
    return false;
  }
}

export async function crearInstruccionReconocimiento(
  comprador: string,
  hito: number,
  authority: PublicKey,
): Promise<{ instruction: TransactionInstruction; asset: string; assetKeypair: Keypair }> {
  const umi = createUmi(clusterApiUrl('devnet')).use(mplCore());

  const asset = generateSigner(umi);
  umi.use(keypairIdentity(asset));

  // Authority as noop signer (will be replaced by wallet signature)
  const authoritySigner = createNoopSigner(publicKey(authority.toBase58()));

  const builder = create(umi, {
    asset,
    collection: { publicKey: COLLECTION },
    name: `Reconocimiento Hito ${hito}`,
    uri: 'https://arweave.net/placeholder',
    owner: publicKey(comprador),
    authority: authoritySigner,
    payer: authoritySigner, // force payer to be the clean wallet
    plugins: [
      {
        type: 'Attributes',
        attributeList: [
          { key: 'hito', value: String(hito) },
          { key: 'comprador', value: comprador },
          { key: 'programa', value: 'Card Escrow' },
        ],
      },
      {
        type: 'PermanentFreezeDelegate',
        frozen: true,
        authority: { type: 'UpdateAuthority' },
      },
    ],
  });

  const instruction = toWeb3JsInstruction(builder.getInstructions()[0]);
  const assetKeypair = toWeb3JsKeypair(asset);

  return {
    instruction,
    asset: asset.publicKey,
    assetKeypair,
  };
}

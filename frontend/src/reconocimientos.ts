import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { create, mplCore, fetchAssetsByCollection } from '@metaplex-foundation/mpl-core';
import { publicKey, createNoopSigner, keypairIdentity } from '@metaplex-foundation/umi';
import { toWeb3JsInstruction, fromWeb3JsKeypair } from '@metaplex-foundation/umi-web3js-adapters';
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
  const assetKeypair = Keypair.generate();
  const umi = createUmi(clusterApiUrl('devnet')).use(mplCore());
  const umiKeypair = fromWeb3JsKeypair(assetKeypair);
  umi.use(keypairIdentity(umiKeypair));

  const authoritySigner = createNoopSigner(publicKey(authority.toBase58()));

  const builder = create(umi, {
    asset: umiKeypair,
    collection: { publicKey: COLLECTION },
    name: `Reconocimiento Hito ${hito}`,
    uri: 'https://arweave.net/placeholder',
    owner: publicKey(comprador),
    authority: authoritySigner,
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

  const ix = toWeb3JsInstruction(builder.getInstructions()[0]);

  return { instruction: ix, asset: assetKeypair.publicKey.toBase58(), assetKeypair };
}

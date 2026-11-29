import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { create, mplCore } from '@metaplex-foundation/mpl-core';
import { publicKey, generateSigner, keypairIdentity, createSignerFromKeypair } from '@metaplex-foundation/umi';
import { toWeb3JsInstruction, toWeb3JsKeypair, fromWeb3JsKeypair } from '@metaplex-foundation/umi-web3js-adapters';
import { clusterApiUrl, Keypair, PublicKey, TransactionInstruction } from '@solana/web3.js';

export const COLLECTION = publicKey('En7e82HvDzSpnt8PDG3XTrknHwCvUfN6ZNJTET2rEVod');
export const HITOS = [1, 3, 5];

export async function crearInstruccionReconocimiento(
  comprador: string,
  hito: number,
  authority: PublicKey,
): Promise<{ instruction: TransactionInstruction; asset: string; assetKeypair: Keypair }> {
  const umi = createUmi(clusterApiUrl('devnet')).use(mplCore());

  const asset = generateSigner(umi);
  umi.use(keypairIdentity(asset));

  // Convert authority to a proper Umi signer
  const authorityKeypair = Keypair.generate(); // temporary, will be replaced by wallet
  const umiAuthority = fromWeb3JsKeypair(authorityKeypair);
  const authoritySigner = createSignerFromKeypair(umi, umiAuthority);

  const builder = create(umi, {
    asset,
    name: `Reconocimiento Hito ${hito}`,
    uri: 'https://arweave.net/placeholder',
    owner: publicKey(comprador),
    authority: authoritySigner,
    payer: authoritySigner,
  });

  const instruction = toWeb3JsInstruction(builder.getInstructions()[0]);
  const assetKeypair = toWeb3JsKeypair(asset);

  return {
    instruction,
    asset: asset.publicKey,
    assetKeypair,
  };
}

export async function hitoYaEmitido(): Promise<boolean> {
  return false;
}

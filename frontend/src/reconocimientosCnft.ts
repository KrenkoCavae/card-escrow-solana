import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { mplBubblegum, mintV2 } from '@metaplex-foundation/mpl-bubblegum';
import { publicKey, some } from '@metaplex-foundation/umi';
import { walletAdapterIdentity } from '@metaplex-foundation/umi-signer-wallet-adapters';
import { toWeb3JsInstruction } from '@metaplex-foundation/umi-web3js-adapters';
import { TransactionInstruction } from '@solana/web3.js';
import { CNFT_TREE } from './chain';

const COLLECTION = publicKey('En7e82HvDzSpnt8PDG3XTrknHwCvUfN6ZNJTET2rEVod');

export async function crearCnftReconocimiento(
  wallet: any,
  leafOwner: string,
  hito: number,
): Promise<TransactionInstruction> {
  const umi = createUmi('https://api.devnet.solana.com')
    .use(mplBubblegum())
    .use(walletAdapterIdentity(wallet));

  const builder = mintV2(umi, {
    leafOwner: publicKey(leafOwner),
    merkleTree: publicKey(CNFT_TREE.toBase58()),
    coreCollection: COLLECTION,
    metadata: {
      name: `Reconocimiento Hito ${hito}`,
      uri: 'https://example.com/reconocimiento.json',
      sellerFeeBasisPoints: 0,
      collection: some(COLLECTION),
      creators: [],
    },
  });

  const ix = builder.getInstructions()[0];
  return toWeb3JsInstruction(ix);
}

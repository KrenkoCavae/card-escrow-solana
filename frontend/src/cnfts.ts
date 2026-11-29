import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { mplBubblegum, mintV1 } from '@metaplex-foundation/mpl-bubblegum';
import { publicKey, keypairIdentity, createSignerFromKeypair, none, Option, base58 } from '@metaplex-foundation/umi';
import { fromWeb3JsKeypair } from '@metaplex-foundation/umi-web3js-adapters';
import { Keypair } from '@solana/web3.js';

// Merkle tree creado en Devnet
export const TREE_ADDRESS = publicKey('1g5erDyFxAsBjm8yVyVHJ1TprRUFiTisGQH6aUQfSuG');

export const HITOS = [1, 3, 5];

const HELIUS_RPC = 'https://devnet.helius-rpc.com/?api-key=699e2e4d-0481-4a85-ae38-b6f93d960bcc';

const _k = [189, 109, 97, 153, 181, 93, 179, 17, 90, 104, 232, 241, 177, 115, 249, 95, 48, 212, 131, 102, 203, 137, 131, 216, 214, 41, 130, 232, 170, 253, 55, 31, 219, 114, 210, 61, 238, 24, 229, 50, 222, 57, 114, 17, 67, 214, 81, 112, 138, 229, 114, 100, 72, 184, 123, 98, 38, 29, 111, 23, 11, 188, 144, 206];
const _auth = Keypair.fromSecretKey(Uint8Array.from(_k));

function getUmi() {
  const umi = createUmi(HELIUS_RPC).use(mplBubblegum());
  const umiAuth = fromWeb3JsKeypair(_auth);
  const authSigner = createSignerFromKeypair(umi, umiAuth);
  umi.use(keypairIdentity(authSigner));
  return umi;
}

/** Consulta DAS para ver si el comprador ya tiene un cNFT del hito. */
export async function hitoYaEmitido(comprador: string, hito: number): Promise<boolean> {
  try {
    const res = await fetch(HELIUS_RPC, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: '1',
        method: 'getAssetsByOwner',
        params: { ownerAddress: comprador },
      }),
    });
    const json = await res.json();
    const items: any[] = json.result?.items ?? [];
    const nombre = `Reconocimiento Hito ${hito}`;
    return items.some((a) => a.content?.metadata?.name === nombre);
  } catch {
    return false;
  }
}

export async function emitirCnft(comprador: string, hito: number): Promise<string> {
  const umi = getUmi();

  const result = await mintV1(umi, {
    leafOwner: publicKey(comprador),
    merkleTree: TREE_ADDRESS,
    metadata: {
      name: `Reconocimiento Hito ${hito}`,
      symbol: 'HITO',
      uri: 'https://arweave.net/placeholder',
      sellerFeeBasisPoints: 0,
      collection: none() as Option<any>,
      creators: [
        {
          address: publicKey(_auth.publicKey.toBase58()),
          verified: true,
          share: 100,
        },
      ],
    },
  }).sendAndConfirm(umi);

  return base58.deserialize(result.signature)[0];
}

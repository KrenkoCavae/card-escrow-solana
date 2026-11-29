import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { createTree, mplBubblegum } from '@metaplex-foundation/mpl-bubblegum';
import { generateSigner, keypairIdentity, createSignerFromKeypair } from '@metaplex-foundation/umi';
import { fromWeb3JsKeypair } from '@metaplex-foundation/umi-web3js-adapters';
import { Keypair } from '@solana/web3.js';

const _k = [189, 109, 97, 153, 181, 93, 179, 17, 90, 104, 232, 241, 177, 115, 249, 95, 48, 212, 131, 102, 203, 137, 131, 216, 214, 41, 130, 232, 170, 253, 55, 31, 219, 114, 210, 61, 238, 24, 229, 50, 222, 57, 114, 17, 67, 214, 81, 112, 138, 229, 114, 100, 72, 184, 123, 98, 38, 29, 111, 23, 11, 188, 144, 206];
const auth = Keypair.fromSecretKey(Uint8Array.from(_k));

async function main() {
  const umi = createUmi('https://devnet.helius-rpc.com/?api-key=699e2e4d-0481-4a85-ae38-b6f93d960bcc').use(mplBubblegum());
  const umiAuth = fromWeb3JsKeypair(auth);
  const authSigner = createSignerFromKeypair(umi, umiAuth);
  umi.use(keypairIdentity(authSigner));

  const merkleTree = generateSigner(umi);

  console.log('Creando Merkle tree con wallet:', auth.publicKey.toBase58());

  const builder = await createTree(umi, {
    merkleTree,
    maxDepth: 14,
    maxBufferSize: 64,
    canopyDepth: 0,
  });

  await builder.sendAndConfirm(umi);

  console.log('\nMerkle tree creado:');
  console.log(merkleTree.publicKey);
  console.log('\nCopia esta dirección y pégala en frontend/src/cnfts.ts (TREE_ADDRESS)');
}

main().catch(console.error);

import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { createCollection, mplCore } from '@metaplex-foundation/mpl-core';
import { generateSigner, keypairIdentity } from '@metaplex-foundation/umi';
import { Keypair } from '@solana/web3.js';
import { readFileSync } from 'fs';

async function main() {
  const secret = JSON.parse(readFileSync('./id.json', 'utf8'));
  const keypair = Keypair.fromSecretKey(Uint8Array.from(secret));

  const umi = createUmi('https://api.devnet.solana.com').use(mplCore());
  umi.use(keypairIdentity(umi.eddsa.createKeypairFromSecretKey(keypair.secretKey)));

  const collection = generateSigner(umi);

  await createCollection(umi, {
    collection,
    name: 'Reconocimientos Card Escrow',
    uri: 'https://arweave.net/placeholder',
  }).sendAndConfirm(umi);

  console.log('Nueva colección creada:', collection.publicKey);
  console.log('Actualiza COLLECTION en reconocimientos.ts con esta dirección.');
}

main().catch(console.error);

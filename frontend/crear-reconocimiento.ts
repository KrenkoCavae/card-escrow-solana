import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { create, mplCore } from '@metaplex-foundation/mpl-core';
import { generateSigner, keypairIdentity, publicKey } from '@metaplex-foundation/umi';
import { Keypair } from '@solana/web3.js';
import { readFileSync } from 'fs';

async function main() {
  const secret = JSON.parse(readFileSync('./id.json', 'utf8'));
  const keypair = Keypair.fromSecretKey(Uint8Array.from(secret));

  const umi = createUmi('https://api.devnet.solana.com').use(mplCore());
  umi.use(keypairIdentity(umi.eddsa.createKeypairFromSecretKey(keypair.secretKey)));

  const asset = generateSigner(umi);

  await create(umi, {
    asset,
    name: 'Reconocimiento Hito 1',
    uri: 'https://arweave.net/placeholder',
    owner: publicKey('6aUL6YvZeHZwwLbyKjfWczkUhbewxxb1zwGqcssHpRcg'), // comprador de ejemplo
  }).sendAndConfirm(umi);

  console.log('Asset creado:', asset.publicKey);
}

main().catch(console.error);

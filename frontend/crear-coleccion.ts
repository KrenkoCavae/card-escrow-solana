import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { createCollection, mplCore } from '@metaplex-foundation/mpl-core';
import { generateSigner, keypairIdentity, percentAmount } from '@metaplex-foundation/umi';
import { clusterApiUrl } from '@solana/web3.js';
import bs58 from 'bs58';

// Pega aquí la private key de 48c76... en formato base58 (la exportas desde Solflare)
const PRIVATE_KEY_BASE58 = process.env.AUTHORITY_PRIVATE_KEY || '';

if (!PRIVATE_KEY_BASE58) {
  console.error('Falta AUTHORITY_PRIVATE_KEY');
  process.exit(1);
}

async function main() {
  const umi = createUmi(clusterApiUrl('devnet')).use(mplCore());

  const secret = bs58.decode(PRIVATE_KEY_BASE58);
  const keypair = umi.eddsa.createKeypairFromSecretKey(secret);
  umi.use(keypairIdentity(keypair));

  const collection = generateSigner(umi);

  await createCollection(umi, {
    collection,
    name: 'Reconocimientos Card Escrow',
    uri: 'https://arweave.net/placeholder', // se puede actualizar después
    sellerFeeBasisPoints: percentAmount(0),
  }).sendAndConfirm(umi);

  console.log('\nColección creada:');
  console.log(collection.publicKey);
  console.log('\nGuarda esta dirección. La usaremos en el frontend.');
}

main().catch(console.error);

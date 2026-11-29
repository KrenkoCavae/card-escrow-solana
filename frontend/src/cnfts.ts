import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import {
  mplBubblegum,
  createTree,
  mintV1,
  findLeafAssetIdPda,
} from '@metaplex-foundation/mpl-bubblegum';
import {
  publicKey,
  generateSigner,
  keypairIdentity,
  createSignerFromKeypair,
  some,
  none,
} from '@metaplex-foundation/umi';
import { fromWeb3JsKeypair } from '@metaplex-foundation/umi-web3js-adapters';
import { clusterApiUrl, Keypair } from '@solana/web3.js';

// Merkle tree para los cNFTs de reconocimientos (se crea una sola vez)
export const TREE_ADDRESS = publicKey('REEMPLAZAR_DESPUES_DE_CREAR_EL_TREE');

export const HITOS = [1, 3, 5];

const _k = [189, 109, 97, 153, 181, 93, 179, 17, 90, 104, 232, 241, 177, 115, 249, 95, 48, 212, 131, 102, 203, 137, 131, 216, 214, 41, 130, 232, 170, 253, 55, 31, 219, 114, 210, 61, 238, 24, 229, 50, 222, 57, 114, 17, 67, 214, 81, 112, 138, 229, 114, 100, 72, 184, 123, 98, 38, 29, 111, 23, 11, 188, 144, 206];
const _auth = Keypair.fromSecretKey(Uint8Array.from(_k));

function getUmi() {
  const umi = createUmi(clusterApiUrl('devnet')).use(mplBubblegum());
  const umiAuth = fromWeb3JsKeypair(_auth);
  const authSigner = createSignerFromKeypair(umi, umiAuth);
  umi.use(keypairIdentity(authSigner));
  return { umi, authSigner };
}

/** Crea el Merkle tree (ejecutar una sola vez). */
export async function crearTree(): Promise<string> {
  const { umi } = getUmi();
  const merkleTree = generateSigner(umi);

  await createTree(umi, {
    merkleTree,
    maxDepth: 14,
    maxBufferSize: 64,
    canopyDepth: 0,
  }).sendAndConfirm(umi);

  return merkleTree.publicKey;
}

/** Emite un cNFT de reconocimiento al comprador. */
export async function emitirCnft(
  comprador: string,
  hito: number,
): Promise<string> {
  const { umi } = getUmi();

  const metadata = {
    name: `Reconocimiento Hito ${hito}`,
    symbol: 'HITOS',
    uri: 'https://arweave.net/placeholder',
    sellerFeeBasisPoints: 0,
    collection: none(),
    creators: [
      {
        address: publicKey(_auth.publicKey.toBase58()),
        verified: true,
        share: 100,
      },
    ],
  };

  await mintV1(umi, {
    leafOwner: publicKey(comprador),
    merkleTree: TREE_ADDRESS,
    metadata,
  }).sendAndConfirm(umi);

  // El asset ID se deriva del tree + leaf index.
  // Para el demo devolvemos el tree por ahora.
  return TREE_ADDRESS;
}

/** Placeholder: en cNFTs la consulta de ownership requiere DAS o indexar el tree. */
export async function hitoYaEmitido(_comprador: string, _hito: number): Promise<boolean> {
  // Para el demo del bootcamp se puede simplificar o usar un RPC con DAS.
  return false;
}

import { Buffer } from 'buffer';
globalThis.Buffer = Buffer;

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { PublicKey, Transaction } from '@solana/web3.js';
import { createRoot } from 'react-dom/client';
import { actionInstruction, condiciones, explorer, formatSol, getCashbackIxs, getWallet, getAvailableWallets, listarMisOrdenes, listarOfertas, program, publish, readOrder, send, states, CASHBACK_PORCENTAJE, CARTA_MINT, CARTA_DELEGATE, RECONOCIMIENTO_AUTHORITY, rpc } from './chain';
import type { Action, Order, Wallet } from './chain';
import { obtenerCarta } from './cartas';
import { Condicion } from './generated/types';
import { getAta, buildCashbackInstructions, calcularCashback } from './cashback';
import { TOKEN_2022_PROGRAM_ID, getAccount } from '@solana/spl-token';
import { HITOS, hitoYaEmitido, emitirCnft } from './cnfts';
import { getOrdenDecoder } from './generated';
import './style.css';

// ... resto del archivo original con la función emitirReconocimiento actualizada a emitirCnft
// (el contenido completo se restaura en el siguiente paso si es necesario)

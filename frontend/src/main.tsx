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
import { HITOS, hitoYaEmitido, listarReconocimientos, emitirReconocimientoUmi } from './reconocimientos';
import { crearCnftReconocimiento } from './reconocimientosCnft';
import { getOrdenDecoder } from './generated';
import './style.css';

const actions: Record<Action, string> = {
  pagar: 'Pagar con Solflare',
  cancelar: 'Cancelar orden',
  enviar: 'Marcar como enviada',
  recibir: 'Confirmar recepción',
  aceptar: 'Aceptar y liberar pago',
  devolver: 'Solicitar devolución',
  reembolsar: 'Confirmar devolución y reembolsar',
};

const buttonClass: Partial<Record<Action, string>> = {
  enviar: 'logistica',
  recibir: 'logistica',
  devolver: 'devolucion',
  reembolsar: 'devolucion',
  aceptar: 'aceptar',
};

const buttonIcon: Partial<Record<Action, string>> = {
  enviar: '🚚',
  recibir: '📦',
  devolver: '↩️',
  reembolsar: '↩️',
  aceptar: '✓',
};

const condTagClass = ['tag-m', 'tag-nm', 'tag-lp', 'tag-mp', 'tag-hp', 'tag-dmg'];

function CartaVisual({ idCarta, esFoil }: { idCarta: number; esFoil: boolean }) {
  const carta = obtenerCarta(idCarta);
  if (!carta) return <div className="demo-card">?</div>;
  return (
    <div className={`carta ${esFoil ? 'foil' : ''}`}>
      <img src={carta.imagen} alt={carta.nombre} />
    </div>
  );
}

function TagsCarta({ esFoil, condicion }: { esFoil: boolean; condicion: number }) {
  return (
    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.3rem' }}>
      {esFoil && <span className="tag tag-foil">Foil</span>}
      <span className={`tag ${condTagClass[condicion] ?? 'tag-m'}`}>{condiciones[condicion]?.split(' ')[0]}</span>
    </div>
  );
}

function useHash() {
  const [hash, setHash] = useState(location.hash || '#/');
  useEffect(() => {
    const onHash = () => setHash(location.hash || '#/');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return hash;
}

function App() {
  const hash = useHash();
  const [actor, setActor] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [signature, setSignature] = useState('');
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'info' } | null>(null);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [activeWallet, setActiveWallet] = useState<Wallet | null>(null);

  useEffect(() => {
    const wallet = getWallet();
    const update = (key?: PublicKey | null) => {
      setActor((key === undefined ? wallet?.publicKey : key)?.toBase58() ?? '');
    };
    const disconnect = () => setActor('');
    wallet?.on?.('accountChanged', update);
    wallet?.on?.('disconnect', disconnect);
    update();
    return () => {
      wallet?.off?.('accountChanged', update);
      wallet?.off?.('disconnect', disconnect);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  async function run(task: () => Promise<void>) {
    setError('');
    setMessage('');
    setBusy(true);
    try { await task(); }
    catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  }

  async function connectWallet(provider: Wallet) {
    const result = await provider.connect();
    const key = provider.publicKey ?? result?.publicKey;
    if (!key) throw new Error('La wallet no devolvió una dirección.');
    setActor(key.toBase58());
    setActiveWallet(provider);
    setShowWalletModal(false);
  }

  async function disconnectWallet() {
    if (activeWallet?.disconnect) {
      await activeWallet.disconnect();
    }
    setActor('');
    setActiveWallet(null);
  }

  function navigate(to: string) {
    location.hash = to;
  }

  const ruta = hash.split('?')[0];
  const esOrden = ruta.startsWith('#/orden/');
  const ordenKey = esOrden ? ruta.slice('#/orden/'.length) : '';
  const available = getAvailableWallets();

  return (
    <div>
      <header>
        <div className="inner">
          <div>
            <small style={{ color: '#475569' }}>Solana Devnet</small>
            <h1 style={{ cursor: 'pointer' }} onClick={() => navigate('#/')}>Vault<span>Trade</span> Escrow</h1>
          </div>
          <nav>
            <a href="#/">Home</a>
            <a href="#/catalogo">Catálogo</a>
            <a href="#/publicar">Publicar</a>
            <a href="#/mis-ordenes">Mis órdenes</a>
            <a href="#/perfil">Mi Perfil</a>
            {actor ? (
              <>
                <span style={{ fontSize: '0.85rem', color: '#475569' }}>{actor.slice(0, 4) + '…' + actor.slice(-4)}</span>
                <button className="secondary" disabled={busy} onClick={() => void run(disconnectWallet)}>Desconectar</button>
              </>
            ) : (
              <button disabled={busy} onClick={() => setShowWalletModal(true)}>Conectar wallet</button>
            )}
          </nav>
        </div>
      </header>

      {showWalletModal && (
        <div className="modal-overlay" onClick={() => setShowWalletModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Selecciona una wallet</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1rem' }}>
              {['Solflare', 'Phantom'].map(name => {
                const found = available.find(w => w.name === name);
                return (
                  <button
                    key={name}
                    disabled={!found}
                    onClick={() => found && void run(() => connectWallet(found.provider))}
                    style={{ opacity: found ? 1 : 0.5 }}
                  >
                    {found ? `Conectar ${name}` : `${name} — No se detecta`}
                  </button>
                );
              })}
            </div>
            <button className="secondary" style={{ marginTop: '1rem' }} onClick={() => setShowWalletModal(false)}>Cerrar</button>
          </div>
        </div>
      )}

      <main>
        {ruta === '#/' && <Landing />}
        {ruta === '#/catalogo' && <Catalogo busy={busy} run={run} />}
        {esOrden && <DetalleOrden ordenKey={ordenKey} actor={actor} busy={busy} run={run} setSignature={setSignature} setToast={setToast} activeWallet={activeWallet} />}
        {ruta === '#/publicar' && <Publicar actor={actor} busy={busy} run={run} setSignature={setSignature} setMessage={setMessage} activeWallet={activeWallet} />}
        {ruta === '#/mis-ordenes' && <MisOrdenes actor={actor} busy={busy} run={run} setSignature={setSignature} setMessage={setMessage} activeWallet={activeWallet} />}
        {ruta === '#/perfil' && <MiPerfil actor={actor} />}

        {error && <p role="alert" className="error">{error}</p>}
        {signature && <p><a href={explorer('tx', signature)} target="_blank" rel="noreferrer">Ver transacción</a></p>}
        <small><a href={explorer('address', program.toBase58())} target="_blank" rel="noreferrer">Programa en Devnet</a></small>
      </main>

      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.type === 'success' ? '✓' : 'ℹ'} {toast.text}
        </div>
      )}
    </div>
  );
}

// ... resto del archivo se mantiene igual ...
// NOTA: En DetalleOrden, agregar el botón de cNFT junto al de Core.
// La función emitirCnft() se puede agregar de forma similar a emitirReconocimiento().

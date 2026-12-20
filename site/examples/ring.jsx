// Copy the <style> part from the Web tab into your CSS.
import { useState } from 'react';
import { WalletTeqon } from '@teqons/react';

const looks = [
  ['gel', 'Gel 3D'], ['line', 'Line'], ['mono', 'Mono'], ['solid', 'Solid'], ['duo', 'Duo'],
  ['duo-outline', 'Duo outline'], ['sticker', 'Sticker'], ['sticker-duo', 'Sticker duo'], ['aurora', 'Aurora'], ['frost', 'Frost'],
];

export default function StyleRing() {
  const [{ on, turn }, setRing] = useState({ on: 0, turn: 0 });
  const [look, name] = looks[on];

  const pick = (i) => setRing((r) => ({
    on: i,
    turn: r.turn + (((-i * 36 - r.turn + 180) % 360) + 360) % 360 - 180, // the short way round
  }));

  return (
    <div className="ring" style={{ '--turn': `${turn}deg` }}>
      <div className="middle">
        <span className="icon" key={look}><WalletTeqon variant={look} size={104} /></span>
        {name}
      </div>
      {looks.map(([look, name], i) => (
        <button key={look} style={{ '--i': i }} className={i === on ? 'on' : ''} aria-label={name} onClick={() => pick(i)}>
          <WalletTeqon variant={look} size={28} />
        </button>
      ))}
    </div>
  );
}

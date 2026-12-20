// Copy the <style> part from the Web tab into your CSS.
import { useState } from 'react';
import { BellTeqon, HomeTeqon, SearchTeqon, UserTeqon } from '@teqons/react';

const items = [[HomeTeqon, 'Home'], [SearchTeqon, 'Search'], [BellTeqon, 'News'], [UserTeqon, 'Me']];

export default function Menu() {
  const [on, setOn] = useState(0);

  return (
    <nav className="menu" style={{ '--on': on }}>
      <i className="glide" />
      {items.map(([Icon, name], i) => (
        <button key={name} className={i === on ? 'on' : ''} onClick={() => setOn(i)}>
          {/* Quiet when off, colourful when on */}
          <span className="icon">
            <Icon size={28} variant={i === on ? 'aurora' : 'mono'} primary={i === on ? '#6a4df5' : '#5f6e84'} secondary="#e8476a" />
          </span>
          {name}
        </button>
      ))}
    </nav>
  );
}

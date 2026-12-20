// Copy the <style> part from the Web tab into your CSS.
import { useState } from 'react';
import { BellTeqon, HeartTeqon, StarTeqon } from '@teqons/react';

function Switch({ icon: Icon, colour, label }) {
  const [on, setOn] = useState(false);
  return (
    <button className={on ? 'on' : ''} style={{ '--colour': colour }} aria-label={label} aria-pressed={on} onClick={() => setOn(!on)}>
      {/* An outline when off, shiny when on */}
      <span className="icon">
        <Icon size={46} variant={on ? 'gel' : 'mono'} primary={on ? colour : '#0b1526'} secondary={colour} />
      </span>
    </button>
  );
}

export default function Switches() {
  return (
    <div className="switches">
      <Switch icon={HeartTeqon} colour="#e8476a" label="Like" />
      <Switch icon={StarTeqon} colour="#f5a623" label="Favourite" />
      <Switch icon={BellTeqon} colour="#6a4df5" label="Remind me" />
    </div>
  );
}

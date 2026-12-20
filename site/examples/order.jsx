// Copy the <style> part from the Web tab into your CSS.
import { useEffect, useState } from 'react';
import { FireTeqon, ReceiptTeqon, TruckTeqon, WalletTeqon } from '@teqons/react';

const stops = [
  [ReceiptTeqon, 'Order received', 'We have told the kitchen'],
  [FireTeqon, 'Being cooked', 'About 10 minutes left'],
  [TruckTeqon, 'On the road', 'You can watch the rider here'],
];

export default function Order() {
  const [passed, setPassed] = useState(null); // null: not paid yet

  useEffect(() => {
    if (passed === null || passed === 3) return;
    const clock = setTimeout(() => setPassed(passed + 1), 1000);
    return () => clearTimeout(clock);
  }, [passed]);

  return (
    <div className="order">
      {stops.map(([Icon, title, note], i) => {
        const done = i < passed;
        return (
          <div className={done ? 'stop done' : 'stop'} key={title}>
            <span className="icon"><Icon variant={done ? 'aurora' : 'line'} tile size={52} primary="#6a4df5" secondary="#ff7a5c" /></span>
            <span><b>{title}</b><small>{note}</small></span>
            {i < 2 && <i className="line" />}
          </div>
        );
      })}
      <button className="pay" onClick={() => setPassed(0)}>
        <WalletTeqon primary="#ffffff" secondary="#38b6ff" /> Pay now
      </button>
    </div>
  );
}

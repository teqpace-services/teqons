// Copy the <style> part from the Web tab into your CSS.
import { useState } from 'react';
import { BurgerTeqon, CakeTeqon, CartTeqon, JollofRiceTeqon, PizzaTeqon } from '@teqons/react';

const dishes = [[JollofRiceTeqon, 'Rice'], [PizzaTeqon, 'Pizza'], [BurgerTeqon, 'Burger'], [CakeTeqon, 'Cake']];

export default function Basket() {
  const [items, setItems] = useState(0);
  const [tapped, setTapped] = useState(null);

  const add = (name) => {
    setItems((n) => n + 1);
    setTapped(name);
    setTimeout(() => setTapped(null), 110);
  };

  return (
    <div className="shop">
      <div className="dishes">
        {dishes.map(([Icon, name]) => (
          <button key={name} className={tapped === name ? 'tapped' : ''} onClick={() => add(name)}>
            <Icon variant="sticker" size={64} /><br />{name}
          </button>
        ))}
      </div>
      {/* A new key makes the bump play again */}
      <div className={items ? 'basket bump' : 'basket'} key={items}>
        <CartTeqon variant="gel" size={96} primary="#6a4df5" secondary="#ff7a5c" />
        <span className="count">{items}</span>
      </div>
    </div>
  );
}

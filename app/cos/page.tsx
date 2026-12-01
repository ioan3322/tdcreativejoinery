"use client";

import Link from "next/link";
import { formatPrice } from "@/lib/data";
import { useCart } from "@/lib/store";
import styles from "./cart.module.css";

export default function Cart() {
  const { items, remove, setQuantity } = useCart();
  const total = items.reduce((sum, item) => sum + (item.price ?? 0) * item.quantity, 0);

  return (
    <main className="container page-space">
      <h1 className="page-title">Coșul <em>tău.</em></h1>
      {items.length === 0 ? (
        <div className={styles.empty}>
          <p>Coșul tău este gol.</p>
          <Link className="btn dark" href="/magazin">Explorează magazinul <span aria-hidden="true">→</span></Link>
        </div>
      ) : (
        <div className={styles.layout}>
          <ul className={styles.items}>
            {items.map((item) => (
              <li key={item.id}>
                <img src={item.image} alt="" width={100} height={100} />
                <div>
                  <Link href={`/magazin/${encodeURIComponent(item.id)}`}><strong>{item.name}</strong></Link>
                  <p>{item.price === null ? "La ofertă" : formatPrice(item.price)}</p>
                  <div className={styles.quantity}>
                    <button type="button" disabled={item.quantity <= 1} aria-label={`Scade cantitatea pentru ${item.name}`}
                      onClick={() => setQuantity(item.id, item.quantity - 1)}>−</button>
                    <span>{item.quantity}</span>
                    <button type="button" aria-label={`Crește cantitatea pentru ${item.name}`}
                      onClick={() => setQuantity(item.id, item.quantity + 1)}>+</button>
                  </div>
                </div>
                <button type="button" className={styles.remove} onClick={() => remove(item.id)} aria-label={`Șterge ${item.name} din coș`}>Șterge</button>
              </li>
            ))}
          </ul>
          <aside className={styles.summary}>
            <h2>Sumar</h2>
            <div className={styles.subtotal}><span>Subtotal</span><strong>{formatPrice(total)}</strong></div>
            <p>Confirmăm costul livrării odată cu oferta.</p>
            <Link href="/solicita-oferta" className="btn dark">Solicită o ofertă <span aria-hidden="true">↗</span></Link>
          </aside>
        </div>
      )}
    </main>
  );
}

import { Link } from 'react-router-dom';
import PageHero from './PageHero';

export default function Cart({ entries, onChangeQuantity }) {
    return <>
        <PageHero eyebrow="Cart" title="Your material selection."><p>Review your quantities and contact Recyclo to confirm availability.</p></PageHero>
        <section className="shell page-section">
            {entries.length ? <div className="cart-list">
                {entries.map(({ item, quantity }) => {
                    const id = item.id ?? item._id;
                    return <article className="cart-line" key={id}>
                        <img src={'/images/' + item.image} alt="" />
                        <div><h2>{item.name}</h2><p>₹{item.price} / {item.unit || 'kg'}</p></div>
                        <div className="cart-quantity" aria-label={item.name + ' quantity'}>
                            <button className="outline-green" aria-label={'Decrease ' + item.name} onClick={() => onChangeQuantity(item, -1)}>−</button>
                            <output>{quantity}</output>
                            <button className="outline-green" aria-label={'Increase ' + item.name} onClick={() => onChangeQuantity(item, 1)}>+</button>
                        </div>
                    </article>;
                })}
                <Link className="lime" to="/contact">Ask about this selection</Link>
            </div> : <div className="account-card"><h2>Your cart is empty</h2><Link className="lime" to="/#materials">Browse materials</Link></div>}
        </section>
    </>;
}

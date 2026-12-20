import { Link } from 'react-router-dom';
import Icon from '../common/Icon';

const questions = [
    ['What types of e-waste do you collect?', <>Share the laptops, desktops, phones, cables, and other electronics you have in the <Link to="/pickup">pickup form</Link>. We’ll confirm which items and quantities we can collect.</>],
    ['How can I sell my e-waste?', <>Use <Link to="/sell-waste">Sell Waste</Link> to request a valuation for scrap or <Link to="/sell#electronics-valuation">Sell Electronics</Link> for working or repairable devices.</>],
    ['Is my data safe?', <>Tell our team about your data-handling requirements before collection so they can confirm the available process and documentation.</>],
    ['Do you offer bulk collection for organizations?', <>Yes. Use the <Link to="/pickup?type=bulk">bulk pickup form</Link> or <Link to="/contact?topic=Collection+agreement">ask about recurring collections</Link>.</>],
    ['What happens to the e-waste after collection?', <>Equipment is assessed for reuse or material recovery. Learn more about <Link to="/process">our recycling process</Link>.</>],
    ['Can I buy recycled materials from Recyclo?', <>Browse the <Link to="/shop/raw-materials">recovered materials shop</Link> or <Link to="/businesses/bulk-order">request a bulk quote</Link>.</>],
];

export default function HomeFaq() {
    return <section className="home-faq" aria-labelledby="home-faq-title">
        <p className="home-reference-eyebrow">FAQ</p>
        <h2 id="home-faq-title" className="home-section-title">Frequently Asked Questions</h2>
        <div className="home-faq-list">{questions.map(([question, answer]) => (
            <details key={question} name="homepage-faq">
                <summary>{question}<Icon name="plus" size={17} /><span aria-hidden="true">−</span></summary>
                <div className="home-faq-answer"><p>{answer}</p></div>
            </details>
        ))}</div>
    </section>;
}

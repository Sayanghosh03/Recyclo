import Icon from './Icon';
import './order-progress.css';

const stages = [
    ['submitted', 'Order placed'],
    ['under_review', 'Processing'],
    ['confirmed', 'In transit'],
    ['completed', 'Delivered'],
];

export default function OrderProgress({ status }) {
    const current = stages.findIndex(([id]) => id === status);
    if (current < 0) return <p className="delivery-stopped"><Icon name="crossCircle" size={17} />
        {status === 'cancelled' ? 'Order cancelled' : 'Status unavailable'}</p>;

    return <ol className="delivery-steps" aria-label="Order progress">
        {stages.map(([id, label], index) => {
            const done = index < current || status === 'completed';
            return <li key={id} data-done={done} aria-current={current === index ? 'step' : undefined}>
                <span className="delivery-marker" aria-hidden="true">{done ? <Icon name="check" size={16} /> : index + 1}</span>
                <span>{label}</span>
                <span className="sr-only">{done ? 'Completed' : current === index ? 'Current' : 'Upcoming'}</span>
            </li>;
        })}
    </ol>;
}

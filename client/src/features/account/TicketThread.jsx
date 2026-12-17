import './ticket-thread.css';

export default function TicketThread({ replies }) {
    if (!replies?.length) return null;
    return <section className="ticket-thread" aria-label="Ticket conversation">
        {replies.map(({ sender, body, sentAt }, index) => <article key={index} data-sender={sender}>
            <strong>{sender === 'support' ? 'Recyclo Support' : 'Customer'}</strong>
            <time dateTime={sentAt}>{new Date(sentAt).toLocaleString('en-IN', {
                timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short',
            })}</time>
            <p>{body}</p>
        </article>)}
    </section>;
}

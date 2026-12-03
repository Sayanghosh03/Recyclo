import { useLocation, useSearchParams } from 'react-router-dom';
import RequestPage from '../features/waste-listings/RequestPage';

export default function Contact() {
    const [params] = useSearchParams();
    const { state, key } = useLocation();
    const topics = ['General support', 'Customer order', 'Material supply', 'Waste collection', 'Collection agreement', 'Partnership'];
    const topic = params.get('topic');
    const isOrder = topic === 'Customer order';
    const message = isOrder ? state?.orderSummary || '' : '';

    return <RequestPage key={key} eyebrow={isOrder ? 'Customer marketplace' : 'Contact us'}
        title={isOrder ? 'Request your order' : 'Get in touch with Recyclo'}
        description={isOrder ? 'Share your cart selection and any delivery details so we can confirm your order.' : 'Ask about material supply, business collections or marketplace support.'}
        endpoint="contact" submitLabel={isOrder ? 'Send order request' : 'Submit request'}>
        <label>Name<input name="name" autoComplete="name" required /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Topic<select key={topic} name="topic" defaultValue={topics.includes(topic) ? topic : topics[0]}>
            {topics.map(option => <option key={option}>{option}</option>)}
        </select></label>
        <label>Message<textarea name="message" rows={5} defaultValue={message} required /></label>
    </RequestPage>;
}

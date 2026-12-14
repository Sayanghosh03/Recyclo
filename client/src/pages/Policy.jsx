import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './policy.css';

const policies = {
    privacy: {
        title: 'Privacy Policy',
        sections: [
            {
                title: 'What Personal Information Do We Collect?',
                paragraphs: [
                    'We collect personal information that you choose to provide when you create an account, place an order, request a pickup, subscribe to updates, or contact Recyclo.',
                ],
                list: [
                    'Account information, including your name, email address, mobile number, and account type.',
                    'Address and transaction information needed to process orders and arrange pickups.',
                    'Messages and support requests submitted through our contact forms.',
                    'Newsletter subscription details and communication preferences.',
                    'Technical information such as browser type, device information, and basic usage activity.',
                ],
            },
            {
                title: 'How Do We Use Your Personal Information?',
                paragraphs: [
                    'We use the information we collect to operate Recyclo, provide requested services, and protect users and transactions.',
                ],
                list: [
                    'Create and manage customer and business accounts.',
                    'Process orders, payments, deliveries, waste collections, and pickup requests.',
                    'Respond to questions and provide customer support.',
                    'Send service notices, requested updates, offers, and sustainability news.',
                    'Prevent fraud, misuse, and unauthorized access.',
                    'Improve website functionality, reliability, and user experience.',
                    'Meet applicable legal, tax, accounting, and security obligations.',
                ],
            },
            {
                title: 'What About Cookies and Local Storage?',
                paragraphs: [
                    'Recyclo may use cookies and similar browser storage to remember preferences, maintain sign-in sessions, protect accounts, and understand how the website is used.',
                    'You can control cookies through your browser settings. Blocking some cookies may affect account access or prevent certain features from working correctly.',
                ],
            },
            {
                title: 'What Information Do We Share?',
                paragraphs: [
                    'We do not sell your personal information. We share only the information reasonably needed with service providers that support payments, hosting, authentication, delivery, storage, or customer communication.',
                    'We may also disclose information when required to comply with law, protect users, investigate misuse, or complete a transaction with appropriate safeguards.',
                ],
            },
            {
                title: 'How Do We Protect Your Information?',
                paragraphs: [
                    'We use reasonable administrative, technical, and organizational safeguards to protect personal information against loss, misuse, and unauthorized access.',
                    'No online system can guarantee complete security. Please use a strong password and share sensitive information only through secure and necessary transactions.',
                ],
            },
            {
                title: 'What Choices Do You Have?',
                paragraphs: [
                    'You can request access to, correction of, or deletion of your account information, subject to legal and transaction-record requirements.',
                ],
                list: [
                    'Review or update account information through your Recyclo account.',
                    'Unsubscribe from marketing emails using the available communication controls.',
                    'Contact Recyclo if you need help changing privacy or account preferences.',
                    'Retain only the information needed for valid records and operational purposes.',
                ],
            },
            {
                title: 'How Long Do We Retain Information?',
                paragraphs: [
                    'We retain personal information only as long as reasonably necessary to provide services, resolve disputes, maintain transaction records, prevent fraud, and meet legal requirements.',
                    'Where data is no longer required, we take reasonable steps to delete or de-identify it.',
                ],
            },
            {
                title: 'How Can You Contact Us?',
                paragraphs: [
                    'For questions about this Privacy Policy or requests concerning your personal information, contact Recyclo through the support contact form.',
                ],
            },
        ],
    },
    terms: {
        title: 'Terms of Use',
        sections: [
            {
                title: 'Acceptance of Terms',
                paragraphs: [
                    'By using Recyclo, creating an account, placing an order, selling materials, or requesting pickup services, you agree to these Terms of Use and the policies referenced on this page.',
                    'If you do not agree, do not use the website or submit a request. Recyclo may update these terms to reflect changes to services, legal requirements, or business operations.',
                ],
            },
            {
                title: 'Accounts and User Responsibility',
                paragraphs: [
                    'You are responsible for providing accurate account, contact, delivery, and billing information. Individual and business users must use the account type that accurately describes their relationship with Recyclo.',
                ],
                list: [
                    'Keep sign-in details confidential and notify Recyclo if unauthorized access is suspected.',
                    'Do not create misleading accounts or use another person’s information without permission.',
                    'Do not interfere with security controls, website operation, or other users.',
                    'Ensure that all materials, products, and information you submit are lawful and accurately described.',
                ],
            },
            {
                title: 'Orders, Payments, and Pricing',
                paragraphs: [
                    'Prices and availability may change before an order is confirmed. Recyclo may correct pricing errors, limit quantities, or cancel an order when required. Any final price, applicable tax, delivery charge, and payment status must be confirmed before the transaction is completed.',
                    'Payment authorization does not always mean that an order has been accepted. Recyclo reserves the right to verify identity, payment details, stock, and delivery eligibility.',
                ],
            },
            {
                title: 'Selling Materials and Waste',
                paragraphs: [
                    'Only use Recyclo services for materials that you are authorized to sell or transfer. Hazardous, restricted, damaged, counterfeit, stolen, or misrepresented items must not be submitted.',
                    'The final accepted material, quantity, weight, condition, and price are subject to inspection and confirmation by the Recyclo team at the time of acceptance.',
                ],
            },
            {
                title: 'Shipping, Delivery, and Pickup',
                paragraphs: [
                    'Delivery and pickup dates are estimates unless a specific confirmation is provided. Customers must ensure that the address, access route, contact number, and loading area are accurate and safe.',
                    'Recyclo may reschedule or decline a collection when conditions are unsafe, information is incomplete, the location is inaccessible, or the requested material is not accepted.',
                ],
            },
            {
                title: 'Returns and Cancellations',
                paragraphs: [
                    'Cancellation and return eligibility depends on the product type, service status, condition, and applicable transaction terms. Confirm cancellation, return, or refund requirements with Recyclo before a pickup or delivery is completed.',
                ],
            },
            {
                title: 'Acceptable Website Use',
                paragraphs: [
                    'You may not misuse the website by attempting unauthorized access, introducing malicious code, harvesting data, disrupting availability, bypassing controls, or using automated systems in a manner that harms Recyclo or other users.',
                ],
            },
            {
                title: 'Contact and Changes',
                paragraphs: [
                    'For questions about these Terms of Use, contact Recyclo through the support contact form. Continued use of Recyclo after an update means you accept the revised terms as presented on this page.',
                ],
            },
        ],
    },
    pickup: {
        title: 'Pickup Policy',
        sections: [
            {
                title: 'Pickup Confirmation',
                paragraphs: [
                    'A pickup is not confirmed until Recyclo verifies the requested material, location, availability, quantity, and applicable pricing. Confirmation may be delivered by phone, email, or an on-screen request status.',
                    'The final accepted material, weight, condition, and price may differ from the estimate after inspection.',
                ],
            },
            {
                title: 'Accepted Materials',
                paragraphs: [
                    'Recyclo accepts eligible recyclable and reusable materials according to the category selected in the pickup request. Material eligibility can vary by location and collection capacity.',
                ],
                list: [
                    'Provide an accurate category, approximate quantity, and condition.',
                    'Keep prohibited, hazardous, leaking, or contaminated items separate.',
                    'Do not include stolen, counterfeit, unknown, or unauthorized items.',
                    'Ask Recyclo to confirm eligibility before scheduling when you are unsure.',
                ],
            },
            {
                title: 'Preparing for Pickup',
                paragraphs: [
                    'Place accepted items in a safe, accessible location where the collection team can inspect and handle them. Remove personal belongings, sensitive documents, food residue, and loose debris before the team arrives.',
                ],
                list: [
                    'Provide a complete address and working contact number.',
                    'Include lift, parking, gate, security, or building-access instructions.',
                    'Keep aisles and loading areas clear and well lit.',
                    'Be available during the confirmed collection window.',
                ],
            },
            {
                title: 'Collection Time and Inspection',
                paragraphs: [
                    'Pickup slots are estimates and may move because of traffic, weather, capacity, or other operational conditions. Recyclo will make reasonable efforts to communicate changes.',
                    'The collection team may inspect the material before loading. Unsafe or significantly different material may be declined and returned to the customer.',
                ],
            },
            {
                title: 'Weight, Quantity, and Pricing',
                paragraphs: [
                    'Estimates entered during the request are used for scheduling and preliminary pricing only. Final quantity and payment are calculated from the measurement and condition confirmed during collection.',
                    'No payment or credit should be assumed until the final transaction is verified and accepted by Recyclo.',
                ],
            },
            {
                title: 'Rescheduling and Cancellation',
                paragraphs: [
                    'Contact Recyclo before the scheduled collection time if you need to change the address, quantity, material category, or appointment. Repeated missed pickups or incomplete preparations may require rescheduling.',
                ],
                list: [
                    'Cancellations are accepted before the team begins travel where possible.',
                    'A pickup may be rescheduled for unsafe or inaccessible locations.',
                    'Recyclo may cancel a request when material details are inaccurate or prohibited items are present.',
                ],
            },
            {
                title: 'Pickup Safety',
                paragraphs: [
                    'Customers must follow all safety instructions and must not require collection staff to handle unsafe equipment or enter hazardous areas. Recyclo may stop or refuse a pickup when conditions present a risk to people or property.',
                ],
            },
            {
                title: 'Pickup Questions',
                paragraphs: [
                    'For eligibility, rescheduling, cancellation, or collection questions, contact Recyclo through the support contact form and include your pickup reference if available.',
                ],
            },
        ],
    },
};

export default function Policy({ kind }) {
    const navigate = useNavigate();
    const dialogRef = useRef(null);
    const scrollRef = useRef(null);
    const [search, setSearch] = useState('');
    const policy = policies[kind] || policies.privacy;

    useEffect(() => {
        const dialog = dialogRef.current;
        const previousOverflow = document.body.style.overflow;
        dialog.showModal();
        document.body.style.overflow = 'hidden';
        return () => {
            if (dialog.open) dialog.close();
            document.body.style.overflow = previousOverflow;
        };
    }, []);

    useEffect(() => {
        setSearch('');
        scrollRef.current?.scrollTo({ top: 0 });
    }, [kind]);

    function closePolicy() {
        dialogRef.current?.close();
        navigate('/', { replace: true });
    }

    function backToTop() {
        scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }

    const visibleSections = policy.sections.filter(section => {
        if (typeof section === 'string') return true;
        const query = search.trim().toLowerCase();
        if (!query) return true;
        return [section.title, ...(section.paragraphs || []), ...(section.list || [])]
            .join(' ')
            .toLowerCase()
            .includes(query);
    });

    return <dialog ref={dialogRef} className={`policy-dialog policy-dialog-${kind}`} aria-labelledby="policy-title"
        onCancel={event => { event.preventDefault(); closePolicy(); }}
        onClick={event => { if (event.target === dialogRef.current) closePolicy(); }}>
        <article className="policy-dialog-content">
            <header className="policy-dialog-header">
                <nav className="policy-tabs" aria-label="Legal policies">
                    <button type="button" aria-current={kind === 'privacy' ? 'page' : undefined}
                        onClick={() => navigate('/privacy')}>Privacy Policy</button>
                    <button type="button" aria-current={kind === 'terms' ? 'page' : undefined}
                        onClick={() => navigate('/terms')}>Terms of Use</button>
                    <button type="button" aria-current={kind === 'pickup' ? 'page' : undefined}
                        onClick={() => navigate('/pickup-policy')}>Pickup Policy</button>
                </nav>
                <button type="button" className="policy-dialog-close" aria-label={`Close ${policy.title}`} onClick={closePolicy}>×</button>
            </header>
            <div className="policy-dialog-scroll" ref={scrollRef}>
                <div className="policy-dialog-document">
                    <label className="policy-search">
                        <span>Find more information</span>
                        <input type="search" value={search} onChange={event => setSearch(event.target.value)}
                            placeholder="Search this policy" aria-label="Search this policy" />
                    </label>
                    <nav className="policy-breadcrumb" aria-label="Breadcrumb">
                        <span>Privacy and Security</span>
                        <span aria-hidden="true">›</span>
                        <span>Legal Policies</span>
                    </nav>
                    <h1 id="policy-title" className="policy-document-title">{policy.title}</h1>
                    <p className="policy-disclaimer"><strong>Notice:</strong> Please review this policy before using Recyclo. This notice explains how we collect, use, and protect personal information.</p>
                    <p className="policy-updated">Last updated: December 14, 2026. For previous versions or policy questions, <button type="button" onClick={() => navigate('/contact')}>contact Recyclo</button>.</p>

                    <nav className="policy-contents" aria-label="Policy contents">
                        {policy.sections.map(section => <a key={section.title} href={`#policy-${section.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`}>
                            {section.title}
                        </a>)}
                    </nav>

                    {visibleSections.map(section => {
                        if (typeof section === 'string') return null;
                        const id = `policy-${section.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
                        return <section className="policy-dialog-section" id={id} key={section.title}>
                            <h2>{section.title}</h2>
                            {section.paragraphs?.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                            {section.list && <ul>{section.list.map(item => <li key={item}>{item}</li>)}</ul>}
                            <button type="button" className="policy-back-to-top" onClick={backToTop}>Back to Top</button>
                        </section>;
                    })}

                    {visibleSections.length === 0 && <p className="policy-no-results" role="status">No information matches “{search}”.</p>}

                    <button type="button" className="policy-dialog-action" onClick={() => navigate('/contact')}>Contact Recyclo</button>
                </div>
            </div>
        </article>
    </dialog>;
}

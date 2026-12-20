import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';
import './secure-data-destruction.css';

const handlingSteps = [
    {
        icon: 'truck',
        title: 'Secure Collection',
        text: 'Equipment is collected under a planned schedule and documented chain of custody.',
    },
    {
        icon: 'search',
        title: 'Asset Identification',
        text: 'Data-bearing devices, quantities and required outcomes are identified before processing.',
    },
    {
        icon: 'lock',
        title: 'Verified Destruction',
        text: 'Approved methods are used to make stored data unrecoverable, where required by the agreement.',
    },
    {
        icon: 'file',
        title: 'Service Records',
        text: 'Available records and certificates can be discussed and included according to the approved scope.',
    },
];

const destructionOptions = [
    ['chip', 'Data Sanitization', 'Logical wiping can be considered for selected devices that are suitable for reuse.'],
    ['shieldCheck', 'Secure Physical Destruction', 'Physical destruction methods can be arranged when media is not suitable for reuse.'],
    ['laptop', 'Asset Tracking', 'Serial numbers or asset lists can be tracked where required by your organization.'],
];

const secureDataFaqs = [
    ['What types of devices can I send for data destruction?', 'We can discuss laptops, desktops, HDDs, SSDs, servers, tablets and mobile phones based on their condition and the agreed destruction scope.'],
    ['Can Recyclo collect devices from our office or multiple locations?', 'Yes. Collection requirements, locations and quantities can be confirmed with the business team before scheduling.'],
    ['Will we receive records for the collection?', 'Available records may include a collection acknowledgement and an inventory or asset reference, subject to the agreed service scope.'],
    ['Do you also handle e-waste recycling after data destruction?', 'Yes. Devices that cannot be reused can be routed for responsible material recovery or authorized treatment according to the agreed arrangement.'],
];

const devicesWeHandle = [
    {
        title: 'HDD',
        subtitle: 'Hard Disk Drive',
        text: 'Internal and external hard drives from IT equipment.',
        image: '/images/business/secure-device-hdd.png',
    },
    {
        title: 'SSD',
        subtitle: 'Solid State Drive',
        text: 'SATA, NVMe and other SSDs used in computers and servers.',
        image: '/images/business/secure-device-ssd.png',
    },
    {
        title: 'Computers',
        text: 'Laptops, desktops and related IT equipment.',
        image: '/images/business/secure-device-computers.png',
    },
    {
        title: 'Mobile Devices',
        text: 'Mobile phones, tablets and other data-bearing devices.',
        image: '/images/business/secure-device-mobile.png',
    },
];

export default function SecureDataDestruction() {
    return (
        <main className="secure-data-page">
            <section className="secure-data-hero" aria-labelledby="secure-data-title">
                <img src="/images/business/secure-data-hero.png"
                    alt="Hard disk drive being inspected for secure data handling"
                    fetchPriority="high" />
                <div className="secure-data-hero-shade" />
                <div className="shell secure-data-hero-inner">
                    <div className="secure-data-hero-copy">
                        <h1 id="secure-data-title">Secure Data Destruction</h1>
                        <p>Responsible handling of end-of-life storage devices with complete focus on data privacy. We help individuals and businesses safely dispose of data-bearing electronics as part of their e-waste journey.</p>
                        <Link className="secure-data-hero-button"
                            to="/contact?topic=Secure+data+destruction#support-contact-form"
                            state={{ message: 'I’d like to enquire about secure data destruction.' }}>
                            Enquire Now <Icon name="arrow" size={18} />
                        </Link>
                    </div>
                </div>
            </section>

            <div className="shell secure-data-content">
                <section className="secure-device-panel" aria-labelledby="secure-device-title">
                    <div className="secure-device-intro">
                        <h2 id="secure-device-title">Devices We Handle</h2>
                        <p>We accept a range of storage and IT devices from businesses and organisations for responsible data destruction and e-waste processing.</p>
                        <span aria-hidden="true" />
                    </div>
                    <div className="secure-device-grid">
                        {devicesWeHandle.map(({ title, subtitle, text, image }) => (
                            <article className="secure-device-card" key={title}>
                                <img src={image} alt={subtitle ? `${title} ${subtitle}` : title} />
                                <h3>{title}{subtitle && <><br /><span>{subtitle}</span></>}</h3>
                                <p>{text}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="secure-data-process" aria-labelledby="secure-data-process-title">
                    <div className="secure-data-heading">
                        <h2 id="secure-data-process-title">Our Data Destruction Handling Process</h2>
                        <p>A simple, transparent process for businesses and organisations to hand over devices for secure and responsible handling.</p>
                    </div>
                    <ol className="secure-data-step-grid">
                        {handlingSteps.map(({ icon, title, text }, index) => (
                            <li key={title}>
                                <span className="secure-data-step-icon"><Icon name={icon} size={25} /></span>
                                <small>Step {index + 1}</small>
                                <h3>{title}</h3>
                                <p>{text}</p>
                                {index < handlingSteps.length - 1 && (
                                    <span className="secure-data-step-arrow" aria-hidden="true">
                                        <Icon name="arrow" size={22} />
                                    </span>
                                )}
                            </li>
                        ))}
                    </ol>
                </section>

                <section className="secure-records-panel" aria-label="Collection records and frequently asked questions">
                    <article className="secure-records-copy">
                        <h2>Collection Records for Your Reference</h2>
                        <p>For business collections, we can share practical records such as a collection acknowledgement and an inventory of the devices handed over.</p>
                        <span aria-hidden="true" />
                    </article>
                    <div className="secure-records-image">
                        <img src="/images/business/secure-data-records.png"
                            alt="Technician recording details of collected electronic equipment"
                            loading="lazy" />
                    </div>
                    <section className="secure-records-faq" aria-labelledby="secure-records-faq-title">
                        <h2 id="secure-records-faq-title">Frequently Asked Questions</h2>
                        {secureDataFaqs.map(([question, answer]) => (
                            <details key={question}>
                                <summary>{question}<Icon name="down" size={16} /></summary>
                                <p>{answer}</p>
                            </details>
                        ))}
                    </section>
                </section>

                <section className="secure-data-cta" aria-labelledby="secure-data-cta-title">
                    <div>
                        <h2 id="secure-data-cta-title">Enquire About Secure Data Destruction</h2>
                        <p>Planning to dispose of data-bearing devices? Get in touch with our team to discuss your requirements.</p>
                    </div>
                    <Link className="secure-data-cta-button"
                        to="/contact?topic=Secure+data+destruction#support-contact-form"
                        state={{ message: 'I’d like to discuss secure data destruction for my organization.' }}>
                        Request a Secure Collection <Icon name="arrow" size={18} />
                    </Link>
                </section>
            </div>
        </main>
    );
}

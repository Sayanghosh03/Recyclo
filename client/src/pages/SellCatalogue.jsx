import HorizontalRail from '../components/common/HorizontalRail';

export default function SellCatalogue({ items, label, layout }) {
    const titleId = `sell-catalogue-${layout}`;
    return <div className="sell-catalogue-panel">
        <HorizontalRail labelledBy={titleId} heading={<h3 className="sell-catalogue-heading" id={titleId}>{label}</h3>}
            listClassName="sell-catalogue">
            {items.map(([name, image, note]) => <li key={name}>
                <img src={'/images/sell/guide/' + image + '.webp'} alt="" width="440" height="330" loading="lazy" decoding="async" draggable={false} />
                <span className="sell-item-name">{name}{note && <small>{note}</small>}</span>
            </li>)}
        </HorizontalRail>
    </div>;
}

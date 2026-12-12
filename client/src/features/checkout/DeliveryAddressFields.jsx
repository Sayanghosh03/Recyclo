export function getDeliveryAddress(user) {
    const saved = user?.deliveryContact;
    return {
        name: saved?.name || user?.name || '',
        email: saved?.email || user?.email || '',
        phone: saved?.phone || user?.mobile || '',
        address: user?.address || '',
        pinCode: saved?.pinCode || user?.address?.match(/\b[1-9]\d{5}\b/)?.[0] || '',
    };
}

export function readDeliveryAddress(form) {
    return Object.fromEntries(Array.from(new FormData(form), ([key, value]) => [key, value.trim()]));
}

export default function DeliveryAddressFields({ address }) {
    return <>
        <label>Full name<input name="name" defaultValue={address.name} autoComplete="name" maxLength={160} required /></label>
        <label>Email<input name="email" type="email" defaultValue={address.email} autoComplete="email" maxLength={254} required /></label>
        <label>Mobile number<input name="phone" type="tel" defaultValue={address.phone} autoComplete="tel" minLength={7} maxLength={25} required /></label>
        <label>PIN code<input name="pinCode" defaultValue={address.pinCode} autoComplete="postal-code" inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} required /></label>
        <label>Street address, city and state<textarea name="address" defaultValue={address.address} autoComplete="street-address" rows={3} maxLength={500} required /></label>
    </>;
}

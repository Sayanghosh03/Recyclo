/*
export default function accountProfile(user) {
    return { id: user._id, name: user.name, email: user.email, role: user.role, address: user.address ?? '' };
}
*/


export default function accountProfile(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile || '',
        accountType: user.accountType || 'individual',
        companyName: user.companyName || '',
        role: user.role,
        address: user.address ?? ''
    };
}

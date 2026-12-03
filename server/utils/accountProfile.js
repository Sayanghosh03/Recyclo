export default function accountProfile(user) {
    return { id: user._id, name: user.name, email: user.email, role: user.role, address: user.address ?? '' };
}

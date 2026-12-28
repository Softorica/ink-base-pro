export function landingPath(me) {
    if (me?.platformRole === 'super_admin' && !me?.mfaEnabled) return '/auth/super-admin/mfa';
    if (me?.platformRole === 'super_admin') return '/platform';
    if (me?.identityKind === 'client') return '/portal';
    const memberships = me?.memberships || [];
    if (memberships.length > 1) return '/auth/workspaces';
    if (memberships.length === 1) return '/dashboard';
    return '/auth/workspaces';
}

export function roleLabel(role) {
    const labels = {
        owner: 'Studio Owner',
        admin: 'Studio Admin',
        manager: 'Studio Manager',
        artist: 'Artist',
        reception: 'Receptionist',
        finance: 'Finance',
        staff: 'Staff',
    };
    return labels[role] || role || 'Studio member';
}

'use client';

import HkAlert from '@/components/@hk-alert/@hk-alert';

const BackendUnavailableNotice = ({ action = 'This action' }) => {
    return (
        <HkAlert variant="warning" className="mb-3">
            <strong>UI foundation only.</strong> {action} cannot complete until the Django authentication API is connected. No account, session, or email is created in this phase.
        </HkAlert>
    );
};

export default BackendUnavailableNotice;

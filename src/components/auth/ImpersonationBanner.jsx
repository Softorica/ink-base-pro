'use client';

import { useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import { authApi, platformApi } from '@/lib/api';

const ImpersonationBanner = () => {
    const [session, setSession] = useState(null);
    const [ending, setEnding] = useState(false);

    useEffect(() => {
        authApi.me()
            .then((payload) => setSession(payload.data?.impersonation || null))
            .catch(() => setSession(null));
    }, []);

    if (!session) return null;

    const endSession = async () => {
        setEnding(true);
        try {
            await platformApi.endImpersonation({ reason: 'Ended from the support banner' });
            window.location.assign('/platform/support');
        } finally {
            setEnding(false);
        }
    };

    return (
        <HkAlert variant="warning" className="mb-3">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                    <strong>Support session.</strong> Acting as {session.targetEmail} for {session.studioName}. Expires {new Date(session.expiresAt).toLocaleString()}.
                </div>
                <Button size="sm" variant="dark" disabled={ending} onClick={endSession}>
                    {ending ? 'Ending…' : 'End support session'}
                </Button>
            </div>
        </HkAlert>
    );
};

export default ImpersonationBanner;

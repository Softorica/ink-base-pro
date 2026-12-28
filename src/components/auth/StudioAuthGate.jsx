'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import PageState from '@/components/feedback/PageState';
import ImpersonationBanner from '@/components/auth/ImpersonationBanner';
import { authApi } from '@/lib/api';

const StudioAuthGate = ({ children }) => {
    const router = useRouter();
    const pathname = usePathname();
    const [status, setStatus] = useState('loading');
    const [message, setMessage] = useState('');

    useEffect(() => {
        let cancelled = false;
        authApi.me()
            .then((payload) => {
                if (cancelled) return;
                const memberships = payload?.data?.memberships || [];
                if (payload?.data?.platformRole === 'super_admin' && !payload?.data?.impersonation) {
                    router.replace(payload?.data?.mfaEnabled ? '/platform' : '/auth/super-admin/mfa');
                    return;
                }
                if (payload?.data?.identityKind === 'client') {
                    router.replace('/portal');
                    return;
                }
                if (!payload?.data?.emailVerified) {
                    router.replace('/auth/verify-email');
                    return;
                }
                if (!memberships.length && pathname !== '/auth/workspaces') {
                    router.replace('/auth/workspaces');
                    return;
                }
                const usable = memberships.filter((item) => item.status !== 'suspended');
                if (memberships.length && !usable.length) {
                    setStatus('denied');
                    setMessage('This studio is suspended. Contact InkBase Pro support.');
                    return;
                }
                setStatus('ready');
            })
            .catch((error) => {
                if (cancelled) return;
                if (error.status === 401) {
                    router.replace(`/auth/login?next=${encodeURIComponent(pathname || '/dashboard')}`);
                    return;
                }
                if (error.status === 403) {
                    setStatus('denied');
                    setMessage(error.message);
                    return;
                }
                setStatus('error');
                setMessage(error.message || 'The studio session could not be loaded.');
            });
        return () => {
            cancelled = true;
        };
    }, [pathname, router]);

    if (status === 'loading') {
        return <PageState variant="loading" title="Checking your session" description="Confirming the signed-in studio workspace." />;
    }
    if (status === 'denied') {
        return (
            <>
                <ImpersonationBanner />
                <PageState variant="denied" title="Permission denied" description={message} />
            </>
        );
    }
    if (status === 'error') {
        return <PageState variant="error" title="Session unavailable" description={message} />;
    }
    return children;
};

export default StudioAuthGate;

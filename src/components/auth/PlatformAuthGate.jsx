'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import PageState from '@/components/feedback/PageState';
import { authApi } from '@/lib/api';

const PlatformAuthGate = ({ children }) => {
    const router = useRouter();
    const pathname = usePathname();
    const [status, setStatus] = useState('loading');
    const [message, setMessage] = useState('');

    useEffect(() => {
        let cancelled = false;
        authApi.me()
            .then((payload) => {
                if (cancelled) return;
                if (payload?.data?.platformRole !== 'super_admin') {
                    setStatus('denied');
                    setMessage('This console is limited to the platform Super Admin.');
                    return;
                }
                if (!payload?.data?.mfaEnabled) {
                    router.replace('/auth/super-admin/mfa');
                    return;
                }
                setStatus('ready');
            })
            .catch((error) => {
                if (cancelled) return;
                if (error.status === 401) {
                    router.replace(`/auth/super-admin?next=${encodeURIComponent(pathname || '/platform')}`);
                    return;
                }
                setStatus('error');
                setMessage(error.message || 'The platform session could not be loaded.');
            });
        return () => {
            cancelled = true;
        };
    }, [pathname, router]);

    if (status === 'loading') {
        return <PageState variant="loading" title="Checking platform access" description="Confirming the Super Admin session." />;
    }
    if (status === 'denied') {
        return <PageState variant="denied" title="Permission denied" description={message} />;
    }
    if (status === 'error') {
        return <PageState variant="error" title="Session unavailable" description={message} />;
    }
    return children;
};

export default PlatformAuthGate;

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, Card, Col, Container, Row } from 'react-bootstrap';
import CommonFooter1 from '../auth/CommonFooter1';
import BrandMark from '@/components/brand/BrandMark';
import PageState from '@/components/feedback/PageState';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import { authApi } from '@/lib/api';

const ClientPortalPlaceholder = () => {
    const router = useRouter();
    const [status, setStatus] = useState('loading');
    const [name, setName] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;
        authApi.me()
            .then((payload) => {
                if (cancelled) return;
                const me = payload.data || {};
                if (me.platformRole === 'super_admin') {
                    router.replace('/platform');
                    return;
                }
                if (me.identityKind !== 'client') {
                    router.replace(me.memberships?.length ? '/dashboard' : '/auth/workspaces');
                    return;
                }
                setName(me.name || me.email);
                setStatus('ready');
            })
            .catch((err) => {
                if (cancelled) return;
                if (err.status === 401) {
                    router.replace('/auth/login?next=/portal');
                    return;
                }
                setError(err.message || 'The client session could not be loaded.');
                setStatus('error');
            });
        return () => {
            cancelled = true;
        };
    }, [router]);

    const logout = async () => {
        await authApi.logout();
        router.push('/auth/login');
    };

    return (
        <div className="hk-pg-wrapper pt-0 pb-xl-0 pb-5">
            <div className="hk-pg-body pt-0 pb-xl-0">
                <Container>
                    <Row>
                        <Col sm={10} className="position-relative mx-auto">
                            <div className="auth-content py-8">
                                <Row>
                                    <Col lg={6} md={8} className="mx-auto">
                                        <div className="text-center mb-7">
                                            <BrandMark href="/" />
                                        </div>
                                        <Card className="card-flush">
                                            <Card.Body>
                                                <h4 className="text-center mb-3">Client portal</h4>
                                                {status === 'loading' && <PageState variant="loading" title="Checking your session" />}
                                                {status === 'error' && <PageState variant="error" title="Portal unavailable" description={error} />}
                                                {status === 'ready' && (
                                                    <>
                                                        <HkAlert variant="info" className="mb-3">
                                                            CLI-01 is not implemented yet. You are signed in as a studio client and do not have studio administration access.
                                                        </HkAlert>
                                                        <PageState
                                                            variant="empty"
                                                            screenId="CLI-01"
                                                            title="Client dashboard is not available"
                                                            description={`${name}, bookings, payments, forms, and aftercare will appear here after the client portal is built.`}
                                                        />
                                                        <div className="d-flex flex-wrap gap-2 justify-content-center mt-3">
                                                            <Button as={Link} href="/" variant="outline-light">Home</Button>
                                                            <Button variant="flush-dark" onClick={logout}>Log out</Button>
                                                        </div>
                                                    </>
                                                )}
                                            </Card.Body>
                                        </Card>
                                    </Col>
                                </Row>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </div>
            <CommonFooter1 />
        </div>
    );
};

export default ClientPortalPlaceholder;

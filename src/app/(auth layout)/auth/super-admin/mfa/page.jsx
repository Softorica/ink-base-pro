'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import CommonFooter1 from '../../CommonFooter1';
import BrandMark from '@/components/brand/BrandMark';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import PageState from '@/components/feedback/PageState';
import { authApi, platformApi } from '@/lib/api';

const SuperAdminMfaEnrollment = () => {
    const router = useRouter();
    const [status, setStatus] = useState('loading');
    const [setup, setSetup] = useState(null);
    const [code, setCode] = useState('');
    const [recoveryCodes, setRecoveryCodes] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const startSetup = async () => {
        setError('');
        setLoading(true);
        try {
            const payload = await platformApi.setupMfa();
            setSetup(payload.data);
            setStatus('ready');
        } catch (err) {
            if (err.status === 401) {
                router.replace('/auth/super-admin?next=/platform');
                return;
            }
            if (err.status === 403) {
                setStatus('denied');
                setError(err.message || 'This enrollment screen is limited to the platform Super Admin.');
                return;
            }
            if (err.code === 'MFA_ALREADY_ENABLED') {
                router.replace('/platform');
                return;
            }
            setStatus('error');
            setError(err.message || 'MFA enrollment could not be started.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let cancelled = false;
        authApi.me()
            .then((payload) => {
                if (cancelled) return;
                if (payload?.data?.platformRole !== 'super_admin') {
                    setStatus('denied');
                    setError('This enrollment screen is limited to the platform Super Admin.');
                    return;
                }
                if (payload?.data?.mfaEnabled) {
                    router.replace('/platform');
                    return;
                }
                return startSetup();
            })
            .catch((err) => {
                if (cancelled) return;
                if (err.status === 401) {
                    router.replace('/auth/super-admin?next=/platform');
                    return;
                }
                setStatus('error');
                setError(err.message || 'The Super Admin session could not be loaded.');
            });
        return () => {
            cancelled = true;
        };
        // startSetup is recreated each render; enrollment should start once on mount.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [router]);

    const handleConfirm = async (event) => {
        event.preventDefault();
        if (!code.trim()) {
            setError('Enter the current authenticator code.');
            return;
        }
        setError('');
        setLoading(true);
        try {
            const payload = await platformApi.setupMfa({ code: code.trim() });
            setRecoveryCodes(payload.data.recoveryCodes || []);
            setSetup(null);
            setStatus('recovery');
        } catch (err) {
            setError(err.message || 'The authentication code is invalid.');
            if (err.code === 'MFA_ENROLLMENT_EXPIRED') {
                setSetup(null);
            }
        } finally {
            setLoading(false);
        }
    };

    if (status === 'loading') {
        return <PageState variant="loading" title="Preparing MFA enrollment" description="Starting mandatory Super Admin authenticator setup." />;
    }
    if (status === 'denied') {
        return <PageState variant="denied" title="Permission denied" description={error} />;
    }
    if (status === 'error') {
        return <PageState variant="error" title="MFA enrollment unavailable" description={error} />;
    }

    const qrSrc = setup?.qrSvg ? `data:image/svg+xml;utf8,${encodeURIComponent(setup.qrSvg)}` : '';

    return (
        <div className="hk-pg-wrapper pt-0 pb-xl-0 pb-5">
            <div className="hk-pg-body pt-0 pb-xl-0">
                <Container>
                    <Row>
                        <Col sm={10} className="position-relative mx-auto">
                            <div className="auth-content py-8">
                                <Row>
                                    <Col lg={6} md={8} sm={10} className="mx-auto">
                                        <div className="text-center mb-7">
                                            <BrandMark href="/" />
                                        </div>
                                        <Card className="card-flush">
                                            <Card.Body>
                                                {status === 'recovery' ? (
                                                    <>
                                                        <h4 className="text-center">Save your recovery codes</h4>
                                                        <p className="mb-4 text-center">
                                                            MFA is now active. Store these one-use recovery codes in a safe place. They will not be shown again.
                                                        </p>
                                                        <ul className="mb-4">
                                                            {recoveryCodes.map((item) => (
                                                                <li key={item}><code>{item}</code></li>
                                                            ))}
                                                        </ul>
                                                        <Button variant="primary" className="btn-uppercase btn-block" onClick={() => router.push('/platform')}>
                                                            Continue to platform console
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <Form onSubmit={handleConfirm} noValidate>
                                                        <h4 className="text-center">Mandatory MFA setup</h4>
                                                        <p className="mb-4 text-center">
                                                            Super Admin console access requires an authenticator app. Scan the QR code or enter the setup key, then confirm the current 6-digit code. Platform access stays blocked until this succeeds.
                                                        </p>
                                                        {error && <HkAlert variant="danger" className="mb-3">{error}</HkAlert>}
                                                        {setup ? (
                                                            <>
                                                                {qrSrc && (
                                                                    <div className="text-center mb-3">
                                                                        <Image src={qrSrc} alt="Super Admin authenticator QR code" width={180} height={180} unoptimized />
                                                                    </div>
                                                                )}
                                                                <Form.Group className="mb-3" controlId="mfa-manual-key">
                                                                    <Form.Label>Manual setup key</Form.Label>
                                                                    <Form.Control value={setup.secret} readOnly />
                                                                    <Form.Text>This setup expires in {setup.expiresInSeconds} seconds. Restart enrollment if the code is rejected as expired.</Form.Text>
                                                                </Form.Group>
                                                                <Form.Group className="mb-3" controlId="mfa-enroll-code">
                                                                    <Form.Label>Authenticator code</Form.Label>
                                                                    <Form.Control
                                                                        placeholder="6-digit code"
                                                                        value={code}
                                                                        onChange={(event) => setCode(event.target.value)}
                                                                        autoComplete="one-time-code"
                                                                    />
                                                                </Form.Group>
                                                                <Button variant="primary" type="submit" className="btn-uppercase btn-block" disabled={loading}>
                                                                    {loading ? 'Verifying…' : 'Confirm and enable MFA'}
                                                                </Button>
                                                            </>
                                                        ) : (
                                                            <Button variant="primary" className="btn-uppercase btn-block" onClick={startSetup} disabled={loading}>
                                                                {loading ? 'Starting…' : 'Restart MFA enrollment'}
                                                            </Button>
                                                        )}
                                                        <p className="p-xs mt-3 text-center">
                                                            <Link href="/auth/super-admin"><u>Back to Super Admin sign in</u></Link>
                                                        </p>
                                                    </Form>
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

export default SuperAdminMfaEnrollment;

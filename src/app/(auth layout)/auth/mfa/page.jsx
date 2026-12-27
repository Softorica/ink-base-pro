'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import CommonFooter1 from '../CommonFooter1';
import BrandMark from '@/components/brand/BrandMark';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import PageState from '@/components/feedback/PageState';
import { authApi } from '@/lib/api';
import { landingPath } from '@/lib/landing';

const MfaChallengeContent = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const challengeId = searchParams.get('challengeId') || '';
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!code.trim()) {
            setError('Enter the authenticator or recovery code.');
            return;
        }
        if (!challengeId) {
            setError('Start sign-in again to receive a new authentication challenge.');
            return;
        }
        setError('');
        setLoading(true);
        try {
            await authApi.verifyMfa({ challengeId, code: code.trim() });
            const me = await authApi.me();
            const nextPath = searchParams.get('next');
            if (nextPath === '/platform' && me.data.platformRole !== 'super_admin') {
                await authApi.logout();
                setError('This account cannot access the platform console.');
                return;
            }
            router.push(landingPath(me.data));
        } catch (err) {
            setError(err.message || 'The authentication code is invalid.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="hk-pg-wrapper pt-0 pb-xl-0 pb-5">
            <div className="hk-pg-body pt-0 pb-xl-0">
                <Container>
                    <Row>
                        <Col sm={10} className="position-relative mx-auto">
                            <div className="auth-content py-8">
                                <Form className="w-100" onSubmit={handleSubmit} noValidate>
                                    <Row>
                                        <Col lg={5} md={7} sm={10} className="mx-auto">
                                            <div className="text-center mb-7">
                                                <BrandMark href="/" />
                                            </div>
                                            <Card className="card-flush">
                                                <Card.Body>
                                                    <h4 className="text-center">Two-factor authentication</h4>
                                                    <p className="mb-4 text-center">Enter a TOTP code or recovery code. A session is issued only after MFA succeeds.</p>
                                                    {error && <HkAlert variant="danger" className="mb-3">{error}</HkAlert>}
                                                    <Form.Group className="mb-3" controlId="mfa-code">
                                                        <Form.Label>Authentication code</Form.Label>
                                                        <Form.Control
                                                            placeholder="6-digit code"
                                                            value={code}
                                                            isInvalid={Boolean(error)}
                                                            onChange={e => setCode(e.target.value)}
                                                            autoComplete="one-time-code"
                                                        />
                                                        <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
                                                    </Form.Group>
                                                    <Button variant="primary" type="submit" className="btn-uppercase btn-block" disabled={loading}>
                                                        {loading ? 'Verifying…' : 'Verify'}
                                                    </Button>
                                                    <p className="p-xs mt-2 text-center"><Link href="/auth/login"><u>Back to sign in</u></Link></p>
                                                </Card.Body>
                                            </Card>
                                        </Col>
                                    </Row>
                                </Form>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </div>
            <CommonFooter1 />
        </div>
    );
};

const MfaChallenge = () => (
    <Suspense fallback={<PageState variant="loading" title="Loading MFA challenge" />}>
        <MfaChallengeContent />
    </Suspense>
);

export default MfaChallenge;

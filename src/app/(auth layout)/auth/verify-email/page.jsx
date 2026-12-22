'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, Card, Col, Container, Row } from 'react-bootstrap';
import CommonFooter1 from '../CommonFooter1';
import BrandMark from '@/components/brand/BrandMark';
import PageState from '@/components/feedback/PageState';
import { authApi } from '@/lib/api';

const VerifyEmailContent = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token') || '';
    const email = searchParams.get('email') || '';
    const [status, setStatus] = useState(token ? 'loading' : 'pending');
    const [message, setMessage] = useState('');
    const [resending, setResending] = useState(false);

    useEffect(() => {
        if (!token) return;
        authApi.verifyEmail(token)
            .then(() => {
                setStatus('success');
                setMessage('Email verified. Sign in to continue studio setup.');
            })
            .catch((error) => {
                setStatus('error');
                setMessage(error.message || 'This verification link is invalid or has expired.');
            });
    }, [token]);

    const resend = async () => {
        if (!email) {
            setMessage('Enter the account email from the signup screen to resend verification.');
            return;
        }
        setResending(true);
        try {
            const payload = await authApi.resendVerification(email);
            setMessage(payload.data.message);
        } catch (error) {
            setMessage(error.message);
        } finally {
            setResending(false);
        }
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
                                                <h4 className="text-center mb-3">Verify your email</h4>
                                                {status === 'loading' && (
                                                    <PageState variant="loading" screenId="AUTH-03" title="Verifying email" description="Checking the signed verification token." />
                                                )}
                                                {status !== 'loading' && (
                                                    <PageState
                                                        variant={status === 'error' ? 'error' : status === 'success' ? 'empty' : 'empty'}
                                                        screenId="AUTH-03"
                                                        title={status === 'success' ? 'Email verified' : 'Check your inbox'}
                                                        description={message || 'Open the verification link from your email. You can resend the message after the cooldown.'}
                                                    />
                                                )}
                                                <div className="d-flex flex-wrap gap-2 justify-content-center mt-3">
                                                    <Button variant="primary" onClick={resend} disabled={resending || !email}>
                                                        {resending ? 'Sending…' : 'Resend verification'}
                                                    </Button>
                                                    <Button as={Link} href="/auth/login" variant="outline-light">Back to sign in</Button>
                                                    {status === 'success' && (
                                                        <Button variant="outline-primary" onClick={() => router.push('/auth/login')}>Continue to sign in</Button>
                                                    )}
                                                </div>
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

const VerifyEmail = () => (
    <Suspense fallback={<PageState variant="loading" title="Loading verification" />}>
        <VerifyEmailContent />
    </Suspense>
);

export default VerifyEmail;

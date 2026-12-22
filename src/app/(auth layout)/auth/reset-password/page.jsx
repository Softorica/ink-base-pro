'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import CommonFooter1 from '../CommonFooter1';
import BrandMark from '@/components/brand/BrandMark';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import PageState from '@/components/feedback/PageState';
import { authApi } from '@/lib/api';

const ResetPasswordContent = () => {
    const searchParams = useSearchParams();
    const token = searchParams.get('token') || '';
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        if (!token && !email.trim()) {
            setError('Enter the email for your account.');
            return;
        }
        if (token) {
            if (password.length < 12) {
                setError('Use at least 12 characters.');
                return;
            }
            if (password !== confirmPassword) {
                setError('Passwords must match.');
                return;
            }
        }
        setLoading(true);
        try {
            if (token) {
                const payload = await authApi.confirmPasswordReset({ token, newPassword: password, confirmPassword });
                setMessage(payload.data.message);
            } else {
                const payload = await authApi.requestPasswordReset(email.trim());
                setMessage(payload.data.message);
            }
        } catch (err) {
            setError(err.message);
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
                                                    <h4 className="text-center">Reset your password</h4>
                                                    <p className="mb-4 text-center">
                                                        {token ? 'Choose a new password for this account.' : 'Enter your email. If an account exists, a reset message will be sent.'}
                                                    </p>
                                                    {error && <HkAlert variant="danger" className="mb-3">{error}</HkAlert>}
                                                    {message && <HkAlert variant="success" className="mb-3">{message}</HkAlert>}
                                                    {!token && (
                                                        <Form.Group className="mb-3" controlId="reset-email">
                                                            <Form.Label>Email</Form.Label>
                                                            <Form.Control placeholder="Work email" type="email" value={email} isInvalid={Boolean(error) && !email.trim()} onChange={e => setEmail(e.target.value)} />
                                                        </Form.Group>
                                                    )}
                                                    {token && (
                                                        <>
                                                            <Form.Group className="mb-3" controlId="reset-password">
                                                                <Form.Label>New password</Form.Label>
                                                                <Form.Control type="password" value={password} onChange={e => setPassword(e.target.value)} />
                                                            </Form.Group>
                                                            <Form.Group className="mb-3" controlId="reset-confirm">
                                                                <Form.Label>Confirm password</Form.Label>
                                                                <Form.Control type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
                                                            </Form.Group>
                                                        </>
                                                    )}
                                                    <Button variant="primary" type="submit" className="btn-uppercase btn-block" disabled={loading}>
                                                        {loading ? 'Please wait…' : token ? 'Update password' : 'Send reset link'}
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
    )
}

const ResetPassword = () => (
    <Suspense fallback={<PageState variant="loading" title="Loading reset form" />}>
        <ResetPasswordContent />
    </Suspense>
);

export default ResetPassword

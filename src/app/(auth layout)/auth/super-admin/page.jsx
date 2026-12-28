'use client'
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, Col, Container, Form, InputGroup, Row } from 'react-bootstrap';
import BrandMark from '@/components/brand/BrandMark';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import PageState from '@/components/feedback/PageState';
import { authApi, platformApi } from '@/lib/api';

const SuperAdminLogin = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formError, setFormError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});

    const handleSubmit = async (e) => {
        e.preventDefault();
        const nextErrors = {};
        if (!email.trim()) nextErrors.email = 'Enter your email.';
        if (!password) nextErrors.password = 'Enter your password.';
        setFieldErrors(nextErrors);
        setFormError('');
        if (Object.keys(nextErrors).length) return;

        setLoading(true);
        try {
            const payload = await platformApi.login({ email: email.trim(), password, rememberMe: false });
            if (payload.data.mfaRequired) {
                router.push(`/auth/mfa?challengeId=${encodeURIComponent(payload.data.challengeId)}&next=/platform`);
                return;
            }
            if (payload.data.mfaEnrollmentRequired || !payload.data.user?.mfaEnabled) {
                router.push('/auth/super-admin/mfa');
                return;
            }
            const nextPath = searchParams.get('next');
            router.push(nextPath && nextPath.startsWith('/platform') ? nextPath : '/platform');
        } catch (error) {
            setFormError(error.message || 'This account cannot access the platform console.');
            if (error.fields) setFieldErrors(error.fields);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="hk-pg-wrapper py-0">
            <div className="hk-pg-body py-0">
                <Container>
                    <Row>
                        <Col xl={5} lg={6} md={7} className="mx-auto">
                            <div className="auth-content flex-column pt-8 pb-md-8 pb-13">
                                <div className="text-center mb-7">
                                    <BrandMark href="/" />
                                </div>
                                <Form className="w-100" onSubmit={handleSubmit} noValidate>
                                    <Row>
                                        <Col xl={8} sm={10} className="mx-auto">
                                            <div className="text-center mb-4">
                                                <h4>Super Admin sign in</h4>
                                                <p>Platform console access is limited to the InkBase Pro Super Admin.</p>
                                            </div>
                                            {formError && <HkAlert variant="danger" className="mb-3">{formError}</HkAlert>}
                                            <Form.Group className="mb-3" controlId="super-admin-email">
                                                <Form.Label>Email</Form.Label>
                                                <Form.Control
                                                    type="email"
                                                    autoComplete="email"
                                                    value={email}
                                                    isInvalid={Boolean(fieldErrors.email)}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                />
                                                <Form.Control.Feedback type="invalid">{fieldErrors.email}</Form.Control.Feedback>
                                            </Form.Group>
                                            <Form.Group className="mb-3" controlId="super-admin-password">
                                                <Form.Label>Password</Form.Label>
                                                <InputGroup className="password-check">
                                                    <span className="input-affix-wrapper affix-wth-text">
                                                        <Form.Control
                                                            value={password}
                                                            onChange={(e) => setPassword(e.target.value)}
                                                            type={showPassword ? 'text' : 'password'}
                                                            autoComplete="current-password"
                                                            isInvalid={Boolean(fieldErrors.password)}
                                                        />
                                                        <button type="button" className="input-suffix text-primary text-uppercase fs-8 fw-medium btn btn-flush-primary" onClick={() => setShowPassword(!showPassword)}>
                                                            {showPassword ? <span>Hide</span> : <span>Show</span>}
                                                        </button>
                                                    </span>
                                                </InputGroup>
                                            </Form.Group>
                                            <Button variant="primary" type="submit" className="btn-uppercase btn-block" disabled={loading}>
                                                {loading ? 'Signing in…' : 'Sign in'}
                                            </Button>
                                            <p className="p-xs mt-3 text-center">Studio users should <Link href="/auth/login"><u>sign in here</u></Link>.</p>
                                        </Col>
                                    </Row>
                                </Form>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </div>
        </div>
    );
};

const SuperAdminLoginPage = () => (
    <Suspense fallback={<PageState variant="loading" title="Loading Super Admin sign in" />}>
        <SuperAdminLogin />
    </Suspense>
);

export default SuperAdminLoginPage;

'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import CommonFooter1 from '../CommonFooter1';
import BrandMark from '@/components/brand/BrandMark';
import BackendUnavailableNotice from '@/components/auth/BackendUnavailableNotice';

const MfaChallenge = () => {
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!code.trim()) {
            setError('Enter the authenticator or recovery code.');
            setSubmitted(false);
            return;
        }
        setError('');
        setSubmitted(true);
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
                                                    <p className="mb-4 text-center">Enter a TOTP code or recovery code. MFA verification will be enforced by the backend.</p>
                                                    {submitted && <BackendUnavailableNotice action="MFA verification" />}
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
                                                    <Button variant="primary" type="submit" className="btn-uppercase btn-block">Verify</Button>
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

export default MfaChallenge;

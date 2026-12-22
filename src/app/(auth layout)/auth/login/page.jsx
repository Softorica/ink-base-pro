'use client'
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button, Col, Container, Form, InputGroup, Row } from 'react-bootstrap';
import BrandMark from '@/components/brand/BrandMark';
import BackendUnavailableNotice from '@/components/auth/BackendUnavailableNotice';
import HkAlert from '@/components/@hk-alert/@hk-alert';

import logoutImg from '@/assets/img/macaroni-logged-out.png';

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});

    const handleSubmit = (e) => {
        e.preventDefault();
        const nextErrors = {};
        if (!email.trim()) nextErrors.email = 'Enter your email.';
        if (!password) nextErrors.password = 'Enter your password.';
        setFieldErrors(nextErrors);
        setSubmitted(Object.keys(nextErrors).length === 0);
    }

    return (
        <div className="hk-pg-wrapper py-0" >
            <div className="hk-pg-body py-0">
                <Container fluid>
                    <Row className="auth-split">
                        <Col xl={5} lg={6} md={7} className="position-relative mx-auto">
                            <div className="auth-content flex-column pt-8 pb-md-8 pb-13">
                                <div className="text-center mb-7">
                                    <BrandMark href="/" />
                                </div>
                                <Form className="w-100" onSubmit={handleSubmit} noValidate>
                                    <Row>
                                        <Col xl={7} sm={10} className="mx-auto">
                                            <div className="text-center mb-4">
                                                <h4>Sign in to InkBase Pro</h4>
                                                <p>Use your studio email and password. Sessions will be issued by the backend in a later phase.</p>
                                            </div>
                                            {submitted && <BackendUnavailableNotice action="Sign in" />}
                                            <Row className="gx-3">
                                                <Col as={Form.Group} lg={12} className="mb-3" controlId="login-email">
                                                    <Form.Label>Email</Form.Label>
                                                    <Form.Control
                                                        placeholder="Enter your work email"
                                                        type="email"
                                                        autoComplete="email"
                                                        value={email}
                                                        isInvalid={Boolean(fieldErrors.email)}
                                                        onChange={e => setEmail(e.target.value)}
                                                    />
                                                    <Form.Control.Feedback type="invalid">{fieldErrors.email}</Form.Control.Feedback>
                                                </Col>
                                                <Col as={Form.Group} lg={12} className="mb-3" controlId="login-password">
                                                    <div className="form-label-group">
                                                        <Form.Label>Password</Form.Label>
                                                        <Link href="/auth/reset-password" className="fs-7 fw-medium">Forgot password?</Link>
                                                    </div>
                                                    <InputGroup className="password-check">
                                                        <span className="input-affix-wrapper affix-wth-text">
                                                            <Form.Control
                                                                placeholder="Enter your password"
                                                                value={password}
                                                                onChange={e => setPassword(e.target.value)}
                                                                type={showPassword ? "text" : "password"}
                                                                autoComplete="current-password"
                                                                isInvalid={Boolean(fieldErrors.password)}
                                                            />
                                                            <button type="button" className="input-suffix text-primary text-uppercase fs-8 fw-medium btn btn-flush-primary" onClick={() => setShowPassword(!showPassword)} >
                                                                {showPassword ? <span>Hide</span> : <span>Show</span>}
                                                            </button>
                                                        </span>
                                                    </InputGroup>
                                                    {fieldErrors.password && <div className="invalid-feedback d-block">{fieldErrors.password}</div>}
                                                </Col>
                                            </Row>
                                            <div className="d-flex justify-content-center">
                                                <Form.Check id="logged_in" className="form-check-sm mb-3" >
                                                    <Form.Check.Input type="checkbox" />
                                                    <Form.Check.Label className="text-muted fs-7">Keep me signed in</Form.Check.Label>
                                                </Form.Check>
                                            </div>
                                            <Button variant="primary" type="submit" className="btn-uppercase btn-block">Sign in</Button>
                                            <div className="title-sm title-wth-divider divider-center my-4"><span>Or continue with</span></div>
                                            <Button variant="outline-secondary" className="btn-block mb-2" disabled>
                                                Continue with Google
                                            </Button>
                                            <Button variant="outline-secondary" className="btn-block mb-3" disabled>
                                                Continue with Microsoft
                                            </Button>
                                            <HkAlert variant="info" className="mb-3">
                                                Google and Microsoft sign-in stay disabled until real OAuth applications are configured. Facebook and Apple remain conditional.
                                            </HkAlert>
                                            <p className="p-xs mt-2 text-center">New to InkBase Pro? <Link href="/auth/signup"><u>Create a studio account</u></Link></p>
                                        </Col>
                                    </Row>
                                </Form>
                            </div>
                            <div className="hk-footer border-0">
                                <Container fluid as="footer" className="footer">
                                    <Row>
                                        <div className="col-xl-8 text-center">
                                            <p className="footer-text pb-0"><span className="copy-text">InkBase Pro © {new Date().getFullYear()} All rights reserved.</span> <Link href="/pricing">Pricing</Link></p>
                                        </div>
                                    </Row>
                                </Container>
                            </div>
                        </Col>
                        <Col xl={7} lg={6} md={5} sm={10} className="d-md-block d-none position-relative bg-primary-light-5">
                            <div className="auth-content flex-column text-center py-8">
                                <Row>
                                    <Col xxl={7} xl={8} lg={11} className="mx-auto">
                                        <h2 className="mb-4">Run the studio from inquiry to healed tattoo</h2>
                                        <p>InkBase Pro is the operating system for solo artists and multi-branch tattoo studios.</p>
                                        <Button as={Link} href="/pricing" variant="flush-primary" className="btn-uppercase mt-2">View pricing</Button>
                                    </Col>
                                </Row>
                                <Image src={logoutImg} className="img-fluid w-sm-50 mt-7" alt="InkBase Pro studio workspace" />
                            </div>
                        </Col>
                    </Row>
                </Container>
            </div>
        </div>
    )
}

export default Login

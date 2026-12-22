'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, Col, Container, Form, InputGroup, Row } from 'react-bootstrap';
import CommonFooter1 from '../CommonFooter1';
import BrandMark from '@/components/brand/BrandMark';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import { authApi } from '@/lib/api';

const Signup = () => {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        terms: false,
    });
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState('');
    const [loading, setLoading] = useState(false);

    const updateField = (key, value) => {
        setForm((current) => ({ ...current, [key]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const nextErrors = {};
        if (!form.name.trim()) nextErrors.name = 'Enter your full name.';
        if (!form.email.trim()) nextErrors.email = 'Enter your work email.';
        if (!form.password) nextErrors.password = 'Enter a password.';
        if (form.password && form.password.length < 12) nextErrors.password = 'Use at least 12 characters.';
        if (form.password !== form.confirmPassword) nextErrors.confirmPassword = 'Passwords must match.';
        if (!form.terms) nextErrors.terms = 'Accept the terms to continue.';
        setErrors(nextErrors);
        setFormError('');
        if (Object.keys(nextErrors).length) return;

        setLoading(true);
        try {
            await authApi.register({
                name: form.name.trim(),
                email: form.email.trim(),
                password: form.password,
                confirmPassword: form.confirmPassword,
                termsVersion: 'v4',
            });
            router.push(`/auth/verify-email?email=${encodeURIComponent(form.email.trim())}`);
        } catch (error) {
            setFormError(error.message);
            if (error.fields) {
                const mapped = {};
                Object.entries(error.fields).forEach(([key, value]) => {
                    mapped[key] = Array.isArray(value) ? value[0] : value;
                });
                setErrors(mapped);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="hk-pg-wrapper py-0">
            <div className="hk-pg-body py-0">
                <Container fluid>
                    <Row className="auth-split">
                        <Col xl={5} lg={6} md={5} className="d-md-block d-none bg-primary-dark-3 position-relative">
                            <div className="auth-content py-8">
                                <Row>
                                    <Col xxl={8} className="mx-auto">
                                        <div className="text-center">
                                            <h3 className="text-white mb-2">Create your studio workspace</h3>
                                            <p className="text-white">Solo artists and registered businesses use the same organization model.</p>
                                        </div>
                                        <ul className="list-icon text-white mt-4">
                                            <li className="mb-1">
                                                <p><i className="ri-check-fill" /><span>Email verification will be required before a studio is activated.</span></p>
                                            </li>
                                            <li className="mb-1">
                                                <p><i className="ri-check-fill" /><span>No payment details are needed to start account setup.</span></p>
                                            </li>
                                        </ul>
                                    </Col>
                                </Row>
                            </div>
                        </Col>
                        <Col xl={7} lg={6} md={7} sm={10} className="position-relative mx-auto">
                            <div className="auth-content flex-column pt-8 pb-md-8 pb-13">
                                <div className="text-center mb-7">
                                    <BrandMark href="/" />
                                </div>
                                <Form className="w-100" onSubmit={handleSubmit} noValidate>
                                    <Row>
                                        <Col xxl={5} xl={7} lg={10} className="mx-auto">
                                            <h4 className="text-center mb-4">Create an InkBase Pro account</h4>
                                            {formError && <HkAlert variant="danger" className="mb-3">{formError}</HkAlert>}
                                            <HkAlert variant="info" className="mb-3">
                                                Google and Microsoft signup stay unavailable until provider apps are configured.
                                            </HkAlert>
                                            <Row className="gx-3">
                                                <Col lg={12} as={Form.Group} className="mb-3" controlId="signup-name">
                                                    <Form.Label>Full name</Form.Label>
                                                    <Form.Control placeholder="Enter your name" type="text" value={form.name} isInvalid={Boolean(errors.name)} onChange={e => updateField('name', e.target.value)} />
                                                    <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
                                                </Col>
                                                <Col lg={12} as={Form.Group} className="mb-3" controlId="signup-email">
                                                    <Form.Label>Work email</Form.Label>
                                                    <Form.Control placeholder="Enter your email" type="email" value={form.email} isInvalid={Boolean(errors.email)} onChange={e => updateField('email', e.target.value)} />
                                                    <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
                                                </Col>
                                                <Col lg={12} as={Form.Group} className="mb-3" controlId="signup-password">
                                                    <Form.Label>Password</Form.Label>
                                                    <InputGroup className="password-check">
                                                        <span className="input-affix-wrapper affix-wth-text">
                                                            <Form.Control placeholder="Create a password" type={showPassword ? "text" : "password"} value={form.password} isInvalid={Boolean(errors.password)} onChange={e => updateField('password', e.target.value)} />
                                                            <button type="button" className="input-suffix text-primary text-uppercase fs-8 fw-medium btn btn-flush-primary" onClick={() => setShowPassword(!showPassword)} >
                                                                {showPassword ? <span>Hide</span> : <span>Show</span>}
                                                            </button>
                                                        </span>
                                                    </InputGroup>
                                                    {errors.password && <div className="invalid-feedback d-block">{errors.password}</div>}
                                                </Col>
                                                <Col lg={12} as={Form.Group} className="mb-3" controlId="signup-confirm">
                                                    <Form.Label>Confirm password</Form.Label>
                                                    <Form.Control placeholder="Re-enter your password" type={showPassword ? "text" : "password"} value={form.confirmPassword} isInvalid={Boolean(errors.confirmPassword)} onChange={e => updateField('confirmPassword', e.target.value)} />
                                                    <Form.Control.Feedback type="invalid">{errors.confirmPassword}</Form.Control.Feedback>
                                                </Col>
                                            </Row>
                                            <Form.Check id="signup-terms" className="form-check-sm mb-3" >
                                                <Form.Check.Input type="checkbox" checked={form.terms} isInvalid={Boolean(errors.terms)} onChange={e => updateField('terms', e.target.checked)} />
                                                <Form.Check.Label className="text-muted fs-7">
                                                    I agree to the terms of use and privacy policy.
                                                </Form.Check.Label>
                                                {errors.terms && <div className="invalid-feedback d-block">{errors.terms}</div>}
                                            </Form.Check>
                                            <Button variant="primary" type="submit" className="btn-rounded btn-uppercase btn-block" disabled={loading}>
                                                {loading ? 'Creating account…' : 'Create account'}
                                            </Button>
                                            <p className="p-xs mt-2 text-center">Already a member? <Link href="/auth/login"><u>Sign in</u></Link></p>
                                        </Col>
                                    </Row>
                                </Form>
                            </div>
                            <CommonFooter1 />
                        </Col>
                    </Row>
                </Container>
            </div>
        </div>
    )
}

export default Signup

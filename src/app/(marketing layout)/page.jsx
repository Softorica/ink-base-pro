'use client';

import Link from 'next/link';
import { Button, Card, Col, Container, Row } from 'react-bootstrap';

const LandingPage = () => {
    return (
        <main>
            <section className="py-8">
                <Container>
                    <Row className="align-items-center">
                        <Col lg={7} className="mb-5 mb-lg-0">
                            <p className="text-primary fw-medium mb-2">MKT-01 · Tattoo studio SaaS</p>
                            <h1 className="display-5 mb-3">Run bookings, clients, consent, and checkout in one studio workspace.</h1>
                            <p className="lead text-muted mb-4">
                                InkBase Pro is built for solo tattoo artists and multi-branch studios in the United States. Public booking, deposits, and studio operations share the same product rules.
                            </p>
                            <div className="d-flex flex-wrap gap-2">
                                <Button as={Link} href="/auth/signup" variant="primary">Create studio</Button>
                                <Button as={Link} href="/pricing" variant="outline-primary">View pricing</Button>
                                <Button as={Link} href="/auth/login" variant="outline-light">Sign in</Button>
                            </div>
                        </Col>
                        <Col lg={5}>
                            <Card className="card-border">
                                <Card.Body>
                                    <h5>Studio access</h5>
                                    <p className="text-muted mb-3">Create an account, verify email, and open a workspace. Live bookings, payments, and studio records come in later phases.</p>
                                    <ul className="mb-0">
                                        <li>Organization and branch workspace</li>
                                        <li>Custom services and public booking</li>
                                        <li>Client records, consent, and invoices</li>
                                    </ul>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                </Container>
            </section>
            <section className="pb-8">
                <Container>
                    <Row>
                        {[
                            { title: 'Solo artists', text: 'Set up one default branch, publish services, and take the first booking without extra admin overhead.' },
                            { title: 'Studio teams', text: 'Reception, artists, and managers share a calendar, client directory, and consent workflow.' },
                            { title: 'Multi-branch businesses', text: 'One organization can operate several locations with branch-scoped staff access.' },
                        ].map((item) => (
                            <Col md={4} key={item.title} className="mb-3">
                                <Card className="card-border h-100">
                                    <Card.Body>
                                        <h5>{item.title}</h5>
                                        <p className="text-muted mb-0">{item.text}</p>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                </Container>
            </section>
        </main>
    );
};

export default LandingPage;

'use client';

import Link from 'next/link';
import { Button, Card, Col, Container, Row } from 'react-bootstrap';
import HkAlert from '@/components/@hk-alert/@hk-alert';

const plans = [
    {
        name: 'Solo',
        audience: 'Independent tattoo artists',
        features: ['One organization', 'Default branch', 'Custom services', 'Public booking foundation'],
    },
    {
        name: 'Studio',
        audience: 'Small studio teams',
        features: ['Staff roles', 'Shared calendar', 'Client directory', 'Consent and invoices'],
    },
    {
        name: 'Multi-branch',
        audience: 'Branch-based businesses',
        features: ['Multiple locations', 'Branch permissions', 'Inventory visibility', 'Business reporting'],
    },
];

const PricingPage = () => {
    return (
        <main className="py-8">
            <Container>
                <div className="text-center mb-5">
                    <p className="text-primary fw-medium mb-2">MKT-02 · Plans</p>
                    <h1 className="mb-3">Pricing for tattoo studios</h1>
                    <p className="text-muted">Plan names follow the product model. Final prices, trial length, and seat quotas are still an open commercial decision.</p>
                </div>
                <HkAlert variant="warning" className="mb-4">
                    Checkout is not available in Phase 1. Stripe Billing will activate entitlements only after verified provider events in a later phase.
                </HkAlert>
                <Row>
                    {plans.map((plan) => (
                        <Col lg={4} key={plan.name} className="mb-3">
                            <Card className="card-border h-100">
                                <Card.Body className="d-flex flex-column">
                                    <h4>{plan.name}</h4>
                                    <p className="text-muted">{plan.audience}</p>
                                    <p className="fw-medium">Price pending approval</p>
                                    <ul className="mb-4">
                                        {plan.features.map((feature) => (
                                            <li key={feature}>{feature}</li>
                                        ))}
                                    </ul>
                                    <Button as={Link} href="/auth/signup" variant="primary" className="mt-auto">Start setup</Button>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
            </Container>
        </main>
    );
};

export default PricingPage;

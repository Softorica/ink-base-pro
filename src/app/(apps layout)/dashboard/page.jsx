"use client"
import Link from 'next/link';
import { Button, Card, Col, Container, Row } from 'react-bootstrap';
import PageState from '@/components/feedback/PageState';
import HkAlert from '@/components/@hk-alert/@hk-alert';

const overviewCards = [
    { title: "Today's appointments", screenId: 'STU-02', href: '/studio/calendar' },
    { title: 'Open requests', screenId: 'STU-06', href: '/studio/inbox' },
    { title: 'Clients', screenId: 'STU-04', href: '/studio/clients' },
    { title: 'Payments', screenId: 'FIN-03', href: '/studio/finance' },
];

const setupItems = [
    'Publish the studio profile',
    'Add the first custom service',
    'Configure calendar hours',
    'Set tax rules',
    'Connect studio payments',
];

const Dashboard = () => {
    return (
        <Container fluid="xxl" >
            <div className="hk-pg-header pt-7">
                <div className="d-flex flex-wrap justify-content-between">
                    <div className="mb-lg-0 mb-2 me-8">
                        <h1 className="pg-title">Studio overview</h1>
                        <p>STU-01 · Today, requests, and setup status for the active branch.</p>
                    </div>
                    <div className="pg-header-action-wrap d-flex gap-2">
                        <Button as={Link} href="/studio/calendar" variant="outline-primary">Open calendar</Button>
                        <Button as={Link} href="/studio/clients" variant="primary">View clients</Button>
                    </div>
                </div>
            </div>
            <div className="hk-pg-body">
                <HkAlert variant="info" className="mb-4">
                    This dashboard is an information-architecture foundation. Counts stay empty until booking and client APIs are connected. Template demo metrics are not shown as studio data.
                </HkAlert>
                <Row>
                    {overviewCards.map((card) => (
                        <Col xl={3} md={6} key={card.title} className="mb-3">
                            <Card className="card-border h-100">
                                <Card.Body>
                                    <div className="text-muted fs-7 mb-1">{card.screenId}</div>
                                    <h5>{card.title}</h5>
                                    <div className="display-6 mb-3">—</div>
                                    <Button as={Link} href={card.href} variant="outline-light" size="sm">Open</Button>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
                <Row>
                    <Col lg={7} className="mb-3">
                        <Card className="card-border h-100">
                            <Card.Header>
                                <h6 className="mb-0">Today timeline</h6>
                            </Card.Header>
                            <Card.Body>
                                <PageState
                                    variant="empty"
                                    title="No appointments loaded"
                                    description="The reception timeline will list confirmed bookings after the scheduling API is available."
                                    screenId="STU-01"
                                />
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col lg={5} className="mb-3">
                        <Card className="card-border h-100">
                            <Card.Header>
                                <h6 className="mb-0">Setup checklist</h6>
                            </Card.Header>
                            <Card.Body>
                                <ul className="list-unstyled mb-0">
                                    {setupItems.map((item) => (
                                        <li key={item} className="d-flex justify-content-between border-bottom py-2">
                                            <span>{item}</span>
                                            <span className="text-muted fs-7">Pending</span>
                                        </li>
                                    ))}
                                </ul>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </div>
        </Container>
    )
}

export default Dashboard

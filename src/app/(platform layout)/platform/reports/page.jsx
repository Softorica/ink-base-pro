'use client';

import { useEffect, useState } from 'react';
import { Card, Col, Container, Row, Table } from 'react-bootstrap';
import PageState from '@/components/feedback/PageState';
import { platformApi } from '@/lib/api';

const ReportsPage = () => {
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [data, setData] = useState(null);

    useEffect(() => {
        platformApi.reports()
            .then((payload) => {
                setData(payload.data);
                setStatus('ready');
            })
            .catch((err) => {
                setError(err.message);
                setStatus(err.status === 403 ? 'denied' : 'error');
            });
    }, []);

    return (
        <Container fluid="xxl">
            <div className="hk-pg-header pt-7">
                <h1 className="pg-title">System reports</h1>
                <p>Platform-wide counts from live identity and tenancy records.</p>
            </div>
            <div className="hk-pg-body">
                {status === 'loading' && <PageState variant="loading" title="Loading reports" />}
                {status === 'denied' && <PageState variant="denied" description={error} />}
                {status === 'error' && <PageState variant="error" description={error} />}
                {status === 'ready' && data && (
                    <>
                        <Row>
                            {[
                                ['Studios', data.totalStudios],
                                ['Users', data.totalUsers],
                                ['Verified users', data.verifiedUsers],
                                ['Super Admins', data.superAdmins],
                                ['Branches', data.totalBranches],
                            ].map(([label, value]) => (
                                <Col md={4} xl key={label} className="mb-3">
                                    <Card className="card-border h-100">
                                        <Card.Body>
                                            <div className="text-muted fs-7">{label}</div>
                                            <div className="display-6">{value}</div>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                        <Card className="card-border mb-3">
                            <Card.Header><h6 className="mb-0">Studios by status</h6></Card.Header>
                            <Card.Body>
                                <Table responsive className="mb-0">
                                    <tbody>
                                        <tr><th>Setup pending</th><td>{data.studiosByStatus.setup_pending}</td></tr>
                                        <tr><th>Active</th><td>{data.studiosByStatus.active}</td></tr>
                                        <tr><th>Suspended</th><td>{data.studiosByStatus.suspended}</td></tr>
                                    </tbody>
                                </Table>
                            </Card.Body>
                        </Card>
                        <Card className="card-border mb-3">
                            <Card.Header><h6 className="mb-0">Subscriptions</h6></Card.Header>
                            <Card.Body>
                                <Table responsive className="mb-3">
                                    <tbody>
                                        <tr><th>Trial</th><td>{data.subscriptions.counts?.trial ?? 0}</td></tr>
                                        <tr><th>Active</th><td>{data.subscriptions.counts?.active ?? 0}</td></tr>
                                        <tr><th>Past due</th><td>{data.subscriptions.counts?.past_due ?? 0}</td></tr>
                                        <tr><th>Cancelled</th><td>{data.subscriptions.counts?.cancelled ?? 0}</td></tr>
                                        <tr><th>Expired</th><td>{data.subscriptions.counts?.expired ?? 0}</td></tr>
                                    </tbody>
                                </Table>
                                <PageState variant="unavailable" title="Stripe Billing unavailable" description={data.subscriptions.message} />
                            </Card.Body>
                        </Card>
                        <Row>
                            <Col lg={6} className="mb-3">
                                <Card className="card-border h-100">
                                    <Card.Header><h6 className="mb-0">Support and incidents</h6></Card.Header>
                                    <Card.Body>
                                        <p className="mb-1">Open tickets: <strong>{data.support?.openTickets ?? 0}</strong></p>
                                        <p className="mb-1">Active support flags: <strong>{data.support?.activeFlags ?? 0}</strong></p>
                                        <p className="mb-1">Open incidents: <strong>{data.incidents?.open ?? 0}</strong></p>
                                        <p className="mb-0">Enabled feature flags: <strong>{data.featureFlags?.enabled ?? 0}</strong></p>
                                    </Card.Body>
                                </Card>
                            </Col>
                            <Col lg={6} className="mb-3">
                                <Card className="card-border h-100">
                                    <Card.Header><h6 className="mb-0">Provider status</h6></Card.Header>
                                    <Card.Body>
                                        <PageState variant="unavailable" title="Stripe Billing unavailable" description={data.subscriptions.message} />
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>
                        <Card className="card-border">
                            <Card.Header><h6 className="mb-0">Recent admin actions</h6></Card.Header>
                            <Card.Body>
                                {!data.recentAdminActions.length && <PageState variant="empty" title="No admin actions yet" />}
                                {!!data.recentAdminActions.length && (
                                    <Table responsive className="mb-0">
                                        <thead><tr><th>Action</th><th>Actor</th><th>When</th></tr></thead>
                                        <tbody>
                                            {data.recentAdminActions.map((item) => (
                                                <tr key={item.id}>
                                                    <td>{item.action}</td>
                                                    <td>{item.actorEmail || '—'}</td>
                                                    <td>{item.createdAt}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </Table>
                                )}
                            </Card.Body>
                        </Card>
                    </>
                )}
            </div>
        </Container>
    );
};

export default ReportsPage;

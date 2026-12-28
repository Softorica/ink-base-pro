'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Badge, Button, Card, Col, Container, Row, Table } from 'react-bootstrap';
import PageState from '@/components/feedback/PageState';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import { platformApi } from '@/lib/api';
import StudioStatusChart from './StudioStatusChart';

const STATUS_BADGE = {
    setup_pending: 'warning',
    active: 'success',
    suspended: 'danger',
};

const STATUS_LABEL = {
    setup_pending: 'Setup pending',
    active: 'Active',
    suspended: 'Suspended',
};

const formatWhen = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

const PlatformDashboard = () => {
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [data, setData] = useState(null);

    const load = useCallback(() => {
        setStatus('loading');
        setError('');
        platformApi.dashboard()
            .then((payload) => {
                setData(payload.data);
                setStatus('ready');
            })
            .catch((err) => {
                setError(err.message);
                setStatus(err.status === 403 ? 'denied' : 'error');
            });
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const cards = data ? [
        { title: 'Registered studios', value: data.totalStudios },
        { title: 'Active studios', value: data.activeStudios },
        { title: 'Suspended studios', value: data.suspendedStudios },
        { title: 'Setup pending', value: data.setupPendingStudios },
        { title: 'Registered users', value: data.totalUsers },
        { title: 'Verified users', value: data.verifiedUsers },
        { title: 'Branches', value: data.totalBranches },
    ] : [];

    const statusTotal = data
        ? (data.studiosByStatus?.setup_pending || 0) + (data.studiosByStatus?.active || 0) + (data.studiosByStatus?.suspended || 0)
        : 0;

    return (
        <Container fluid="xxl">
            <div className="hk-pg-header pt-7">
                <div className="d-flex flex-wrap justify-content-between">
                    <div className="mb-lg-0 mb-2 me-8">
                        <h1 className="pg-title">Platform overview</h1>
                        <p>ADM-01 · Tenants, plans, incidents, and recent platform activity.</p>
                    </div>
                    <div className="pg-header-action-wrap">
                        <Button as={Link} href="/platform/studios" variant="primary">View studios</Button>
                    </div>
                </div>
            </div>
            <div className="hk-pg-body">
                {status === 'loading' && <PageState variant="loading" title="Loading platform overview" screenId="ADM-01" />}
                {status === 'denied' && <PageState variant="denied" title="Permission denied" description={error} screenId="ADM-01" />}
                {status === 'error' && (
                    <PageState
                        variant="error"
                        title="Overview unavailable"
                        description={error}
                        screenId="ADM-01"
                        actionLabel="Retry"
                        onAction={load}
                    />
                )}
                {status === 'ready' && data && (
                    <>
                        <Row>
                            {cards.map((card) => (
                                <Col xl={3} md={6} sm={12} key={card.title} className="mb-3">
                                    <Card className="card-border h-100">
                                        <Card.Body>
                                            <div className="text-muted fs-7 mb-1">{card.title}</div>
                                            <div className="display-6">{card.value}</div>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                        <Row>
                            <Col lg={5} className="mb-3">
                                <Card className="card-border h-100">
                                    <Card.Header><h6 className="mb-0">Studio status overview</h6></Card.Header>
                                    <Card.Body>
                                        {!statusTotal && (
                                            <PageState
                                                variant="empty"
                                                title="No studios registered"
                                                description="Studio status counts will appear after the first organization is created."
                                                screenId="ADM-01"
                                            />
                                        )}
                                        {!!statusTotal && <StudioStatusChart studiosByStatus={data.studiosByStatus} />}
                                    </Card.Body>
                                </Card>
                            </Col>
                            <Col lg={7} className="mb-3">
                                <Card className="card-border h-100">
                                    <Card.Header className="d-flex justify-content-between align-items-center">
                                        <h6 className="mb-0">Recent studio registrations</h6>
                                        <Button as={Link} href="/platform/studios" size="sm" variant="outline-light">All studios</Button>
                                    </Card.Header>
                                    <Card.Body>
                                        {!data.recentStudios?.length && (
                                            <PageState
                                                variant="empty"
                                                title="No studio registrations yet"
                                                description="Newly created organizations will appear here."
                                                screenId="ADM-01"
                                            />
                                        )}
                                        {!!data.recentStudios?.length && (
                                            <Table responsive className="mb-0">
                                                <thead>
                                                    <tr>
                                                        <th>Studio</th>
                                                        <th>Status</th>
                                                        <th>Created</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {data.recentStudios.map((studio) => (
                                                        <tr key={studio.id}>
                                                            <td>
                                                                <Link href={`/platform/studios/${studio.id}`}>{studio.displayName}</Link>
                                                                <div className="fs-8 text-muted">{studio.createdByEmail || '—'}</div>
                                                            </td>
                                                            <td>
                                                                <Badge bg={STATUS_BADGE[studio.status] || 'secondary'}>
                                                                    {STATUS_LABEL[studio.status] || studio.status}
                                                                </Badge>
                                                            </td>
                                                            <td>{formatWhen(studio.createdAt)}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </Table>
                                        )}
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>
                        <Row>
                            <Col lg={6} className="mb-3">
                                <Card className="card-border h-100">
                                    <Card.Header className="d-flex justify-content-between align-items-center">
                                        <h6 className="mb-0">Subscription and plan overview</h6>
                                        <Button as={Link} href="/platform/subscriptions" size="sm" variant="outline-light">Open billing</Button>
                                    </Card.Header>
                                    <Card.Body>
                                        <p className="mb-2">Local subscription records: <strong>{data.subscriptions?.total ?? 0}</strong></p>
                                        <p className="mb-2">Local plan catalog records: <strong>{data.plans?.total ?? 0}</strong></p>
                                        <p className="mb-2">Trial {data.subscriptions?.counts?.trial ?? 0} · Active {data.subscriptions?.counts?.active ?? 0} · Past due {data.subscriptions?.counts?.past_due ?? 0}</p>
                                        <HkAlert variant="warning" className="mb-0">{data.subscriptions?.message}</HkAlert>
                                    </Card.Body>
                                </Card>
                            </Col>
                            <Col lg={6} className="mb-3">
                                <Card className="card-border h-100">
                                    <Card.Header><h6 className="mb-0">Incidents, support, and payment health</h6></Card.Header>
                                    <Card.Body>
                                        <p className="mb-2">Open incidents: <strong>{data.incidents?.open ?? 0}</strong></p>
                                        <p className="mb-2">Active support flags: <strong>{data.supportFlags?.active ?? 0}</strong></p>
                                        <HkAlert variant="warning" className="mb-0">{data.paymentHealth?.message}</HkAlert>
                                        <div className="mt-3">
                                            <Button as={Link} href="/platform/incidents" size="sm" variant="outline-light">Open incidents</Button>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>
                        <Card className="card-border mb-3">
                            <Card.Header><h6 className="mb-0">Recent platform activity</h6></Card.Header>
                            <Card.Body>
                                {!data.recentActivity.length && (
                                    <PageState variant="empty" title="No platform activity yet" description="Administrative actions will appear here after they are recorded." />
                                )}
                                {!!data.recentActivity.length && (
                                    <Table responsive className="mb-0">
                                        <thead>
                                            <tr>
                                                <th>Action</th>
                                                <th>Actor</th>
                                                <th>When</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.recentActivity.map((item) => (
                                                <tr key={item.id}>
                                                    <td>{item.action}</td>
                                                    <td>{item.actorEmail || '—'}</td>
                                                    <td>{formatWhen(item.createdAt)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </Table>
                                )}
                            </Card.Body>
                        </Card>
                        <HkAlert variant="info">Counts come from the live identity and tenancy tables. Demo metrics are not shown. Studio clinical and client records stay hidden on this overview.</HkAlert>
                    </>
                )}
            </div>
        </Container>
    );
};

export default PlatformDashboard;

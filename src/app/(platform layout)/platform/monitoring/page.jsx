'use client';

import { useEffect, useState } from 'react';
import { Badge, Button, Card, Container, Table } from 'react-bootstrap';
import PageState from '@/components/feedback/PageState';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import { platformApi } from '@/lib/api';

const STATUS_BADGE = {
    healthy: 'success',
    local: 'info',
    unconfigured: 'warning',
    unavailable: 'secondary',
};

const formatWhen = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

const HealthTable = ({ rows }) => (
    <Table responsive className="mb-0">
        <thead>
            <tr><th>Name</th><th>Category</th><th>Status</th><th>Detail</th></tr>
        </thead>
        <tbody>
            {rows.map((item) => (
                <tr key={item.name}>
                    <td>{item.name}</td>
                    <td>{item.category}</td>
                    <td><Badge bg={STATUS_BADGE[item.status] || 'secondary'}>{item.status}</Badge></td>
                    <td>{item.detail}</td>
                </tr>
            ))}
        </tbody>
    </Table>
);

const MonitoringPage = () => {
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [data, setData] = useState(null);

    const load = () => {
        setStatus('loading');
        setError('');
        platformApi.health()
            .then((payload) => {
                setData(payload.data);
                setStatus('ready');
            })
            .catch((err) => {
                setError(err.message);
                setStatus(err.status === 403 ? 'denied' : 'error');
            });
    };

    useEffect(() => {
        load();
    }, []);

    return (
        <Container fluid="xxl">
            <div className="hk-pg-header pt-7 d-flex justify-content-between align-items-start">
                <div>
                    <h1 className="pg-title">Provider health</h1>
                    <p>ADM-04 · Webhooks, notifications, costs, and local service probes.</p>
                </div>
                <Button variant="outline-light" onClick={load}>Investigate</Button>
            </div>
            <div className="hk-pg-body">
                {status === 'loading' && <PageState variant="loading" title="Checking provider health" />}
                {status === 'denied' && <PageState variant="denied" description={error} />}
                {status === 'error' && <PageState variant="error" description={error} actionLabel="Retry" onAction={load} />}
                {status === 'ready' && data && (
                    <>
                        <HkAlert variant="info" className="mb-3">{data.message}</HkAlert>
                        <p className="text-muted">Last checked {formatWhen(data.checkedAt)}</p>
                        <Card className="card-border mb-3">
                            <Card.Header><h6 className="mb-0">Local services</h6></Card.Header>
                            <Card.Body>
                                {!data.probes.length && <PageState variant="empty" title="No local probes" />}
                                {!!data.probes.length && <HealthTable rows={data.probes} />}
                            </Card.Body>
                        </Card>
                        <Card className="card-border">
                            <Card.Header><h6 className="mb-0">External providers</h6></Card.Header>
                            <Card.Body>
                                {!data.providers.length && <PageState variant="empty" title="No provider records" />}
                                {!!data.providers.length && <HealthTable rows={data.providers} />}
                            </Card.Body>
                        </Card>
                    </>
                )}
            </div>
        </Container>
    );
};

export default MonitoringPage;

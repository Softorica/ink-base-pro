'use client';

import { useEffect, useState } from 'react';
import { Button, Card, Container, Form, Table } from 'react-bootstrap';
import PageState from '@/components/feedback/PageState';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import { platformApi } from '@/lib/api';

const formatWhen = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

const AuditPage = () => {
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [overview, setOverview] = useState(null);
    const [events, setEvents] = useState([]);
    const [query, setQuery] = useState('');

    const load = async (search = query) => {
        setStatus('loading');
        setError('');
        try {
            const [summary, listing] = await Promise.all([
                platformApi.audit(),
                platformApi.listAuditEvents({ q: search }),
            ]);
            setOverview(summary.data);
            setEvents(listing.data || []);
            setStatus('ready');
        } catch (err) {
            setError(err.message);
            setStatus(err.status === 403 ? 'denied' : 'error');
        }
    };

    useEffect(() => {
        load('');
        // Initial load only.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <Container fluid="xxl">
            <div className="hk-pg-header pt-7">
                <h1 className="pg-title">Audit explorer</h1>
                <p>FR-GOV · Controlled audit access for recorded platform events.</p>
            </div>
            <div className="hk-pg-body">
                {status === 'loading' && <PageState variant="loading" title="Loading audit events" />}
                {status === 'denied' && <PageState variant="denied" description={error} />}
                {status === 'error' && <PageState variant="error" description={error} actionLabel="Retry" onAction={() => load()} />}
                {status === 'ready' && overview && (
                    <>
                        <HkAlert variant="info" className="mb-3">{overview.message}</HkAlert>
                        <HkAlert variant="warning" className="mb-3">{overview.privacy?.message}</HkAlert>
                        <Card className="card-border mb-3">
                            <Card.Body>
                                <Form
                                    className="d-flex gap-2"
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        load(query);
                                    }}
                                >
                                    <Form.Control
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        placeholder="Search action, actor, or request ID"
                                    />
                                    <Button type="submit" variant="primary">Search</Button>
                                </Form>
                            </Card.Body>
                        </Card>
                        <Card className="card-border mb-3">
                            <Card.Header><h6 className="mb-0">Recorded events ({overview.total})</h6></Card.Header>
                            <Card.Body>
                                {!events.length && <PageState variant="empty" title="No matching audit events" description="Recorded administrative and authentication events will appear here." />}
                                {!!events.length && (
                                    <Table responsive className="mb-0">
                                        <thead>
                                            <tr><th>Action</th><th>Actor</th><th>Studio</th><th>When</th></tr>
                                        </thead>
                                        <tbody>
                                            {events.map((item) => (
                                                <tr key={item.id}>
                                                    <td>{item.action}</td>
                                                    <td>{item.actorEmail || '—'}</td>
                                                    <td>{item.organizationId || '—'}</td>
                                                    <td>{formatWhen(item.createdAt)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </Table>
                                )}
                            </Card.Body>
                        </Card>
                        <Card className="card-border">
                            <Card.Header><h6 className="mb-0">Data request queue and retention</h6></Card.Header>
                            <Card.Body>
                                <PageState
                                    variant="unavailable"
                                    title="Privacy workflows unavailable"
                                    description={overview.privacy?.message}
                                    screenId="FR-GOV"
                                />
                            </Card.Body>
                        </Card>
                    </>
                )}
            </div>
        </Container>
    );
};

export default AuditPage;

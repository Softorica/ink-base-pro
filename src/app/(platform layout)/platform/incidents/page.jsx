'use client';

import { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Container, Form, Row, Table } from 'react-bootstrap';
import PageState from '@/components/feedback/PageState';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import { platformApi } from '@/lib/api';

const formatWhen = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

const IncidentsPage = () => {
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [overview, setOverview] = useState(null);
    const [records, setRecords] = useState([]);
    const [studios, setStudios] = useState([]);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        organizationId: '',
        title: '',
        details: '',
        category: 'operational',
        severity: 'warning',
        reason: '',
    });

    const load = async () => {
        setStatus('loading');
        setError('');
        try {
            const [summary, listing, studioPayload] = await Promise.all([
                platformApi.incidents(),
                platformApi.listIncidents(),
                platformApi.listStudios(),
            ]);
            setOverview(summary.data);
            setRecords(listing.data || []);
            setStudios(studioPayload.data || []);
            setStatus('ready');
        } catch (err) {
            setError(err.message);
            setStatus(err.status === 403 ? 'denied' : 'error');
        }
    };

    useEffect(() => {
        load();
    }, []);

    const createIncident = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');
        setMessage('');
        try {
            await platformApi.createIncident({
                organizationId: form.organizationId || null,
                title: form.title.trim(),
                details: form.details.trim(),
                category: form.category,
                severity: form.severity,
                reason: form.reason.trim(),
            });
            setForm({ organizationId: '', title: '', details: '', category: 'operational', severity: 'warning', reason: '' });
            setMessage('Incident recorded.');
            await load();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const resolveIncident = async (incident) => {
        setSaving(true);
        setError('');
        try {
            await platformApi.updateIncident(incident.id, { status: 'resolved', reason: 'Resolved from the incident dashboard' });
            setMessage('Incident resolved.');
            await load();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const updateRecovery = async (item, nextStatus) => {
        setSaving(true);
        setError('');
        try {
            await platformApi.updateRecovery(item.id, {
                status: nextStatus,
                reason: `Recovery checklist updated to ${nextStatus.replace('_', ' ')}`,
            });
            setMessage('Recovery checklist updated.');
            await load();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Container fluid="xxl">
            <div className="hk-pg-header pt-7">
                <h1 className="pg-title">Incidents</h1>
                <p>FR-SUP · Incident dashboard and recovery checklist.</p>
            </div>
            <div className="hk-pg-body">
                {status === 'loading' && <PageState variant="loading" title="Loading incidents" />}
                {status === 'denied' && <PageState variant="denied" description={error} />}
                {status === 'error' && <PageState variant="error" description={error} actionLabel="Retry" onAction={load} />}
                {status === 'ready' && overview && (
                    <>
                        {message && <HkAlert variant="success" className="mb-3">{message}</HkAlert>}
                        {error && <HkAlert variant="danger" className="mb-3">{error}</HkAlert>}
                        <HkAlert variant="info" className="mb-3">{overview.message}</HkAlert>
                        <Row>
                            {[
                                ['Open incidents', overview.open],
                                ['Critical open', overview.criticalOpen],
                                ['Resolved', overview.resolved],
                            ].map(([label, value]) => (
                                <Col md={4} key={label} className="mb-3">
                                    <Card className="card-border h-100">
                                        <Card.Body>
                                            <div className="text-muted fs-7">{label}</div>
                                            <div className="display-6">{value}</div>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                        <Row>
                            <Col lg={7} className="mb-3">
                                <Card className="card-border">
                                    <Card.Header><h6 className="mb-0">Incident records</h6></Card.Header>
                                    <Card.Body>
                                        {!records.length && <PageState variant="empty" title="No incidents recorded" description="Incidents appear after a Super Admin records one." />}
                                        {!!records.length && (
                                            <Table responsive className="mb-0">
                                                <thead>
                                                    <tr><th>Title</th><th>Category</th><th>Status</th><th></th></tr>
                                                </thead>
                                                <tbody>
                                                    {records.map((incident) => (
                                                        <tr key={incident.id}>
                                                            <td>
                                                                <div>{incident.title}</div>
                                                                <div className="text-muted fs-7">{incident.studioName || 'Platform'} · {formatWhen(incident.createdAt)}</div>
                                                            </td>
                                                            <td>{incident.category}</td>
                                                            <td><Badge bg={incident.status === 'resolved' ? 'success' : 'warning'}>{incident.status}</Badge></td>
                                                            <td className="text-end">
                                                                {incident.status !== 'resolved' && (
                                                                    <Button size="sm" variant="outline-primary" disabled={saving} onClick={() => resolveIncident(incident)}>Resolve</Button>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </Table>
                                        )}
                                    </Card.Body>
                                </Card>
                            </Col>
                            <Col lg={5} className="mb-3">
                                <Card className="card-border">
                                    <Card.Header><h6 className="mb-0">Record incident</h6></Card.Header>
                                    <Card.Body>
                                        <Form onSubmit={createIncident}>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Studio</Form.Label>
                                                <Form.Select value={form.organizationId} onChange={(e) => setForm({ ...form, organizationId: e.target.value })}>
                                                    <option value="">Platform-wide</option>
                                                    {studios.map((studio) => <option key={studio.id} value={studio.id}>{studio.displayName}</option>)}
                                                </Form.Select>
                                            </Form.Group>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Title</Form.Label>
                                                <Form.Control value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
                                            </Form.Group>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Category</Form.Label>
                                                <Form.Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                                                    <option value="failed_backup">Failed backup</option>
                                                    <option value="elevated_errors">Elevated errors</option>
                                                    <option value="cross_tenant">Cross-tenant incident</option>
                                                    <option value="operational">Operational</option>
                                                </Form.Select>
                                            </Form.Group>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Severity</Form.Label>
                                                <Form.Select value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
                                                    <option value="info">Info</option>
                                                    <option value="warning">Warning</option>
                                                    <option value="critical">Critical</option>
                                                </Form.Select>
                                            </Form.Group>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Details</Form.Label>
                                                <Form.Control as="textarea" rows={2} value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} />
                                            </Form.Group>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Reason</Form.Label>
                                                <Form.Control value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} required />
                                            </Form.Group>
                                            <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Saving…' : 'Save incident'}</Button>
                                        </Form>
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>
                        <Card className="card-border">
                            <Card.Header><h6 className="mb-0">Recovery checklist</h6></Card.Header>
                            <Card.Body>
                                {!overview.recovery.length && <PageState variant="empty" title="No recovery items" />}
                                {!!overview.recovery.length && (
                                    <Table responsive className="mb-0">
                                        <thead>
                                            <tr><th>Item</th><th>Status</th><th></th></tr>
                                        </thead>
                                        <tbody>
                                            {overview.recovery.map((item) => (
                                                <tr key={item.id}>
                                                    <td>
                                                        <div>{item.title}</div>
                                                        <div className="text-muted fs-7">{item.description}</div>
                                                        <div className="text-muted fs-7">{item.reason || 'No Super Admin record yet'}</div>
                                                    </td>
                                                    <td>{item.status}</td>
                                                    <td className="text-end">
                                                        <Button size="sm" variant="outline-light" className="me-2" disabled={saving} onClick={() => updateRecovery(item, 'blocked')}>Mark blocked</Button>
                                                        <Button size="sm" variant="outline-primary" disabled={saving} onClick={() => updateRecovery(item, 'completed')}>Mark completed</Button>
                                                    </td>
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

export default IncidentsPage;

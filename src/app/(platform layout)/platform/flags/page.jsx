'use client';

import { useEffect, useState } from 'react';
import { Badge, Button, Card, Container, Form, Modal, Table } from 'react-bootstrap';
import PageState from '@/components/feedback/PageState';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import { platformApi } from '@/lib/api';

const formatWhen = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

const FlagsPage = () => {
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [data, setData] = useState(null);
    const [pending, setPending] = useState(null);
    const [reason, setReason] = useState('');
    const [saving, setSaving] = useState(false);

    const load = () => {
        setStatus('loading');
        setError('');
        platformApi.flags()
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

    const confirmUpdate = async () => {
        if (!pending) return;
        if (reason.trim().length < 3) {
            setError('Enter a reason of at least 3 characters.');
            return;
        }
        setSaving(true);
        setError('');
        try {
            await platformApi.updateFlag(pending.id, { enabled: !pending.enabled, reason: reason.trim() });
            setMessage(`${pending.name} is now ${pending.enabled ? 'disabled' : 'enabled'}.`);
            setPending(null);
            setReason('');
            load();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Container fluid="xxl">
            <div className="hk-pg-header pt-7">
                <h1 className="pg-title">Feature flags</h1>
                <p>ADM-03 · Capabilities and rollout for documented optional integrations.</p>
            </div>
            <div className="hk-pg-body">
                {status === 'loading' && <PageState variant="loading" title="Loading feature flags" />}
                {status === 'denied' && <PageState variant="denied" description={error} />}
                {status === 'error' && <PageState variant="error" description={error} actionLabel="Retry" onAction={load} />}
                {status === 'ready' && data && (
                    <>
                        {message && <HkAlert variant="success" className="mb-3">{message}</HkAlert>}
                        {error && <HkAlert variant="danger" className="mb-3">{error}</HkAlert>}
                        <HkAlert variant="info" className="mb-3">{data.message}</HkAlert>
                        <Card className="card-border">
                            <Card.Header><h6 className="mb-0">Documented optional integrations</h6></Card.Header>
                            <Card.Body>
                                {!data.flags.length && <PageState variant="empty" title="No feature flags" description="Documented optional integrations will appear here." />}
                                {!!data.flags.length && (
                                    <Table responsive className="mb-0">
                                        <thead>
                                            <tr>
                                                <th>Capability</th>
                                                <th>Status</th>
                                                <th>Last change</th>
                                                <th></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.flags.map((flag) => (
                                                <tr key={flag.id}>
                                                    <td>
                                                        <div className="fw-medium">{flag.name}</div>
                                                        <div className="text-muted fs-7">{flag.description}</div>
                                                    </td>
                                                    <td><Badge bg={flag.enabled ? 'success' : 'secondary'}>{flag.enabled ? 'Enabled' : 'Disabled'}</Badge></td>
                                                    <td>
                                                        <div>{flag.updatedByEmail || '—'}</div>
                                                        <div className="text-muted fs-7">{flag.updatedReason || 'No Super Admin change yet'}</div>
                                                        <div className="text-muted fs-7">{formatWhen(flag.updatedAt)}</div>
                                                    </td>
                                                    <td className="text-end">
                                                        <Button
                                                            size="sm"
                                                            variant={flag.enabled ? 'outline-danger' : 'outline-primary'}
                                                            onClick={() => { setPending(flag); setReason(''); setError(''); }}
                                                        >
                                                            {flag.enabled ? 'Disable' : 'Enable'}
                                                        </Button>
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
            <Modal show={Boolean(pending)} onHide={() => !saving && setPending(null)} centered>
                <Modal.Header className="header-wth-bg-inv">
                    <Modal.Title as="h5">{pending?.enabled ? 'Disable this capability?' : 'Enable this capability?'}</Modal.Title>
                    <Button bsPrefix="btn-close" className="text-white" onClick={() => setPending(null)} disabled={saving}>
                        <span aria-hidden="true">×</span>
                    </Button>
                </Modal.Header>
                <Modal.Body>
                    <p>{pending?.name}</p>
                    <p className="text-muted">Enabling a flag does not create provider credentials or live accounts.</p>
                    <Form.Group>
                        <Form.Label>Reason</Form.Label>
                        <Form.Control as="textarea" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="outline-light" onClick={() => setPending(null)} disabled={saving}>Cancel</Button>
                    <Button variant="primary" onClick={confirmUpdate} disabled={saving}>{saving ? 'Saving…' : 'Confirm'}</Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default FlagsPage;

'use client';

import { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Container, Form, Modal, Row, Table } from 'react-bootstrap';
import PageState from '@/components/feedback/PageState';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import { platformApi } from '@/lib/api';

const formatWhen = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

const SupportPage = () => {
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [overview, setOverview] = useState(null);
    const [tickets, setTickets] = useState([]);
    const [flags, setFlags] = useState([]);
    const [studios, setStudios] = useState([]);
    const [members, setMembers] = useState([]);
    const [ticketForm, setTicketForm] = useState({ organizationId: '', subject: '', details: '', reason: '' });
    const [flagForm, setFlagForm] = useState({ organizationId: '', label: '', severity: 'warning', reason: '' });
    const [supportForm, setSupportForm] = useState({ organizationId: '', userId: '', reason: '' });
    const [pendingSupport, setPendingSupport] = useState(false);
    const [saving, setSaving] = useState(false);

    const load = async () => {
        setStatus('loading');
        setError('');
        try {
            const [summary, ticketPayload, flagPayload, studioPayload] = await Promise.all([
                platformApi.support(),
                platformApi.listTickets(),
                platformApi.listFlags({ active: true }),
                platformApi.listStudios(),
            ]);
            setOverview(summary.data);
            setTickets(ticketPayload.data || []);
            setFlags(flagPayload.data || []);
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

    const loadMembers = async (organizationId) => {
        setSupportForm((current) => ({ ...current, organizationId, userId: '' }));
        if (!organizationId) {
            setMembers([]);
            return;
        }
        const payload = await platformApi.getStudio(organizationId);
        setMembers((payload.data.members || []).filter((member) => member.status === 'active'));
    };

    const createTicket = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');
        setMessage('');
        try {
            await platformApi.createTicket({
                organizationId: ticketForm.organizationId || null,
                subject: ticketForm.subject.trim(),
                details: ticketForm.details.trim(),
                reason: ticketForm.reason.trim(),
            });
            setTicketForm({ organizationId: '', subject: '', details: '', reason: '' });
            setMessage('Support ticket recorded.');
            await load();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const resolveTicket = async (ticket) => {
        setSaving(true);
        setError('');
        try {
            await platformApi.updateTicket(ticket.id, { status: 'resolved', reason: 'Resolved from the support console' });
            setMessage('Ticket resolved.');
            await load();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const createFlag = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');
        try {
            await platformApi.createFlag({
                organizationId: flagForm.organizationId,
                label: flagForm.label.trim(),
                severity: flagForm.severity,
                reason: flagForm.reason.trim(),
            });
            setFlagForm({ organizationId: '', label: '', severity: 'warning', reason: '' });
            setMessage('Support flag recorded.');
            await load();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const clearFlag = async (flag) => {
        setSaving(true);
        setError('');
        try {
            await platformApi.clearFlag(flag.id, { reason: 'Flag cleared from the support console' });
            setMessage('Support flag cleared.');
            await load();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const startSupportSession = async () => {
        setSaving(true);
        setError('');
        try {
            await platformApi.startImpersonation({
                organizationId: supportForm.organizationId,
                userId: supportForm.userId,
                reason: supportForm.reason.trim(),
                confirmed: true,
            });
            window.location.assign('/dashboard');
        } catch (err) {
            setError(err.message);
            setSaving(false);
            setPendingSupport(false);
        }
    };

    return (
        <Container fluid="xxl">
            <div className="hk-pg-header pt-7">
                <h1 className="pg-title">Support</h1>
                <p>FR-ADM · Support requests, studio flags, and time-limited support access.</p>
            </div>
            <div className="hk-pg-body">
                {status === 'loading' && <PageState variant="loading" title="Loading support" />}
                {status === 'denied' && <PageState variant="denied" description={error} />}
                {status === 'error' && <PageState variant="error" description={error} actionLabel="Retry" onAction={load} />}
                {status === 'ready' && overview && (
                    <>
                        {message && <HkAlert variant="success" className="mb-3">{message}</HkAlert>}
                        {error && <HkAlert variant="danger" className="mb-3">{error}</HkAlert>}
                        <HkAlert variant="info" className="mb-3">{overview.message}</HkAlert>
                        <Row>
                            {[
                                ['Open tickets', overview.openTickets],
                                ['Active flags', overview.activeFlags],
                                ['Active support sessions', overview.activeImpersonations],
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
                                    <Card.Header><h6 className="mb-0">Support tickets</h6></Card.Header>
                                    <Card.Body>
                                        {!tickets.length && <PageState variant="empty" title="No support tickets" description="Tickets appear after a Super Admin records one." />}
                                        {!!tickets.length && (
                                            <Table responsive className="mb-0">
                                                <thead>
                                                    <tr><th>Subject</th><th>Studio</th><th>Status</th><th></th></tr>
                                                </thead>
                                                <tbody>
                                                    {tickets.map((ticket) => (
                                                        <tr key={ticket.id}>
                                                            <td>{ticket.subject}</td>
                                                            <td>{ticket.studioName || 'Platform'}</td>
                                                            <td><Badge bg={ticket.status === 'resolved' ? 'success' : 'warning'}>{ticket.status}</Badge></td>
                                                            <td className="text-end">
                                                                {ticket.status !== 'resolved' && (
                                                                    <Button size="sm" variant="outline-primary" disabled={saving} onClick={() => resolveTicket(ticket)}>Resolve</Button>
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
                                    <Card.Header><h6 className="mb-0">Record ticket</h6></Card.Header>
                                    <Card.Body>
                                        <Form onSubmit={createTicket}>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Studio</Form.Label>
                                                <Form.Select value={ticketForm.organizationId} onChange={(e) => setTicketForm({ ...ticketForm, organizationId: e.target.value })}>
                                                    <option value="">Platform-wide</option>
                                                    {studios.map((studio) => <option key={studio.id} value={studio.id}>{studio.displayName}</option>)}
                                                </Form.Select>
                                            </Form.Group>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Subject</Form.Label>
                                                <Form.Control value={ticketForm.subject} onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })} required />
                                            </Form.Group>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Details</Form.Label>
                                                <Form.Control as="textarea" rows={2} value={ticketForm.details} onChange={(e) => setTicketForm({ ...ticketForm, details: e.target.value })} />
                                            </Form.Group>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Reason</Form.Label>
                                                <Form.Control value={ticketForm.reason} onChange={(e) => setTicketForm({ ...ticketForm, reason: e.target.value })} required />
                                            </Form.Group>
                                            <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Saving…' : 'Save ticket'}</Button>
                                        </Form>
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>
                        <Row>
                            <Col lg={7} className="mb-3">
                                <Card className="card-border">
                                    <Card.Header><h6 className="mb-0">Active support flags</h6></Card.Header>
                                    <Card.Body>
                                        {!flags.length && <PageState variant="empty" title="No active support flags" description="Flags recorded for a studio will appear here." />}
                                        {!!flags.length && (
                                            <Table responsive className="mb-0">
                                                <thead>
                                                    <tr><th>Flag</th><th>Studio</th><th>Severity</th><th></th></tr>
                                                </thead>
                                                <tbody>
                                                    {flags.map((flag) => (
                                                        <tr key={flag.id}>
                                                            <td>{flag.label}</td>
                                                            <td>{flag.studioName}</td>
                                                            <td>{flag.severity}</td>
                                                            <td className="text-end">
                                                                <Button size="sm" variant="outline-danger" disabled={saving} onClick={() => clearFlag(flag)}>Clear</Button>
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
                                <Card className="card-border mb-3">
                                    <Card.Header><h6 className="mb-0">Add support flag</h6></Card.Header>
                                    <Card.Body>
                                        <Form onSubmit={createFlag}>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Studio</Form.Label>
                                                <Form.Select value={flagForm.organizationId} onChange={(e) => setFlagForm({ ...flagForm, organizationId: e.target.value })} required>
                                                    <option value="">Select studio</option>
                                                    {studios.map((studio) => <option key={studio.id} value={studio.id}>{studio.displayName}</option>)}
                                                </Form.Select>
                                            </Form.Group>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Label</Form.Label>
                                                <Form.Control value={flagForm.label} onChange={(e) => setFlagForm({ ...flagForm, label: e.target.value })} required />
                                            </Form.Group>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Severity</Form.Label>
                                                <Form.Select value={flagForm.severity} onChange={(e) => setFlagForm({ ...flagForm, severity: e.target.value })}>
                                                    <option value="info">Info</option>
                                                    <option value="warning">Warning</option>
                                                    <option value="critical">Critical</option>
                                                </Form.Select>
                                            </Form.Group>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Reason</Form.Label>
                                                <Form.Control value={flagForm.reason} onChange={(e) => setFlagForm({ ...flagForm, reason: e.target.value })} required />
                                            </Form.Group>
                                            <Button type="submit" variant="primary" disabled={saving}>Save flag</Button>
                                        </Form>
                                    </Card.Body>
                                </Card>
                                <Card className="card-border">
                                    <Card.Header><h6 className="mb-0">Sensitive support access</h6></Card.Header>
                                    <Card.Body>
                                        <p className="text-muted">This starts a 30-minute session as the selected studio member. The session is visible, audited, and can be ended.</p>
                                        <Form onSubmit={(event) => { event.preventDefault(); if (supportForm.reason.trim().length >= 3) setPendingSupport(true); else setError('Enter a reason of at least 3 characters.'); }}>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Studio</Form.Label>
                                                <Form.Select value={supportForm.organizationId} onChange={(e) => loadMembers(e.target.value)} required>
                                                    <option value="">Select studio</option>
                                                    {studios.map((studio) => <option key={studio.id} value={studio.id}>{studio.displayName}</option>)}
                                                </Form.Select>
                                            </Form.Group>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Member</Form.Label>
                                                <Form.Select value={supportForm.userId} onChange={(e) => setSupportForm({ ...supportForm, userId: e.target.value })} required>
                                                    <option value="">Select member</option>
                                                    {members.map((member) => <option key={member.userId} value={member.userId}>{member.name} · {member.role}</option>)}
                                                </Form.Select>
                                            </Form.Group>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Reason</Form.Label>
                                                <Form.Control as="textarea" rows={2} value={supportForm.reason} onChange={(e) => setSupportForm({ ...supportForm, reason: e.target.value })} required />
                                            </Form.Group>
                                            <Button type="submit" variant="danger" disabled={saving}>Start support session</Button>
                                        </Form>
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>
                    </>
                )}
            </div>
            <Modal show={pendingSupport} onHide={() => !saving && setPendingSupport(false)} centered>
                <Modal.Header className="header-wth-bg-inv">
                    <Modal.Title as="h5">Start a support session?</Modal.Title>
                    <Button bsPrefix="btn-close" className="text-white" onClick={() => setPendingSupport(false)} disabled={saving}>
                        <span aria-hidden="true">×</span>
                    </Button>
                </Modal.Header>
                <Modal.Body>
                    <p className="mb-2">You will act as the selected studio member for up to 30 minutes. The session is labeled and written to the audit log.</p>
                    <p className="mb-0"><strong>Reason:</strong> {supportForm.reason.trim()}</p>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="outline-light" onClick={() => setPendingSupport(false)} disabled={saving}>Cancel</Button>
                    <Button variant="danger" onClick={startSupportSession} disabled={saving}>{saving ? 'Starting…' : 'Confirm'}</Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default SupportPage;

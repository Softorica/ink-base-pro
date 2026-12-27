'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Badge, Button, Card, Col, Container, Form, Modal, Row, Table } from 'react-bootstrap';
import PageState from '@/components/feedback/PageState';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import { platformApi } from '@/lib/api';

const STATUS_BADGE = {
    trial: 'info',
    active: 'success',
    past_due: 'warning',
    cancelled: 'secondary',
    expired: 'danger',
};

const STATUS_LABEL = {
    trial: 'Trial',
    active: 'Active',
    past_due: 'Past due',
    cancelled: 'Cancelled',
    expired: 'Expired',
};

const ACTION_LABEL = {
    'platform.subscription.trial_started': 'Trial started',
    'platform.subscription.cancelled': 'Cancelled',
    'platform.subscription.expired': 'Expired',
    'platform.subscription.plan_changed': 'Plan changed',
};

const formatWhen = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

const SubscriptionDetailPage = () => {
    const params = useParams();
    const subscriptionId = params.id;
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [record, setRecord] = useState(null);
    const [plans, setPlans] = useState([]);
    const [reason, setReason] = useState('');
    const [planId, setPlanId] = useState('');
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [pendingStatus, setPendingStatus] = useState('');

    const load = async () => {
        setStatus('loading');
        setError('');
        try {
            const [detail, catalog] = await Promise.all([
                platformApi.getSubscription(subscriptionId),
                platformApi.listPlans(),
            ]);
            setRecord(detail.data);
            setPlans(catalog.data || []);
            setPlanId(detail.data.planId);
            setStatus('ready');
        } catch (err) {
            setError(err.message);
            setStatus(err.status === 403 ? 'denied' : 'error');
        }
    };

    useEffect(() => {
        if (subscriptionId) load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [subscriptionId]);

    const requestStatusChange = (nextStatus) => {
        setError('');
        setMessage('');
        if (reason.trim().length < 3) {
            setError('Enter a reason of at least 3 characters.');
            return;
        }
        setPendingStatus(nextStatus);
    };

    const changeStatus = async () => {
        if (!pendingStatus) return;
        setSaving(true);
        setError('');
        setMessage('');
        try {
            const payload = await platformApi.changeSubscriptionStatus(subscriptionId, {
                status: pendingStatus,
                reason: reason.trim(),
            });
            setRecord(payload.data);
            setMessage(pendingStatus === 'cancelled' ? 'Subscription cancelled.' : 'Trial marked expired.');
            setReason('');
            setPendingStatus('');
        } catch (err) {
            setError(err.message);
            setPendingStatus('');
        } finally {
            setSaving(false);
        }
    };

    const changePlan = async (event) => {
        event.preventDefault();
        if (reason.trim().length < 3) {
            setError('Enter a reason of at least 3 characters.');
            return;
        }
        setSaving(true);
        setError('');
        setMessage('');
        try {
            const payload = await platformApi.changeSubscriptionPlan(subscriptionId, {
                planId,
                reason: reason.trim(),
            });
            setRecord(payload.data);
            setMessage('Trial plan updated. No payment was collected.');
            setReason('');
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Container fluid="xxl">
            <div className="hk-pg-header pt-7">
                <div className="d-flex flex-wrap justify-content-between">
                    <div>
                        <h1 className="pg-title">{record?.studioName || 'Subscription detail'}</h1>
                        <p>Platform subscription lifecycle. Paid activation requires Stripe Billing.</p>
                    </div>
                    <Button as={Link} href="/platform/subscriptions" variant="outline-light">Back to subscriptions</Button>
                </div>
            </div>
            <div className="hk-pg-body">
                {status === 'loading' && <PageState variant="loading" title="Loading subscription" />}
                {status === 'denied' && <PageState variant="denied" description={error} />}
                {status === 'error' && (
                    <PageState variant="error" description={error} actionLabel="Retry" onAction={load} />
                )}
                {status === 'ready' && record && (
                    <Row>
                        <Col lg={7} className="mb-3">
                            <Card className="card-border mb-3">
                                <Card.Header className="d-flex justify-content-between align-items-center">
                                    <h6 className="mb-0">Subscription</h6>
                                    <Badge bg={STATUS_BADGE[record.status] || 'secondary'}>
                                        {STATUS_LABEL[record.status] || record.status}
                                    </Badge>
                                </Card.Header>
                                <Card.Body>
                                    <p className="mb-1"><strong>Studio:</strong> <Link href={`/platform/studios/${record.organizationId}`}>{record.studioName}</Link></p>
                                    <p className="mb-1"><strong>Plan:</strong> {record.planName} ({record.planCode})</p>
                                    <p className="mb-1"><strong>Billing email:</strong> {record.billingEmail || '—'}</p>
                                    <p className="mb-1"><strong>Trial ends:</strong> {formatWhen(record.trialEndsAt)}</p>
                                    <p className="mb-1"><strong>Current period end:</strong> {formatWhen(record.currentPeriodEnd)}</p>
                                    <p className="mb-1"><strong>Cancelled:</strong> {formatWhen(record.cancelledAt)}</p>
                                    <p className="mb-1"><strong>Provider:</strong> {record.provider === 'none' ? 'Not connected' : record.provider}</p>
                                    <p className="mb-0"><strong>Status reason:</strong> {record.statusReason || '—'}</p>
                                </Card.Body>
                            </Card>
                            <Card className="card-border mb-3">
                                <Card.Header><h6 className="mb-0">Platform invoices</h6></Card.Header>
                                <Card.Body>
                                    {!record.invoices?.length && (
                                        <PageState
                                            variant="unavailable"
                                            title="No invoices for this subscription"
                                            description="Stripe Billing is not configured, so paid invoices are not created."
                                        />
                                    )}
                                    {!!record.invoices?.length && (
                                        <Table responsive className="mb-0">
                                            <thead>
                                                <tr><th>Number</th><th>Amount</th><th>Status</th><th>Issued</th></tr>
                                            </thead>
                                            <tbody>
                                                {record.invoices.map((invoice) => (
                                                    <tr key={invoice.id}>
                                                        <td>{invoice.number}</td>
                                                        <td>{invoice.currency} {invoice.amount}</td>
                                                        <td>{invoice.status}</td>
                                                        <td>{formatWhen(invoice.issuedAt)}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </Table>
                                    )}
                                </Card.Body>
                            </Card>
                            <Card className="card-border">
                                <Card.Header><h6 className="mb-0">Subscription history</h6></Card.Header>
                                <Card.Body>
                                    {!record.statusHistory?.length && (
                                        <PageState variant="empty" title="No subscription changes yet" />
                                    )}
                                    {!!record.statusHistory?.length && (
                                        <Table responsive className="mb-0">
                                            <thead>
                                                <tr><th>Action</th><th>Actor</th><th>Reason</th><th>When</th></tr>
                                            </thead>
                                            <tbody>
                                                {record.statusHistory.map((item) => (
                                                    <tr key={item.id}>
                                                        <td>{ACTION_LABEL[item.action] || item.action}</td>
                                                        <td>{item.actorEmail || 'System'}</td>
                                                        <td>{item.reason || '—'}</td>
                                                        <td>{formatWhen(item.createdAt)}</td>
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
                                <Card.Header><h6 className="mb-0">Lifecycle</h6></Card.Header>
                                <Card.Body>
                                    {message && <HkAlert variant="success" className="mb-3">{message}</HkAlert>}
                                    {error && status === 'ready' && <HkAlert variant="danger" className="mb-3">{error}</HkAlert>}
                                    <HkAlert variant="warning" className="mb-3">
                                        Active and past-due states require a verified Stripe Billing event. They cannot be set from this console while billing is disconnected.
                                    </HkAlert>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Reason</Form.Label>
                                        <Form.Control
                                            as="textarea"
                                            rows={3}
                                            value={reason}
                                            onChange={(e) => setReason(e.target.value)}
                                            placeholder="Required for cancel, expire, and trial plan changes"
                                        />
                                    </Form.Group>
                                    <div className="d-flex flex-wrap gap-2 mb-3">
                                        {record.status === 'trial' && (
                                            <Button variant="outline-danger" disabled={saving} onClick={() => requestStatusChange('expired')}>
                                                Mark trial expired
                                            </Button>
                                        )}
                                        {['trial', 'active', 'past_due'].includes(record.status) && (
                                            <Button variant="danger" disabled={saving} onClick={() => requestStatusChange('cancelled')}>
                                                Cancel subscription
                                            </Button>
                                        )}
                                    </div>
                                    {record.status === 'trial' && (
                                        <Form onSubmit={changePlan}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Change trial plan</Form.Label>
                                                <Form.Select value={planId} onChange={(e) => setPlanId(e.target.value)}>
                                                    {plans.filter((plan) => plan.isActive).map((plan) => (
                                                        <option key={plan.id} value={plan.id}>{plan.name}</option>
                                                    ))}
                                                </Form.Select>
                                            </Form.Group>
                                            <Button type="submit" variant="primary" disabled={saving}>Update trial plan</Button>
                                        </Form>
                                    )}
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                )}
            </div>
            <Modal show={Boolean(pendingStatus)} onHide={() => !saving && setPendingStatus('')} centered>
                <Modal.Header className="header-wth-bg-inv">
                    <Modal.Title as="h5">{pendingStatus === 'cancelled' ? 'Cancel this subscription?' : 'Mark this trial expired?'}</Modal.Title>
                    <Button bsPrefix="btn-close" className="text-white" onClick={() => setPendingStatus('')} disabled={saving}>
                        <span aria-hidden="true">×</span>
                    </Button>
                </Modal.Header>
                <Modal.Body>
                    <p className="mb-2">This records an administrative lifecycle change. It does not create a payment or invoice.</p>
                    <p className="mb-0"><strong>Reason:</strong> {reason.trim()}</p>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="outline-light" onClick={() => setPendingStatus('')} disabled={saving}>Cancel</Button>
                    <Button variant="danger" onClick={changeStatus} disabled={saving}>{saving ? 'Saving…' : 'Confirm'}</Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default SubscriptionDetailPage;

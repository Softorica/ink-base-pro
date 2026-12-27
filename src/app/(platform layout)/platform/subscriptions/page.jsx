'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Badge, Button, Card, Col, Container, Form, Nav, Pagination, Row, Table } from 'react-bootstrap';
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

const formatWhen = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

const emptyPlan = {
    code: '',
    name: '',
    description: '',
    billingInterval: 'month',
    amount: '',
    branchLimit: '',
    reason: '',
};

const SubscriptionsPage = () => {
    const [tab, setTab] = useState('overview');
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [overview, setOverview] = useState(null);
    const [plans, setPlans] = useState([]);
    const [records, setRecords] = useState([]);
    const [recordPagination, setRecordPagination] = useState(null);
    const [invoices, setInvoices] = useState([]);
    const [invoicePagination, setInvoicePagination] = useState(null);
    const [studios, setStudios] = useState([]);
    const [query, setQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [applied, setApplied] = useState({ q: '', status: '' });
    const [planForm, setPlanForm] = useState(emptyPlan);
    const [trialForm, setTrialForm] = useState({
        organizationId: '',
        planId: '',
        trialEndsAt: '',
        billingEmail: '',
        reason: '',
    });
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const loadOverview = async () => {
        const payload = await platformApi.subscriptions();
        setOverview(payload.data);
        setPlans(payload.data.plans || []);
        return payload.data;
    };

    const loadRecords = async (page = 1, filters = applied) => {
        const payload = await platformApi.listSubscriptionRecords({ q: filters.q, status: filters.status, page });
        setRecords(payload.data || []);
        setRecordPagination(payload.pagination || null);
    };

    const loadInvoices = async (page = 1) => {
        const payload = await platformApi.listInvoices({ page });
        setInvoices(payload.data || []);
        setInvoicePagination(payload.pagination || null);
    };

    const loadStudios = async () => {
        const payload = await platformApi.listStudios({ page: 1 });
        setStudios(payload.data || []);
    };

    const load = async () => {
        setStatus('loading');
        setError('');
        try {
            await Promise.all([loadOverview(), loadRecords(1, applied), loadInvoices(1), loadStudios()]);
            setStatus('ready');
        } catch (err) {
            setError(err.message);
            setStatus(err.status === 403 ? 'denied' : 'error');
        }
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const createPlan = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');
        setMessage('');
        try {
            await platformApi.createPlan({
                code: planForm.code.trim(),
                name: planForm.name.trim(),
                description: planForm.description.trim(),
                billingInterval: planForm.billingInterval,
                amount: planForm.amount,
                branchLimit: planForm.branchLimit ? Number(planForm.branchLimit) : null,
                reason: planForm.reason.trim(),
            });
            setPlanForm(emptyPlan);
            setMessage('Local plan catalog record saved. This is not a Stripe product.');
            await loadOverview();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const startTrial = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');
        setMessage('');
        try {
            const payload = await platformApi.startTrial({
                organizationId: trialForm.organizationId,
                planId: trialForm.planId,
                trialEndsAt: new Date(trialForm.trialEndsAt).toISOString(),
                billingEmail: trialForm.billingEmail.trim(),
                reason: trialForm.reason.trim(),
            });
            setTrialForm({ organizationId: '', planId: '', trialEndsAt: '', billingEmail: '', reason: '' });
            setMessage('Local trial started. No payment was collected.');
            await Promise.all([loadOverview(), loadRecords(1, applied)]);
            return payload;
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const searchRecords = (event) => {
        event.preventDefault();
        const next = { q: query.trim(), status: statusFilter };
        setApplied(next);
        loadRecords(1, next).catch((err) => {
            setError(err.message);
            setStatus(err.status === 403 ? 'denied' : 'error');
        });
    };

    return (
        <Container fluid="xxl">
            <div className="hk-pg-header pt-7">
                <h1 className="pg-title">Subscriptions and billing</h1>
                <p>ADM-01 · Platform plans, studio subscription records, and billing history.</p>
            </div>
            <div className="hk-pg-body">
                {status === 'loading' && <PageState variant="loading" title="Loading subscriptions" screenId="ADM-01" />}
                {status === 'denied' && <PageState variant="denied" description={error} screenId="ADM-01" />}
                {status === 'error' && (
                    <PageState variant="error" description={error} screenId="ADM-01" actionLabel="Retry" onAction={load} />
                )}
                {status === 'ready' && overview && (
                    <>
                        <HkAlert variant="warning" className="mb-3">
                            {overview.message}
                        </HkAlert>
                        {message && <HkAlert variant="success" className="mb-3">{message}</HkAlert>}
                        {error && <HkAlert variant="danger" className="mb-3">{error}</HkAlert>}
                        <Nav variant="tabs" className="mb-3">
                            {[
                                ['overview', 'Overview'],
                                ['plans', 'Plan catalog'],
                                ['records', 'Studio subscriptions'],
                                ['invoices', 'Billing history'],
                            ].map(([key, label]) => (
                                <Nav.Item key={key}>
                                    <Nav.Link active={tab === key} onClick={() => setTab(key)}>{label}</Nav.Link>
                                </Nav.Item>
                            ))}
                        </Nav>
                        {tab === 'overview' && (
                            <>
                                <Row>
                                    {[
                                        ['Trial', overview.counts.trial],
                                        ['Active', overview.counts.active],
                                        ['Past due', overview.counts.past_due],
                                        ['Cancelled', overview.counts.cancelled],
                                        ['Expired', overview.counts.expired],
                                        ['Total records', overview.counts.total],
                                    ].map(([label, value]) => (
                                        <Col md={4} xl={2} key={label} className="mb-3">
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
                                    <Card.Header><h6 className="mb-0">Recent subscription records</h6></Card.Header>
                                    <Card.Body>
                                        {!overview.records.length && (
                                            <PageState
                                                variant="empty"
                                                title="No subscription records"
                                                description="Start a local trial after a plan catalog record exists. Paid activation stays unavailable until Stripe Billing is connected."
                                            />
                                        )}
                                        {!!overview.records.length && (
                                            <Table responsive className="mb-0">
                                                <thead>
                                                    <tr><th>Studio</th><th>Plan</th><th>Status</th><th>Trial ends</th><th></th></tr>
                                                </thead>
                                                <tbody>
                                                    {overview.records.map((item) => (
                                                        <tr key={item.id}>
                                                            <td>{item.studioName}</td>
                                                            <td>{item.planName}</td>
                                                            <td>
                                                                <Badge bg={STATUS_BADGE[item.status] || 'secondary'}>
                                                                    {STATUS_LABEL[item.status] || item.status}
                                                                </Badge>
                                                            </td>
                                                            <td>{formatWhen(item.trialEndsAt)}</td>
                                                            <td className="text-end">
                                                                <Button as={Link} href={`/platform/subscriptions/${item.id}`} size="sm" variant="outline-primary">Open</Button>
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
                        {tab === 'plans' && (
                            <Row>
                                <Col lg={7} className="mb-3">
                                    <Card className="card-border">
                                        <Card.Header><h6 className="mb-0">Admin plan catalog</h6></Card.Header>
                                        <Card.Body>
                                            <p className="text-muted">{overview.planCatalogNote}</p>
                                            {!plans.length && (
                                                <PageState
                                                    variant="empty"
                                                    title="No plans recorded"
                                                    description="Founders have not approved live prices. Add a local catalog record only when you need to track a draft plan."
                                                />
                                            )}
                                            {!!plans.length && (
                                                <Table responsive className="mb-0">
                                                    <thead>
                                                        <tr><th>Plan</th><th>Interval</th><th>Amount</th><th>Branches</th><th>Status</th></tr>
                                                    </thead>
                                                    <tbody>
                                                        {plans.map((plan) => (
                                                            <tr key={plan.id}>
                                                                <td>
                                                                    <div className="fw-medium">{plan.name}</div>
                                                                    <div className="fs-8 text-muted">{plan.code}</div>
                                                                </td>
                                                                <td>{plan.billingInterval}</td>
                                                                <td>{plan.currency} {plan.amount}</td>
                                                                <td>{plan.branchLimit || '—'}</td>
                                                                <td>{plan.isActive ? 'Active' : 'Inactive'}</td>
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
                                        <Card.Header><h6 className="mb-0">Add local plan</h6></Card.Header>
                                        <Card.Body>
                                            <Form onSubmit={createPlan}>
                                                <Form.Group className="mb-2">
                                                    <Form.Label>Code</Form.Label>
                                                    <Form.Control value={planForm.code} onChange={(e) => setPlanForm({ ...planForm, code: e.target.value })} required />
                                                </Form.Group>
                                                <Form.Group className="mb-2">
                                                    <Form.Label>Name</Form.Label>
                                                    <Form.Control value={planForm.name} onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })} required />
                                                </Form.Group>
                                                <Form.Group className="mb-2">
                                                    <Form.Label>Description</Form.Label>
                                                    <Form.Control value={planForm.description} onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })} />
                                                </Form.Group>
                                                <Form.Group className="mb-2">
                                                    <Form.Label>Interval</Form.Label>
                                                    <Form.Select value={planForm.billingInterval} onChange={(e) => setPlanForm({ ...planForm, billingInterval: e.target.value })}>
                                                        <option value="month">Month</option>
                                                        <option value="year">Year</option>
                                                    </Form.Select>
                                                </Form.Group>
                                                <Form.Group className="mb-2">
                                                    <Form.Label>Amount (USD)</Form.Label>
                                                    <Form.Control type="number" min="0" step="0.01" value={planForm.amount} onChange={(e) => setPlanForm({ ...planForm, amount: e.target.value })} required />
                                                </Form.Group>
                                                <Form.Group className="mb-2">
                                                    <Form.Label>Branch limit</Form.Label>
                                                    <Form.Control type="number" min="1" value={planForm.branchLimit} onChange={(e) => setPlanForm({ ...planForm, branchLimit: e.target.value })} />
                                                </Form.Group>
                                                <Form.Group className="mb-3">
                                                    <Form.Label>Reason</Form.Label>
                                                    <Form.Control as="textarea" rows={2} value={planForm.reason} onChange={(e) => setPlanForm({ ...planForm, reason: e.target.value })} required />
                                                </Form.Group>
                                                <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Saving…' : 'Save plan'}</Button>
                                            </Form>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            </Row>
                        )}
                        {tab === 'records' && (
                            <>
                                <Card className="card-border mb-3">
                                    <Card.Body>
                                        <Form onSubmit={searchRecords}>
                                            <Row className="g-2">
                                                <Col md={6}>
                                                    <Form.Label className="fs-8">Studio, plan, or billing email</Form.Label>
                                                    <Form.Control value={query} onChange={(e) => setQuery(e.target.value)} />
                                                </Col>
                                                <Col md={3}>
                                                    <Form.Label className="fs-8">Status</Form.Label>
                                                    <Form.Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                                                        <option value="">All statuses</option>
                                                        <option value="trial">Trial</option>
                                                        <option value="active">Active</option>
                                                        <option value="past_due">Past due</option>
                                                        <option value="cancelled">Cancelled</option>
                                                        <option value="expired">Expired</option>
                                                    </Form.Select>
                                                </Col>
                                                <Col md={3} className="d-flex align-items-end">
                                                    <Button variant="primary" type="submit" className="w-100">Search</Button>
                                                </Col>
                                            </Row>
                                        </Form>
                                    </Card.Body>
                                </Card>
                                <Row>
                                    <Col lg={7} className="mb-3">
                                        <Card className="card-border">
                                            <Card.Header><h6 className="mb-0">Studio subscriptions</h6></Card.Header>
                                            <Card.Body>
                                                {!records.length && (
                                                    <PageState variant="empty" title="No subscription records" description="No studio subscription matches this view." />
                                                )}
                                                {!!records.length && (
                                                    <>
                                                        <Table responsive hover className="mb-0">
                                                            <thead>
                                                                <tr><th>Studio</th><th>Plan</th><th>Status</th><th></th></tr>
                                                            </thead>
                                                            <tbody>
                                                                {records.map((item) => (
                                                                    <tr key={item.id}>
                                                                        <td>{item.studioName}</td>
                                                                        <td>{item.planName}</td>
                                                                        <td>
                                                                            <Badge bg={STATUS_BADGE[item.status] || 'secondary'}>
                                                                                {STATUS_LABEL[item.status] || item.status}
                                                                            </Badge>
                                                                        </td>
                                                                        <td className="text-end">
                                                                            <Button as={Link} href={`/platform/subscriptions/${item.id}`} size="sm" variant="outline-primary">Open</Button>
                                                                        </td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </Table>
                                                        {recordPagination && (
                                                            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
                                                                <p className="text-muted fs-8 mb-0">
                                                                    Page {recordPagination.page} of {recordPagination.totalPages} · {recordPagination.total} record{recordPagination.total === 1 ? '' : 's'}
                                                                </p>
                                                                <Pagination className="custom-pagination pagination-simple mb-0">
                                                                    <Pagination.Prev disabled={recordPagination.page <= 1} onClick={() => loadRecords(recordPagination.page - 1)}>
                                                                        <i className="ri-arrow-left-s-line" />
                                                                    </Pagination.Prev>
                                                                    <Pagination.Item active>{recordPagination.page}</Pagination.Item>
                                                                    <Pagination.Next disabled={recordPagination.page >= recordPagination.totalPages} onClick={() => loadRecords(recordPagination.page + 1)}>
                                                                        <i className="ri-arrow-right-s-line" />
                                                                    </Pagination.Next>
                                                                </Pagination>
                                                            </div>
                                                        )}
                                                    </>
                                                )}
                                            </Card.Body>
                                        </Card>
                                    </Col>
                                    <Col lg={5} className="mb-3">
                                        <Card className="card-border">
                                            <Card.Header><h6 className="mb-0">Start local trial</h6></Card.Header>
                                            <Card.Body>
                                                <p className="text-muted">This records an unpaid trial. It does not collect payment or activate a paid plan.</p>
                                                <Form onSubmit={startTrial}>
                                                    <Form.Group className="mb-2">
                                                        <Form.Label>Studio</Form.Label>
                                                        <Form.Select value={trialForm.organizationId} onChange={(e) => setTrialForm({ ...trialForm, organizationId: e.target.value })} required>
                                                            <option value="">Select studio</option>
                                                            {studios.map((studio) => (
                                                                <option key={studio.id} value={studio.id}>{studio.displayName}</option>
                                                            ))}
                                                        </Form.Select>
                                                    </Form.Group>
                                                    <Form.Group className="mb-2">
                                                        <Form.Label>Plan</Form.Label>
                                                        <Form.Select value={trialForm.planId} onChange={(e) => setTrialForm({ ...trialForm, planId: e.target.value })} required>
                                                            <option value="">Select plan</option>
                                                            {plans.filter((plan) => plan.isActive).map((plan) => (
                                                                <option key={plan.id} value={plan.id}>{plan.name}</option>
                                                            ))}
                                                        </Form.Select>
                                                    </Form.Group>
                                                    <Form.Group className="mb-2">
                                                        <Form.Label>Trial ends</Form.Label>
                                                        <Form.Control type="datetime-local" value={trialForm.trialEndsAt} onChange={(e) => setTrialForm({ ...trialForm, trialEndsAt: e.target.value })} required />
                                                    </Form.Group>
                                                    <Form.Group className="mb-2">
                                                        <Form.Label>Billing email</Form.Label>
                                                        <Form.Control type="email" value={trialForm.billingEmail} onChange={(e) => setTrialForm({ ...trialForm, billingEmail: e.target.value })} />
                                                    </Form.Group>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label>Reason</Form.Label>
                                                        <Form.Control as="textarea" rows={2} value={trialForm.reason} onChange={(e) => setTrialForm({ ...trialForm, reason: e.target.value })} required />
                                                    </Form.Group>
                                                    <Button type="submit" variant="primary" disabled={saving || !plans.length}>{saving ? 'Saving…' : 'Start trial'}</Button>
                                                </Form>
                                            </Card.Body>
                                        </Card>
                                    </Col>
                                </Row>
                            </>
                        )}
                        {tab === 'invoices' && (
                            <Card className="card-border">
                                <Card.Header><h6 className="mb-0">Platform billing history</h6></Card.Header>
                                <Card.Body>
                                    <p className="text-muted">These records are InkBase subscription invoices only. Studio customer payments are not shown here.</p>
                                    {!invoices.length && (
                                        <PageState
                                            variant="unavailable"
                                            title="No platform invoices"
                                            description={overview.invoiceMessage || overview.message}
                                        />
                                    )}
                                    {!!invoices.length && (
                                        <>
                                            <Table responsive className="mb-0">
                                                <thead>
                                                    <tr><th>Number</th><th>Studio</th><th>Amount</th><th>Status</th><th>Issued</th></tr>
                                                </thead>
                                                <tbody>
                                                    {invoices.map((invoice) => (
                                                        <tr key={invoice.id}>
                                                            <td>{invoice.number}</td>
                                                            <td>{invoice.studioName}</td>
                                                            <td>{invoice.currency} {invoice.amount}</td>
                                                            <td>{invoice.status}</td>
                                                            <td>{formatWhen(invoice.issuedAt)}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </Table>
                                            {invoicePagination && invoicePagination.totalPages > 1 && (
                                                <div className="d-flex justify-content-end mt-3">
                                                    <Pagination className="custom-pagination pagination-simple mb-0">
                                                        <Pagination.Prev disabled={invoicePagination.page <= 1} onClick={() => loadInvoices(invoicePagination.page - 1)}>
                                                            <i className="ri-arrow-left-s-line" />
                                                        </Pagination.Prev>
                                                        <Pagination.Item active>{invoicePagination.page}</Pagination.Item>
                                                        <Pagination.Next disabled={invoicePagination.page >= invoicePagination.totalPages} onClick={() => loadInvoices(invoicePagination.page + 1)}>
                                                            <i className="ri-arrow-right-s-line" />
                                                        </Pagination.Next>
                                                    </Pagination>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </Card.Body>
                            </Card>
                        )}
                    </>
                )}
            </div>
        </Container>
    );
};

export default SubscriptionsPage;

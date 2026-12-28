'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Badge, Button, Card, Col, Container, Form, Modal, Row, Table } from 'react-bootstrap';
import PageState from '@/components/feedback/PageState';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import { platformApi } from '@/lib/api';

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

const TYPE_LABEL = {
    individual: 'Individual',
    business: 'Business',
};

const ACTION_LABEL = {
    'platform.studio.activated': 'Activated',
    'platform.studio.suspended': 'Suspended',
    'platform.studio.reactivated': 'Reactivated',
};

const formatWhen = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

const StudioDetailPage = () => {
    const params = useParams();
    const studioId = params.id;
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [studio, setStudio] = useState(null);
    const [reason, setReason] = useState('');
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [pendingStatus, setPendingStatus] = useState('');

    const load = async () => {
        setStatus('loading');
        setError('');
        try {
            const payload = await platformApi.getStudio(studioId);
            setStudio(payload.data);
            setStatus('ready');
        } catch (err) {
            setError(err.message);
            setStatus(err.status === 403 ? 'denied' : 'error');
        }
    };

    useEffect(() => {
        if (studioId) load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [studioId]);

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
            const payload = await platformApi.changeStudioStatus(studioId, {
                status: pendingStatus,
                reason: reason.trim(),
            });
            setStudio(payload.data);
            setMessage(
                pendingStatus === 'suspended'
                    ? 'Studio suspended.'
                    : studio?.status === 'suspended'
                        ? 'Studio reactivated.'
                        : 'Studio activated.',
            );
            setReason('');
            setPendingStatus('');
        } catch (err) {
            setError(err.message);
            setPendingStatus('');
        } finally {
            setSaving(false);
        }
    };

    const confirmTitle = pendingStatus === 'suspended'
        ? 'Suspend this studio?'
        : studio?.status === 'suspended'
            ? 'Reactivate this studio?'
            : 'Activate this studio?';

    return (
        <Container fluid="xxl">
            <div className="hk-pg-header pt-7">
                <div className="d-flex flex-wrap justify-content-between">
                    <div>
                        <h1 className="pg-title">{studio?.displayName || 'Studio detail'}</h1>
                        <p>ADM-02 · Plan, support, and suspended or active status.</p>
                    </div>
                    <Button as={Link} href="/platform/studios" variant="outline-light">Back to studios</Button>
                </div>
            </div>
            <div className="hk-pg-body">
                {status === 'loading' && <PageState variant="loading" title="Loading studio" screenId="ADM-02" />}
                {status === 'denied' && <PageState variant="denied" description={error} screenId="ADM-02" />}
                {status === 'error' && (
                    <PageState
                        variant="error"
                        description={error}
                        screenId="ADM-02"
                        actionLabel="Retry"
                        onAction={load}
                    />
                )}
                {status === 'ready' && studio && (
                    <Row>
                        <Col lg={7} className="mb-3">
                            <Card className="card-border mb-3">
                                <Card.Header className="d-flex justify-content-between align-items-center">
                                    <h6 className="mb-0">Studio account</h6>
                                    <Badge bg={STATUS_BADGE[studio.status] || 'secondary'}>
                                        {STATUS_LABEL[studio.status] || studio.status}
                                    </Badge>
                                </Card.Header>
                                <Card.Body>
                                    <p className="mb-1"><strong>Legal name:</strong> {studio.legalName}</p>
                                    <p className="mb-1"><strong>Type:</strong> {TYPE_LABEL[studio.type] || studio.type}</p>
                                    <p className="mb-1"><strong>Registered:</strong> {formatWhen(studio.createdAt)}</p>
                                    <p className="mb-1"><strong>Created by:</strong> {studio.createdByEmail || '—'}</p>
                                    <p className="mb-1"><strong>Status reason:</strong> {studio.statusReason || '—'}</p>
                                    <p className="mb-1"><strong>Status changed:</strong> {formatWhen(studio.statusChangedAt)}</p>
                                    <p className="mb-0"><strong>Members:</strong> {studio.memberCount} · <strong>Branches:</strong> {studio.branchCount}</p>
                                </Card.Body>
                            </Card>
                            <Card className="card-border mb-3">
                                <Card.Header><h6 className="mb-0">Branches</h6></Card.Header>
                                <Card.Body>
                                    {!studio.branches?.length && <PageState variant="empty" title="No branches" description="This studio has no branch records yet." />}
                                    {!!studio.branches?.length && (
                                        <Table responsive className="mb-0">
                                            <thead>
                                                <tr><th>Branch</th><th>Timezone</th><th>Status</th></tr>
                                            </thead>
                                            <tbody>
                                                {studio.branches.map((branch) => (
                                                    <tr key={branch.id}>
                                                        <td>{branch.name}</td>
                                                        <td>{branch.timezone}</td>
                                                        <td>{branch.isActive ? 'Active' : 'Inactive'}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </Table>
                                    )}
                                </Card.Body>
                            </Card>
                            <Card className="card-border mb-3">
                                <Card.Header><h6 className="mb-0">Members</h6></Card.Header>
                                <Card.Body>
                                    {!studio.members.length && <PageState variant="empty" title="No members" />}
                                    {!!studio.members.length && (
                                        <Table responsive className="mb-0">
                                            <thead>
                                                <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr>
                                            </thead>
                                            <tbody>
                                                {studio.members.map((member) => (
                                                    <tr key={member.id}>
                                                        <td>{member.name}</td>
                                                        <td>{member.email}</td>
                                                        <td>{member.role}</td>
                                                        <td>{member.status}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </Table>
                                    )}
                                </Card.Body>
                            </Card>
                            <Card className="card-border">
                                <Card.Header><h6 className="mb-0">Status history</h6></Card.Header>
                                <Card.Body>
                                    {!studio.statusHistory?.length && (
                                        <PageState variant="empty" title="No status changes yet" description="Activate, suspend, and reactivate actions will appear here." />
                                    )}
                                    {!!studio.statusHistory?.length && (
                                        <Table responsive className="mb-0">
                                            <thead>
                                                <tr><th>Action</th><th>Actor</th><th>Reason</th><th>When</th></tr>
                                            </thead>
                                            <tbody>
                                                {studio.statusHistory.map((item) => (
                                                    <tr key={item.id}>
                                                        <td>{ACTION_LABEL[item.action] || item.action}</td>
                                                        <td>{item.actorEmail || '—'}</td>
                                                        <td>{item.metadata?.reason || '—'}</td>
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
                                <Card.Header><h6 className="mb-0">Studio management</h6></Card.Header>
                                <Card.Body>
                                    {message && <HkAlert variant="success" className="mb-3">{message}</HkAlert>}
                                    {error && status === 'ready' && <HkAlert variant="danger" className="mb-3">{error}</HkAlert>}
                                    <p className="mb-3">
                                        Current status:{' '}
                                        <Badge bg={STATUS_BADGE[studio.status] || 'secondary'}>
                                            {STATUS_LABEL[studio.status] || studio.status}
                                        </Badge>
                                    </p>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Reason</Form.Label>
                                        <Form.Control
                                            as="textarea"
                                            rows={3}
                                            value={reason}
                                            onChange={(e) => setReason(e.target.value)}
                                            placeholder="Required for activate, suspend, and reactivate"
                                        />
                                    </Form.Group>
                                    <div className="d-flex flex-wrap gap-2">
                                        {studio.status !== 'active' && (
                                            <Button variant="primary" disabled={saving} onClick={() => requestStatusChange('active')}>
                                                {studio.status === 'suspended' ? 'Reactivate studio' : 'Activate studio'}
                                            </Button>
                                        )}
                                        {studio.status !== 'suspended' && (
                                            <Button variant="outline-danger" disabled={saving} onClick={() => requestStatusChange('suspended')}>
                                                Suspend studio
                                            </Button>
                                        )}
                                    </div>
                                </Card.Body>
                            </Card>
                            <Card className="card-border mb-3">
                                <Card.Header><h6 className="mb-0">Plan</h6></Card.Header>
                                <Card.Body>
                                    {studio.plan?.available ? (
                                        <>
                                            <p className="mb-1"><strong>Plan:</strong> {studio.plan.planName}</p>
                                            <p className="mb-1"><strong>Status:</strong> {studio.plan.status}</p>
                                            <p className="mb-3"><strong>Trial ends:</strong> {formatWhen(studio.plan.trialEndsAt)}</p>
                                            <Button as={Link} href={`/platform/subscriptions/${studio.plan.subscriptionId}`} size="sm" variant="outline-primary">
                                                Open subscription
                                            </Button>
                                        </>
                                    ) : (
                                        <PageState
                                            variant="empty"
                                            title="No subscription record"
                                            description={studio.plan?.message || 'No subscription record exists for this studio.'}
                                            screenId="ADM-02"
                                        />
                                    )}
                                </Card.Body>
                            </Card>
                            <Card className="card-border">
                                <Card.Header className="d-flex justify-content-between align-items-center">
                                    <h6 className="mb-0">Support</h6>
                                    <Button as={Link} href="/platform/support" size="sm" variant="outline-light">Open support</Button>
                                </Card.Header>
                                <Card.Body>
                                    {!studio.support?.flags?.length && (
                                        <PageState
                                            variant="empty"
                                            title="No active support flags"
                                            description={studio.support?.message || 'Support flags recorded for this studio will appear here.'}
                                            screenId="ADM-02"
                                        />
                                    )}
                                    {!!studio.support?.flags?.length && (
                                        <Table responsive className="mb-0">
                                            <thead>
                                                <tr><th>Flag</th><th>Severity</th><th>Reason</th></tr>
                                            </thead>
                                            <tbody>
                                                {studio.support.flags.map((flag) => (
                                                    <tr key={flag.id}>
                                                        <td>{flag.label}</td>
                                                        <td>{flag.severity}</td>
                                                        <td>{flag.reason}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </Table>
                                    )}
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                )}
            </div>
            <Modal show={Boolean(pendingStatus)} onHide={() => !saving && setPendingStatus('')} centered>
                <Modal.Header className="header-wth-bg-inv">
                    <Modal.Title as="h5">{confirmTitle}</Modal.Title>
                    <Button bsPrefix="btn-close" className="text-white" onClick={() => setPendingStatus('')} disabled={saving}>
                        <span aria-hidden="true">×</span>
                    </Button>
                </Modal.Header>
                <Modal.Body>
                    <p className="mb-2">
                        {pendingStatus === 'suspended'
                            ? 'Suspended studios cannot use normal tenant access until they are reactivated.'
                            : 'This will restore or grant normal tenant access for this studio.'}
                    </p>
                    <p className="mb-0"><strong>Reason:</strong> {reason.trim()}</p>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="outline-light" onClick={() => setPendingStatus('')} disabled={saving}>Cancel</Button>
                    <Button variant={pendingStatus === 'suspended' ? 'danger' : 'primary'} onClick={changeStatus} disabled={saving}>
                        {saving ? 'Saving…' : 'Confirm'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default StudioDetailPage;

'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
    Breadcrumb,
    Button,
    Card,
    Col,
    Container,
    Form,
    Modal,
    Row,
    Spinner,
    Table,
} from 'react-bootstrap';
import {
    Activity,
    ArrowLeft,
    Briefcase,
    Calendar,
    CreditCard,
    Flag,
    Mail,
    MapPin,
    RefreshCw,
    Shield,
    Users,
} from 'react-feather';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import HkBadge from '@/components/@hk-badge/@hk-badge';
import PageState from '@/components/feedback/PageState';
import { platformApi } from '@/lib/api';

const STATUS_META = {
    setup_pending: { label: 'Setup pending', bg: 'warning', avatar: 'avatar-soft-warning' },
    active: { label: 'Active', bg: 'success', avatar: 'avatar-soft-success' },
    suspended: { label: 'Suspended', bg: 'danger', avatar: 'avatar-soft-danger' },
};

const PLAN_STATUS_META = {
    trial: { label: 'Trial', bg: 'info' },
    active: { label: 'Active', bg: 'success' },
    past_due: { label: 'Past due', bg: 'warning' },
    cancelled: { label: 'Cancelled', bg: 'secondary' },
    expired: { label: 'Expired', bg: 'danger' },
};

const SEVERITY_META = {
    critical: { label: 'Critical', bg: 'danger' },
    warning: { label: 'Warning', bg: 'warning' },
    info: { label: 'Info', bg: 'info' },
};

const TYPE_LABEL = {
    individual: 'Individual',
    business: 'Business',
};

const ROLE_LABEL = {
    owner: 'Owner',
    admin: 'Admin',
    manager: 'Manager',
    artist: 'Artist',
    reception: 'Receptionist',
    finance: 'Finance',
    staff: 'Staff',
};

const MEMBER_STATUS_META = {
    active: { label: 'Active', bg: 'success' },
    invited: { label: 'Invited', bg: 'warning' },
    revoked: { label: 'Revoked', bg: 'secondary' },
};

const ACTION_META = {
    'platform.studio.activated': { label: 'Activated', bg: 'success' },
    'platform.studio.suspended': { label: 'Suspended', bg: 'danger' },
    'platform.studio.reactivated': { label: 'Reactivated', bg: 'primary' },
};

const getInitials = (name) => {
    const parts = (name || 'ST').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'ST';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const formatWhen = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
};

const formatShortDate = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

const StudioDetailPage = () => {
    const params = useParams();
    const studioId = Array.isArray(params.id) ? params.id[0] : params.id;

    const [status, setStatus] = useState('loading');
    const [loadError, setLoadError] = useState('');
    const [studio, setStudio] = useState(null);
    const [refreshing, setRefreshing] = useState(false);

    const [reason, setReason] = useState('');
    const [reasonError, setReasonError] = useState('');
    const [actionError, setActionError] = useState('');
    const [message, setMessage] = useState('');
    const [pendingStatus, setPendingStatus] = useState('');
    const [saving, setSaving] = useState(false);

    const load = useCallback(async ({ silent = false } = {}) => {
        if (!studioId) return;
        if (silent) {
            setRefreshing(true);
        } else {
            setStatus('loading');
        }
        setLoadError('');
        try {
            const payload = await platformApi.getStudio(studioId);
            setStudio(payload.data);
            setStatus('ready');
        } catch (err) {
            setLoadError(err.message || 'Unable to load studio record.');
            setStatus(err.status === 403 ? 'denied' : 'error');
        } finally {
            setRefreshing(false);
        }
    }, [studioId]);

    useEffect(() => {
        load();
    }, [load]);

    const requestStatusChange = (nextStatus) => {
        setActionError('');
        setMessage('');
        if (reason.trim().length < 3) {
            setReasonError('Enter a reason of at least 3 characters.');
            return;
        }
        setReasonError('');
        setPendingStatus(nextStatus);
    };

    const changeStatus = async () => {
        if (!pendingStatus || saving) return;
        setSaving(true);
        setActionError('');
        setMessage('');
        try {
            const previousStatus = studio?.status;
            const payload = await platformApi.changeStudioStatus(studioId, {
                status: pendingStatus,
                reason: reason.trim(),
            });
            setStudio(payload.data);
            setMessage(
                pendingStatus === 'suspended'
                    ? 'Studio suspended. Tenant access is paused until reactivated.'
                    : previousStatus === 'suspended'
                        ? 'Studio reactivated. Normal tenant access has been restored.'
                        : 'Studio activated. Normal tenant access is now enabled.',
            );
            setReason('');
            setReasonError('');
            setPendingStatus('');
        } catch (err) {
            setActionError(err.message || 'Unable to update studio status.');
            setPendingStatus('');
        } finally {
            setSaving(false);
        }
    };

    const primaryOwner = useMemo(() => {
        if (!studio?.members?.length) return null;
        return (
            studio.members.find((member) => member.role === 'owner' && member.status === 'active')
            || studio.members.find((member) => member.email === studio.createdByEmail)
            || studio.members.find((member) => member.role === 'owner')
            || null
        );
    }, [studio]);

    const activeBranchCount = useMemo(
        () => (studio?.branches || []).filter((branch) => branch.isActive).length,
        [studio],
    );

    const statusMeta = STATUS_META[studio?.status] || {
        label: studio?.status || 'Unknown',
        bg: 'secondary',
        avatar: 'avatar-soft-primary',
    };

    const planStatusMeta = PLAN_STATUS_META[studio?.plan?.status] || {
        label: studio?.plan?.status || 'Unknown',
        bg: 'secondary',
    };

    const confirmTitle = pendingStatus === 'suspended'
        ? 'Suspend this studio?'
        : studio?.status === 'suspended'
            ? 'Reactivate this studio?'
            : 'Activate this studio?';

    return (
        <Container fluid="xxl">
            <div className="hk-pg-header pt-7 pb-4">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
                    <div>
                        <Breadcrumb className="mb-2">
                            <Breadcrumb.Item linkAs={Link} href="/platform">Platform</Breadcrumb.Item>
                            <Breadcrumb.Item linkAs={Link} href="/platform/studios">Studios</Breadcrumb.Item>
                            <Breadcrumb.Item active>{studio?.displayName || 'Studio detail'}</Breadcrumb.Item>
                        </Breadcrumb>
                        <div className="d-flex flex-wrap align-items-center gap-3">
                            {studio && (
                                <div className={`avatar avatar-md avatar-rounded ${statusMeta.avatar}`}>
                                    <span className="initial-wrap">{getInitials(studio.displayName)}</span>
                                </div>
                            )}
                            <div>
                                <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                                    <h1 className="pg-title mb-0">{studio?.displayName || 'Studio detail'}</h1>
                                    {studio && (
                                        <HkBadge bg={statusMeta.bg} soft>
                                            {statusMeta.label}
                                        </HkBadge>
                                    )}
                                </div>
                                <p className="text-muted mb-0">
                                    {studio ? (
                                        <>
                                            {studio.legalName}
                                            {' · '}
                                            {TYPE_LABEL[studio.type] || studio.type}
                                            {' · '}
                                            Registered {formatShortDate(studio.createdAt)}
                                        </>
                                    ) : (
                                        'Review studio account profile, branches, subscription, and access status.'
                                    )}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="pg-header-action-wrap d-flex flex-wrap align-items-center gap-2">
                        <Button
                            variant="outline-light"
                            size="sm"
                            onClick={() => load({ silent: true })}
                            disabled={refreshing || status === 'loading'}
                        >
                            <span>
                                <span className="icon">
                                    <span className="feather-icon">
                                        <RefreshCw size={14} />
                                    </span>
                                </span>
                                <span className="btn-text">{refreshing ? 'Refreshing…' : 'Refresh'}</span>
                            </span>
                        </Button>
                        <Button as={Link} href="/platform/studios" variant="outline-light" size="sm">
                            <span>
                                <span className="icon">
                                    <span className="feather-icon">
                                        <ArrowLeft size={14} />
                                    </span>
                                </span>
                                <span className="btn-text">Back to studios</span>
                            </span>
                        </Button>
                    </div>
                </div>
            </div>

            <div className="hk-pg-body">
                {status === 'loading' && (
                    <PageState
                        variant="loading"
                        title="Loading studio"
                        description="Fetching studio profile, branches, members, subscription, and status history."
                    />
                )}
                {status === 'denied' && (
                    <PageState
                        variant="denied"
                        title="Permission denied"
                        description={loadError}
                    />
                )}
                {status === 'error' && (
                    <PageState
                        variant="error"
                        title="Studio record unavailable"
                        description={loadError}
                        actionLabel="Retry"
                        onAction={() => load()}
                    />
                )}

                {status === 'ready' && studio && (
                    <>
                        <Row className="gx-3 mb-3">
                            <Col xl={3} sm={6} className="mb-3">
                                <Card className="card-border h-100 mb-0">
                                    <Card.Body className="py-3">
                                        <div className="d-flex justify-content-between align-items-start gap-2">
                                            <div>
                                                <div className="fs-8 text-uppercase fw-medium text-muted mb-1">
                                                    Account status
                                                </div>
                                                <div className="mb-1">
                                                    <HkBadge bg={statusMeta.bg} soft>
                                                        {statusMeta.label}
                                                    </HkBadge>
                                                </div>
                                                <div className="fs-8 text-muted">
                                                    {studio.statusChangedAt
                                                        ? `Updated ${formatShortDate(studio.statusChangedAt)}`
                                                        : 'No status changes yet'}
                                                </div>
                                            </div>
                                            <div className={`avatar avatar-sm avatar-rounded ${statusMeta.avatar}`}>
                                                <span className="initial-wrap"><Shield size={16} /></span>
                                            </div>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                            <Col xl={3} sm={6} className="mb-3">
                                <Card className="card-border h-100 mb-0">
                                    <Card.Body className="py-3">
                                        <div className="d-flex justify-content-between align-items-start gap-2">
                                            <div>
                                                <div className="fs-8 text-uppercase fw-medium text-muted mb-1">
                                                    Branches
                                                </div>
                                                <div className="h4 mb-1 fw-bold">{studio.branchCount}</div>
                                                <div className="fs-8 text-muted">
                                                    {activeBranchCount} active location{activeBranchCount === 1 ? '' : 's'}
                                                </div>
                                            </div>
                                            <div className="avatar avatar-sm avatar-rounded avatar-soft-primary">
                                                <span className="initial-wrap"><MapPin size={16} /></span>
                                            </div>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                            <Col xl={3} sm={6} className="mb-3">
                                <Card className="card-border h-100 mb-0">
                                    <Card.Body className="py-3">
                                        <div className="d-flex justify-content-between align-items-start gap-2">
                                            <div>
                                                <div className="fs-8 text-uppercase fw-medium text-muted mb-1">
                                                    Active members
                                                </div>
                                                <div className="h4 mb-1 fw-bold">{studio.memberCount}</div>
                                                <div className="fs-8 text-muted">
                                                    {studio.members?.length || 0} total membership{(studio.members?.length || 0) === 1 ? '' : 's'}
                                                </div>
                                            </div>
                                            <div className="avatar avatar-sm avatar-rounded avatar-soft-info">
                                                <span className="initial-wrap"><Users size={16} /></span>
                                            </div>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                            <Col xl={3} sm={6} className="mb-3">
                                <Card className="card-border h-100 mb-0">
                                    <Card.Body className="py-3">
                                        <div className="d-flex justify-content-between align-items-start gap-2">
                                            <div className="min-w-0">
                                                <div className="fs-8 text-uppercase fw-medium text-muted mb-1">
                                                    Subscription
                                                </div>
                                                <div className="fw-bold text-truncate mb-1">
                                                    {studio.plan?.available ? studio.plan.planName : 'No subscription'}
                                                </div>
                                                <div className="fs-8 text-muted">
                                                    {studio.plan?.available
                                                        ? `Status: ${planStatusMeta.label}`
                                                        : 'Not linked to a plan'}
                                                </div>
                                            </div>
                                            <div className="avatar avatar-sm avatar-rounded avatar-soft-secondary">
                                                <span className="initial-wrap"><CreditCard size={16} /></span>
                                            </div>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>

                        <Row className="gx-3">
                            <Col lg={8}>
                                <Card className="card-border mb-3">
                                    <Card.Header className="card-header-action">
                                        <div className="d-flex align-items-center gap-2">
                                            <Briefcase size={16} className="text-muted" />
                                            <h6 className="mb-0">Studio profile &amp; registration</h6>
                                        </div>
                                        <HkBadge bg="light" text="dark" size="sm">
                                            {TYPE_LABEL[studio.type] || studio.type}
                                        </HkBadge>
                                    </Card.Header>
                                    <Card.Body>
                                        <Row className="g-3">
                                            <Col sm={6}>
                                                <div className="fs-8 text-uppercase text-muted mb-1">Display name</div>
                                                <div className="fw-medium">{studio.displayName}</div>
                                            </Col>
                                            <Col sm={6}>
                                                <div className="fs-8 text-uppercase text-muted mb-1">Legal name</div>
                                                <div className="fw-medium">{studio.legalName}</div>
                                            </Col>
                                            <Col sm={6}>
                                                <div className="fs-8 text-uppercase text-muted mb-1">Primary owner</div>
                                                <div className="fw-medium">
                                                    {primaryOwner?.name || studio.createdByEmail || '—'}
                                                </div>
                                                {(primaryOwner?.email || studio.createdByEmail) && (
                                                    <div className="fs-8 text-muted d-inline-flex align-items-center gap-1 mt-1">
                                                        <Mail size={12} />
                                                        <span>{primaryOwner?.email || studio.createdByEmail}</span>
                                                    </div>
                                                )}
                                            </Col>
                                            <Col sm={6}>
                                                <div className="fs-8 text-uppercase text-muted mb-1">Registered on</div>
                                                <div className="fw-medium d-inline-flex align-items-center gap-1">
                                                    <Calendar size={13} className="text-muted" />
                                                    <span>{formatWhen(studio.createdAt)}</span>
                                                </div>
                                            </Col>
                                            <Col sm={6}>
                                                <div className="fs-8 text-uppercase text-muted mb-1">Last status update</div>
                                                <div>{formatWhen(studio.statusChangedAt)}</div>
                                            </Col>
                                            <Col sm={6}>
                                                <div className="fs-8 text-uppercase text-muted mb-1">Studio ID</div>
                                                <div className="fs-8 text-muted font-monospace text-break">{studio.id}</div>
                                            </Col>
                                            <Col xs={12}>
                                                <div className="fs-8 text-uppercase text-muted mb-1">Current status reason</div>
                                                <div className="p-2 border rounded fs-7">
                                                    {studio.statusReason || 'No status reason recorded.'}
                                                </div>
                                            </Col>
                                        </Row>
                                    </Card.Body>
                                </Card>

                                <Card className="card-border mb-3">
                                    <Card.Header className="card-header-action">
                                        <div className="d-flex align-items-center gap-2">
                                            <MapPin size={16} className="text-muted" />
                                            <h6 className="mb-0">Branches</h6>
                                            <HkBadge bg="light" text="dark" size="sm">
                                                {studio.branches?.length || 0}
                                            </HkBadge>
                                        </div>
                                    </Card.Header>
                                    <Card.Body className={studio.branches?.length ? 'p-0' : ''}>
                                        {!studio.branches?.length ? (
                                            <p className="text-muted mb-0">
                                                This studio has not created any branch records yet.
                                            </p>
                                        ) : (
                                            <Table responsive hover className="align-middle mb-0">
                                                <thead>
                                                    <tr>
                                                        <th className="ps-4">Branch name</th>
                                                        <th>Timezone</th>
                                                        <th className="text-end pe-4">Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {studio.branches.map((branch) => (
                                                        <tr key={branch.id}>
                                                            <td className="ps-4 fw-medium">{branch.name}</td>
                                                            <td className="text-muted">{branch.timezone}</td>
                                                            <td className="text-end pe-4">
                                                                <HkBadge bg={branch.isActive ? 'success' : 'secondary'} soft size="sm">
                                                                    {branch.isActive ? 'Active' : 'Inactive'}
                                                                </HkBadge>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </Table>
                                        )}
                                    </Card.Body>
                                </Card>

                                <Card className="card-border mb-3">
                                    <Card.Header className="card-header-action">
                                        <div className="d-flex align-items-center gap-2">
                                            <Users size={16} className="text-muted" />
                                            <h6 className="mb-0">Owner &amp; studio members</h6>
                                            <HkBadge bg="light" text="dark" size="sm">
                                                {studio.members?.length || 0}
                                            </HkBadge>
                                        </div>
                                        <span className="fs-8 text-muted d-none d-sm-inline">
                                            Client &amp; clinical records hidden by default
                                        </span>
                                    </Card.Header>
                                    <Card.Body className={studio.members?.length ? 'p-0' : ''}>
                                        {!studio.members?.length ? (
                                            <p className="text-muted mb-0">No studio members are assigned yet.</p>
                                        ) : (
                                            <Table responsive hover className="align-middle mb-0">
                                                <thead>
                                                    <tr>
                                                        <th className="ps-4">Member</th>
                                                        <th>Email</th>
                                                        <th>Role</th>
                                                        <th className="text-end pe-4">Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {studio.members.map((member) => {
                                                        const memberMeta = MEMBER_STATUS_META[member.status] || {
                                                            label: member.status,
                                                            bg: 'secondary',
                                                        };
                                                        return (
                                                            <tr key={member.id}>
                                                                <td className="ps-4">
                                                                    <div className="media align-items-center">
                                                                        <div className="media-head me-2">
                                                                            <div className="avatar avatar-xs avatar-rounded avatar-soft-primary">
                                                                                <span className="initial-wrap">
                                                                                    {getInitials(member.name || member.email)}
                                                                                </span>
                                                                            </div>
                                                                        </div>
                                                                        <div className="media-body fw-medium">
                                                                            {member.name || '—'}
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                                <td className="text-muted">{member.email}</td>
                                                                <td>
                                                                    <HkBadge bg={member.role === 'owner' ? 'primary' : 'light'} soft={member.role === 'owner'} text={member.role === 'owner' ? undefined : 'dark'} size="sm">
                                                                        {ROLE_LABEL[member.role] || member.role}
                                                                    </HkBadge>
                                                                </td>
                                                                <td className="text-end pe-4">
                                                                    <HkBadge bg={memberMeta.bg} soft size="sm">
                                                                        {memberMeta.label}
                                                                    </HkBadge>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </Table>
                                        )}
                                    </Card.Body>
                                </Card>

                                <Card className="card-border mb-3">
                                    <Card.Header className="card-header-action">
                                        <div className="d-flex align-items-center gap-2">
                                            <Activity size={16} className="text-muted" />
                                            <h6 className="mb-0">Status history</h6>
                                            <HkBadge bg="light" text="dark" size="sm">
                                                {studio.statusHistory?.length || 0}
                                            </HkBadge>
                                        </div>
                                    </Card.Header>
                                    <Card.Body className={studio.statusHistory?.length ? 'p-0' : ''}>
                                        {!studio.statusHistory?.length ? (
                                            <p className="text-muted mb-0">
                                                No status transitions have been recorded yet. Activate, suspend, and reactivate actions will appear here.
                                            </p>
                                        ) : (
                                            <Table responsive hover className="align-middle mb-0">
                                                <thead>
                                                    <tr>
                                                        <th className="ps-4">Action</th>
                                                        <th>Actor</th>
                                                        <th>Reason</th>
                                                        <th className="text-end pe-4">When</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {studio.statusHistory.map((item) => {
                                                        const actionInfo = ACTION_META[item.action] || {
                                                            label: item.action,
                                                            bg: 'secondary',
                                                        };
                                                        return (
                                                            <tr key={item.id}>
                                                                <td className="ps-4 text-nowrap">
                                                                    <HkBadge bg={actionInfo.bg} soft size="sm">
                                                                        {actionInfo.label}
                                                                    </HkBadge>
                                                                </td>
                                                                <td className="fs-7">{item.actorEmail || '—'}</td>
                                                                <td className="fs-7">{item.metadata?.reason || '—'}</td>
                                                                <td className="text-end pe-4 text-nowrap fs-8 text-muted">
                                                                    {formatWhen(item.createdAt)}
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </Table>
                                        )}
                                    </Card.Body>
                                </Card>
                            </Col>

                            <Col lg={4}>
                                <Card className="card-border mb-3">
                                    <Card.Header className="card-header-action">
                                        <div className="d-flex align-items-center gap-2">
                                            <Shield size={16} className="text-muted" />
                                            <h6 className="mb-0">Status management</h6>
                                        </div>
                                        <HkBadge bg={statusMeta.bg} soft size="sm">
                                            {statusMeta.label}
                                        </HkBadge>
                                    </Card.Header>
                                    <Card.Body>
                                        {message && (
                                            <HkAlert variant="success" className="mb-3">
                                                {message}
                                            </HkAlert>
                                        )}
                                        {actionError && (
                                            <HkAlert variant="danger" className="mb-3">
                                                {actionError}
                                            </HkAlert>
                                        )}
                                        <p className="fs-7 text-muted mb-3">
                                            Every status transition requires an audit reason and confirmation before taking effect.
                                        </p>
                                        <Form.Group className="mb-3">
                                            <Form.Label htmlFor="studio-status-reason">
                                                Audit reason <span className="text-danger">*</span>
                                            </Form.Label>
                                            <Form.Control
                                                id="studio-status-reason"
                                                as="textarea"
                                                rows={3}
                                                maxLength={255}
                                                value={reason}
                                                isInvalid={Boolean(reasonError)}
                                                onChange={(event) => {
                                                    setReason(event.target.value);
                                                    if (reasonError && event.target.value.trim().length >= 3) {
                                                        setReasonError('');
                                                    }
                                                }}
                                                placeholder="Enter reason for activate, suspend, or reactivate (min 3 characters)"
                                            />
                                            <Form.Control.Feedback type="invalid">
                                                {reasonError}
                                            </Form.Control.Feedback>
                                            <div className="d-flex justify-content-between fs-8 text-muted mt-1">
                                                <span>Minimum 3 characters</span>
                                                <span>{reason.trim().length}/255</span>
                                            </div>
                                        </Form.Group>
                                        <div className="d-grid gap-2">
                                            {studio.status !== 'active' && (
                                                <Button
                                                    variant="primary"
                                                    disabled={saving}
                                                    onClick={() => requestStatusChange('active')}
                                                >
                                                    {studio.status === 'suspended' ? 'Reactivate studio' : 'Activate studio'}
                                                </Button>
                                            )}
                                            {studio.status !== 'suspended' && (
                                                <Button
                                                    variant="outline-danger"
                                                    disabled={saving}
                                                    onClick={() => requestStatusChange('suspended')}
                                                >
                                                    Suspend studio
                                                </Button>
                                            )}
                                        </div>
                                    </Card.Body>
                                </Card>

                                <Card className="card-border mb-3">
                                    <Card.Header className="card-header-action">
                                        <div className="d-flex align-items-center gap-2">
                                            <CreditCard size={16} className="text-muted" />
                                            <h6 className="mb-0">Subscription</h6>
                                        </div>
                                        {studio.plan?.available && (
                                            <HkBadge bg={planStatusMeta.bg} soft size="sm">
                                                {planStatusMeta.label}
                                            </HkBadge>
                                        )}
                                    </Card.Header>
                                    <Card.Body>
                                        {studio.plan?.available ? (
                                            <>
                                                <div className="mb-2">
                                                    <div className="fs-8 text-uppercase text-muted mb-1">Plan</div>
                                                    <div className="fw-medium">{studio.plan.planName}</div>
                                                </div>
                                                <div className="mb-3">
                                                    <div className="fs-8 text-uppercase text-muted mb-1">Trial ends</div>
                                                    <div className="fs-7">{formatWhen(studio.plan.trialEndsAt)}</div>
                                                </div>
                                                <Button
                                                    as={Link}
                                                    href={`/platform/subscriptions/${studio.plan.subscriptionId}`}
                                                    size="sm"
                                                    variant="outline-primary"
                                                    className="w-100"
                                                >
                                                    Open subscription record
                                                </Button>
                                            </>
                                        ) : (
                                            <>
                                                <p className="text-muted fs-7 mb-3">
                                                    {studio.plan?.message || 'No subscription record exists for this studio.'}
                                                </p>
                                                <Button
                                                    as={Link}
                                                    href="/platform/subscriptions"
                                                    size="sm"
                                                    variant="outline-light"
                                                    className="w-100"
                                                >
                                                    Review subscriptions
                                                </Button>
                                            </>
                                        )}
                                    </Card.Body>
                                </Card>

                                <Card className="card-border mb-3">
                                    <Card.Header className="card-header-action">
                                        <div className="d-flex align-items-center gap-2">
                                            <Flag size={16} className="text-muted" />
                                            <h6 className="mb-0">Support flags</h6>
                                            <HkBadge bg="light" text="dark" size="sm">
                                                {studio.support?.flags?.length || 0}
                                            </HkBadge>
                                        </div>
                                        <Button as={Link} href="/platform/support" size="sm" variant="outline-light">
                                            Support
                                        </Button>
                                    </Card.Header>
                                    <Card.Body className={studio.support?.flags?.length ? 'p-0' : ''}>
                                        {!studio.support?.flags?.length ? (
                                            <p className="text-muted fs-7 mb-0">
                                                No active support flags are recorded for this studio.
                                            </p>
                                        ) : (
                                            <Table responsive className="align-middle mb-0">
                                                <thead>
                                                    <tr>
                                                        <th className="ps-3">Flag</th>
                                                        <th>Severity</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {studio.support.flags.map((flag) => {
                                                        const sev = SEVERITY_META[flag.severity] || {
                                                            label: flag.severity,
                                                            bg: 'secondary',
                                                        };
                                                        return (
                                                            <tr key={flag.id}>
                                                                <td className="ps-3">
                                                                    <div className="fw-medium fs-7">{flag.label}</div>
                                                                    {flag.reason && (
                                                                        <div className="fs-8 text-muted">{flag.reason}</div>
                                                                    )}
                                                                </td>
                                                                <td className="text-nowrap">
                                                                    <HkBadge bg={sev.bg} soft size="sm">
                                                                        {sev.label}
                                                                    </HkBadge>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </Table>
                                        )}
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>
                    </>
                )}
            </div>

            <Modal show={Boolean(pendingStatus)} onHide={() => !saving && setPendingStatus('')} centered>
                <Modal.Header closeButton={!saving}>
                    <Modal.Title as="h5">{confirmTitle}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {studio && pendingStatus && (
                        <>
                            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 p-3 border rounded mb-3">
                                <div>
                                    <div className="fw-medium">{studio.displayName}</div>
                                    <div className="fs-8 text-muted">{studio.legalName}</div>
                                </div>
                                <div className="d-flex align-items-center gap-2">
                                    <HkBadge bg={statusMeta.bg} soft size="sm">
                                        {statusMeta.label}
                                    </HkBadge>
                                    <span className="text-muted">→</span>
                                    <HkBadge bg={STATUS_META[pendingStatus]?.bg || 'secondary'} soft size="sm">
                                        {STATUS_META[pendingStatus]?.label || pendingStatus}
                                    </HkBadge>
                                </div>
                            </div>
                            <p className="text-muted fs-7 mb-3">
                                {pendingStatus === 'suspended'
                                    ? 'Suspended studios cannot use normal tenant access until they are reactivated.'
                                    : 'This will restore or grant normal tenant access for this studio.'}
                            </p>
                            <div className="p-2 border rounded fs-7">
                                <div className="fs-8 text-uppercase text-muted mb-1">Recorded reason</div>
                                <div>{reason.trim()}</div>
                            </div>
                        </>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="outline-light" onClick={() => setPendingStatus('')} disabled={saving}>
                        Cancel
                    </Button>
                    <Button
                        variant={pendingStatus === 'suspended' ? 'danger' : 'primary'}
                        onClick={changeStatus}
                        disabled={saving}
                    >
                        {saving ? (
                            <>
                                <Spinner animation="border" size="sm" className="me-2" />
                                Saving…
                            </>
                        ) : (
                            'Confirm'
                        )}
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default StudioDetailPage;

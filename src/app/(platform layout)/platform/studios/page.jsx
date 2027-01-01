'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
    Breadcrumb,
    Button,
    ButtonGroup,
    Card,
    Col,
    Container,
    Dropdown,
    Form,
    InputGroup,
    Modal,
    Pagination,
    Row,
    Spinner,
    Table,
} from 'react-bootstrap';
import {
    Briefcase,
    CheckCircle,
    Clock,
    ExternalLink,
    Mail,
    MoreVertical,
    Play,
    RefreshCw,
    Search,
    Slash,
    X,
} from 'react-feather';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import HkBadge from '@/components/@hk-badge/@hk-badge';
import PageState from '@/components/feedback/PageState';
import { platformApi } from '@/lib/api';

const STATUS_META = {
    active: { label: 'Active', bg: 'success', avatar: 'avatar-soft-success' },
    setup_pending: { label: 'Setup pending', bg: 'warning', avatar: 'avatar-soft-warning' },
    suspended: { label: 'Suspended', bg: 'danger', avatar: 'avatar-soft-danger' },
};

const STATUS_OPTIONS = [
    { value: '', label: 'All statuses' },
    { value: 'active', label: 'Active' },
    { value: 'setup_pending', label: 'Setup pending' },
    { value: 'suspended', label: 'Suspended' },
];

const TYPE_LABEL = {
    individual: 'Individual',
    business: 'Business',
};

const getInitials = (name) => {
    const parts = (name || 'ST').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'ST';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const formatDateParts = (value) => {
    if (!value) return { date: '—', time: '' };
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return { date: value, time: '' };
    return {
        date: parsed.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }),
        time: parsed.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
    };
};

const buildPageRange = (current, total) => {
    if (!total || total <= 1) return [1];
    const pages = [];
    const start = Math.max(1, current - 2);
    const end = Math.min(total, current + 2);
    for (let i = start; i <= end; i += 1) {
        pages.push(i);
    }
    return pages;
};

const sharePercent = (count, total) => {
    if (!total) return '0%';
    return `${Math.round((count / total) * 100)}%`;
};

const StudiosListing = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const urlQuery = searchParams.get('q') || '';
    const urlStatus = searchParams.get('status') || '';

    const [query, setQuery] = useState(urlQuery);
    const [statusFilter, setStatusFilter] = useState(urlStatus);
    const [applied, setApplied] = useState({ q: urlQuery, status: urlStatus });

    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [rows, setRows] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [stats, setStats] = useState(null);
    const [statsLoading, setStatsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [feedback, setFeedback] = useState('');
    const [actionTarget, setActionTarget] = useState(null);
    const [actionReason, setActionReason] = useState('');
    const [actionReasonError, setActionReasonError] = useState('');
    const [actionServerError, setActionServerError] = useState('');
    const [actionSaving, setActionSaving] = useState(false);

    const loadStats = useCallback(async () => {
        setStatsLoading(true);
        try {
            const payload = await platformApi.dashboard();
            setStats(payload.data || null);
        } catch {
            // Keep existing stats if summary fails; main listing handles auth/error states.
        } finally {
            setStatsLoading(false);
        }
    }, []);

    const loadStudios = useCallback(async (page = 1, filters = { q: '', status: '' }) => {
        setStatus('loading');
        setError('');
        try {
            const payload = await platformApi.listStudios({
                q: filters.q,
                status: filters.status,
                page,
            });
            const list = payload.data || [];
            setRows(list);
            setPagination(payload.pagination || null);
            setStatus(list.length ? 'ready' : 'empty');
        } catch (err) {
            setError(err.message || 'Unable to load studios.');
            setStatus(err.status === 403 ? 'denied' : 'error');
        }
    }, []);

    useEffect(() => {
        const nextFilters = { q: urlQuery, status: urlStatus };
        setQuery(urlQuery);
        setStatusFilter(urlStatus);
        setApplied(nextFilters);
        loadStudios(1, nextFilters);
        loadStats();
    }, [urlQuery, urlStatus, loadStudios, loadStats]);

    const syncUrl = useCallback((nextFilters) => {
        const params = new URLSearchParams();
        if (nextFilters.q) params.set('q', nextFilters.q);
        if (nextFilters.status) params.set('status', nextFilters.status);
        const queryString = params.toString();
        router.replace(queryString ? `/platform/studios?${queryString}` : '/platform/studios', { scroll: false });
    }, [router]);

    const applyFilters = (nextFilters) => {
        const cleaned = {
            q: (nextFilters.q || '').trim(),
            status: nextFilters.status || '',
        };
        setQuery(cleaned.q);
        setStatusFilter(cleaned.status);
        setApplied(cleaned);
        syncUrl(cleaned);
        loadStudios(1, cleaned);
    };

    const handleSearchSubmit = (event) => {
        event.preventDefault();
        applyFilters({ q: query, status: statusFilter });
    };

    const handleStatusSelect = (nextStatus) => {
        applyFilters({ q: query, status: nextStatus });
    };

    const handleResetFilters = () => {
        applyFilters({ q: '', status: '' });
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        setFeedback('');
        await Promise.all([
            loadStudios(pagination?.page || 1, applied),
            loadStats(),
        ]);
        setRefreshing(false);
    };

    const openStatusModal = (studio, nextStatus) => {
        setActionTarget({ studio, nextStatus });
        setActionReason('');
        setActionReasonError('');
        setActionServerError('');
    };

    const closeStatusModal = () => {
        if (actionSaving) return;
        setActionTarget(null);
        setActionReason('');
        setActionReasonError('');
        setActionServerError('');
    };

    const submitStatusChange = async (event) => {
        event.preventDefault();
        if (!actionTarget) return;
        const trimmed = actionReason.trim();
        if (trimmed.length < 3) {
            setActionReasonError('Enter a reason of at least 3 characters.');
            return;
        }
        setActionReasonError('');
        setActionServerError('');
        setActionSaving(true);
        try {
            await platformApi.changeStudioStatus(actionTarget.studio.id, {
                status: actionTarget.nextStatus,
                reason: trimmed,
            });
            const verb = actionTarget.nextStatus === 'suspended'
                ? 'suspended'
                : actionTarget.studio.status === 'suspended'
                    ? 'reactivated'
                    : 'activated';
            setFeedback(`${actionTarget.studio.displayName} has been ${verb}.`);
            setActionTarget(null);
            setActionReason('');
            await Promise.all([
                loadStudios(pagination?.page || 1, applied),
                loadStats(),
            ]);
        } catch (err) {
            setActionServerError(err.message || 'Unable to update studio status.');
        } finally {
            setActionSaving(false);
        }
    };

    const statCards = useMemo(() => {
        const total = stats?.totalStudios ?? 0;
        const active = stats?.activeStudios ?? 0;
        const pending = stats?.setupPendingStudios ?? 0;
        const suspended = stats?.suspendedStudios ?? 0;
        const branches = stats?.totalBranches ?? 0;
        return [
            {
                key: '',
                label: 'Total studios',
                value: total,
                meta: `${branches} branch${branches === 1 ? '' : 'es'} total`,
                icon: <Briefcase size={18} />,
                avatarClass: 'avatar-soft-primary',
            },
            {
                key: 'active',
                label: 'Active studios',
                value: active,
                meta: `${sharePercent(active, total)} of registered`,
                icon: <CheckCircle size={18} />,
                avatarClass: 'avatar-soft-success',
            },
            {
                key: 'setup_pending',
                label: 'Setup pending',
                value: pending,
                meta: pending ? 'Awaiting activation' : 'No pending studios',
                icon: <Clock size={18} />,
                avatarClass: 'avatar-soft-warning',
            },
            {
                key: 'suspended',
                label: 'Suspended',
                value: suspended,
                meta: suspended ? 'Tenant access paused' : 'None suspended',
                icon: <Slash size={18} />,
                avatarClass: 'avatar-soft-danger',
            },
        ];
    }, [stats]);

    const statusCounts = useMemo(() => ({
        '': stats?.totalStudios,
        active: stats?.activeStudios,
        setup_pending: stats?.setupPendingStudios,
        suspended: stats?.suspendedStudios,
    }), [stats]);

    const hasActiveFilters = Boolean(applied.q || applied.status);
    const pageNumbers = buildPageRange(pagination?.page || 1, pagination?.totalPages || 1);
    const rangeStart = pagination && pagination.total
        ? (pagination.page - 1) * pagination.pageSize + 1
        : 0;
    const rangeEnd = pagination && pagination.total
        ? Math.min(pagination.page * pagination.pageSize, pagination.total)
        : 0;

    const modalTitle = !actionTarget
        ? ''
        : actionTarget.nextStatus === 'suspended'
            ? `Suspend ${actionTarget.studio.displayName}?`
            : actionTarget.studio.status === 'suspended'
                ? `Reactivate ${actionTarget.studio.displayName}?`
                : `Activate ${actionTarget.studio.displayName}?`;

    return (
        <Container fluid="xxl">
            <div className="hk-pg-header pg-header-wth-tab pt-7 pb-4">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
                    <div>
                        <Breadcrumb className="mb-2">
                            <Breadcrumb.Item linkAs={Link} href="/platform">Platform</Breadcrumb.Item>
                            <Breadcrumb.Item active>Studios</Breadcrumb.Item>
                        </Breadcrumb>
                        <h1 className="pg-title mb-1">Studios</h1>
                        <p className="text-muted mb-0">
                            Search registered tattoo studios, monitor onboarding status, and manage tenant access.
                        </p>
                    </div>
                    <div className="pg-header-action-wrap d-flex flex-wrap align-items-center gap-2">
                        <Button
                            variant="outline-light"
                            size="sm"
                            onClick={handleRefresh}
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
                        <Button as={Link} href="/platform" variant="outline-light" size="sm">
                            Overview
                        </Button>
                    </div>
                </div>
            </div>

            <div className="hk-pg-body">
                {feedback && (
                    <HkAlert variant="success" className="mb-3 d-flex justify-content-between align-items-center gap-2">
                        <span>{feedback}</span>
                        <Button variant="flush-dark" size="sm" className="btn-icon btn-rounded" aria-label="Dismiss message" onClick={() => setFeedback('')}>
                            <span className="icon"><span className="feather-icon"><X size={14} /></span></span>
                        </Button>
                    </HkAlert>
                )}

                <Row className="gx-3 mb-3">
                    {statCards.map((item) => {
                        const isSelected = applied.status === item.key && (item.key !== '' || !applied.status);
                        const isFilteredCard = item.key !== '' && applied.status === item.key;
                        return (
                            <Col xl={3} sm={6} key={item.label} className="mb-3">
                                <Card
                                    role="button"
                                    tabIndex={0}
                                    aria-pressed={isSelected}
                                    onClick={() => handleStatusSelect(item.key)}
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter' || event.key === ' ') {
                                            event.preventDefault();
                                            handleStatusSelect(item.key);
                                        }
                                    }}
                                    className={`card-border h-100 mb-0${isFilteredCard ? ' border-primary' : ''}`}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <Card.Body className="py-3">
                                        <div className="d-flex justify-content-between align-items-start gap-2">
                                            <div>
                                                <div className="fs-8 text-uppercase fw-medium text-muted mb-1">
                                                    {item.label}
                                                </div>
                                                <div className="h3 mb-1 fw-bold">
                                                    {statsLoading && !stats ? '—' : item.value}
                                                </div>
                                                <div className="fs-8 text-muted">
                                                    {statsLoading && !stats ? 'Loading summary…' : item.meta}
                                                </div>
                                            </div>
                                            <div className={`avatar avatar-sm avatar-rounded ${item.avatarClass}`}>
                                                <span className="initial-wrap">{item.icon}</span>
                                            </div>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        );
                    })}
                </Row>

                <Card className="card-border mb-0">
                    <Card.Header className="card-header-action py-3">
                        <div className="d-flex flex-wrap align-items-center gap-2">
                            <h6 className="mb-0">Registered studios</h6>
                            {pagination && (
                                <HkBadge bg="light" text="dark" size="sm">
                                    {pagination.total}
                                </HkBadge>
                            )}
                        </div>
                        <div className="card-action-wrap d-none d-lg-flex">
                            <ButtonGroup size="sm" aria-label="Filter studios by status">
                                {STATUS_OPTIONS.map((option) => {
                                    const active = applied.status === option.value;
                                    const count = statusCounts[option.value];
                                    const shortLabel = option.value === '' ? 'All' : option.label;
                                    const buttonText = typeof count === 'number' ? `${shortLabel} (${count})` : shortLabel;
                                    return (
                                        <Button
                                            key={option.value || 'all'}
                                            variant={active ? 'primary' : 'outline-light'}
                                            className="text-nowrap"
                                            onClick={() => handleStatusSelect(option.value)}
                                        >
                                            {buttonText}
                                        </Button>
                                    );
                                })}
                            </ButtonGroup>
                        </div>
                    </Card.Header>

                    <Card.Body className="border-bottom py-3">
                        <Form onSubmit={handleSearchSubmit}>
                            <Row className="g-2 align-items-end">
                                <Col lg={6} md={7}>
                                    <Form.Label htmlFor="studio-search-input" className="fs-8 text-muted mb-1">
                                        Search studio or legal name
                                    </Form.Label>
                                    <InputGroup size="sm">
                                        <InputGroup.Text className="bg-transparent">
                                            <Search size={14} />
                                        </InputGroup.Text>
                                        <Form.Control
                                            id="studio-search-input"
                                            type="search"
                                            placeholder="Search by display name or legal entity…"
                                            value={query}
                                            onChange={(event) => setQuery(event.target.value)}
                                        />
                                        {query && (
                                            <Button
                                                variant="outline-light"
                                                aria-label="Clear search text"
                                                onClick={() => applyFilters({ q: '', status: statusFilter })}
                                            >
                                                <X size={14} />
                                            </Button>
                                        )}
                                    </InputGroup>
                                </Col>
                                <Col lg={3} md={5}>
                                    <Form.Label htmlFor="studio-status-select" className="fs-8 text-muted mb-1">
                                        Status
                                    </Form.Label>
                                    <Form.Select
                                        id="studio-status-select"
                                        size="sm"
                                        value={statusFilter}
                                        onChange={(event) => handleStatusSelect(event.target.value)}
                                    >
                                        {STATUS_OPTIONS.map((option) => (
                                            <option key={option.value || 'all'} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </Form.Select>
                                </Col>
                                <Col lg={3} md={12} className="d-flex gap-2">
                                    <Button variant="primary" size="sm" type="submit" className="flex-grow-1">
                                        Apply filters
                                    </Button>
                                    {hasActiveFilters && (
                                        <Button
                                            variant="outline-light"
                                            size="sm"
                                            type="button"
                                            onClick={handleResetFilters}
                                        >
                                            Reset
                                        </Button>
                                    )}
                                </Col>
                            </Row>
                        </Form>
                        {hasActiveFilters && (
                            <div className="d-flex flex-wrap align-items-center gap-2 mt-2 pt-1 fs-8 text-muted">
                                <span>Active filters:</span>
                                {applied.q && (
                                    <HkBadge bg="primary" soft size="sm">
                                        Search: &ldquo;{applied.q}&rdquo;
                                    </HkBadge>
                                )}
                                {applied.status && (
                                    <HkBadge bg={STATUS_META[applied.status]?.bg || 'secondary'} soft size="sm">
                                        Status: {STATUS_META[applied.status]?.label || applied.status}
                                    </HkBadge>
                                )}
                            </div>
                        )}
                    </Card.Body>

                    <Card.Body className="p-0">
                        {status === 'loading' && (
                            <div className="p-4">
                                <PageState
                                    variant="loading"
                                    title="Loading studios"
                                    description="Fetching registered studio records from the platform directory."
                                />
                            </div>
                        )}

                        {status === 'denied' && (
                            <div className="p-4">
                                <PageState
                                    variant="denied"
                                    title="Permission denied"
                                    description={error}
                                />
                            </div>
                        )}

                        {status === 'error' && (
                            <div className="p-4">
                                <PageState
                                    variant="error"
                                    title="Studios unavailable"
                                    description={error}
                                    actionLabel="Retry"
                                    onAction={() => loadStudios(pagination?.page || 1, applied)}
                                />
                            </div>
                        )}

                        {status === 'empty' && (
                            <div className="p-4">
                                <PageState
                                    variant="empty"
                                    title="No studios found"
                                    description={hasActiveFilters
                                        ? 'No registered studios match your current search or status filter.'
                                        : 'Registered organizations will appear here after a studio owner completes registration.'}
                                    actionLabel={hasActiveFilters ? 'Clear filters' : undefined}
                                    onAction={hasActiveFilters ? handleResetFilters : undefined}
                                />
                            </div>
                        )}

                        {status === 'ready' && (
                            <>
                                <Table responsive hover className="align-middle mb-0">
                                    <thead>
                                        <tr>
                                            <th className="ps-4">Studio</th>
                                            <th>Owner</th>
                                            <th>Type</th>
                                            <th>Status</th>
                                            <th>Registered</th>
                                            <th className="text-end pe-4">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {rows.map((studio) => {
                                            const meta = STATUS_META[studio.status] || {
                                                label: studio.status,
                                                bg: 'secondary',
                                                avatar: 'avatar-soft-primary',
                                            };
                                            const created = formatDateParts(studio.createdAt);
                                            return (
                                                <tr key={studio.id}>
                                                    <td className="ps-4">
                                                        <div className="media align-items-center">
                                                            <div className="media-head me-3">
                                                                <div className={`avatar avatar-sm avatar-rounded ${meta.avatar}`}>
                                                                    <span className="initial-wrap">
                                                                        {getInitials(studio.displayName)}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <div className="media-body">
                                                                <Link
                                                                    href={`/platform/studios/${studio.id}`}
                                                                    className="d-block fw-medium text-high-em"
                                                                >
                                                                    {studio.displayName}
                                                                </Link>
                                                                <div className="fs-8 text-muted">
                                                                    {studio.legalName}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        {studio.createdByEmail ? (
                                                            <div className="d-inline-flex align-items-center gap-1 fs-7">
                                                                <Mail size={13} className="text-muted flex-shrink-0" />
                                                                <span>{studio.createdByEmail}</span>
                                                            </div>
                                                        ) : (
                                                            <span className="text-muted">—</span>
                                                        )}
                                                    </td>
                                                    <td>
                                                        <HkBadge bg="light" text="dark" size="sm">
                                                            {TYPE_LABEL[studio.type] || studio.type}
                                                        </HkBadge>
                                                    </td>
                                                    <td>
                                                        <HkBadge bg={meta.bg} soft size="sm">
                                                            {meta.label}
                                                        </HkBadge>
                                                        {studio.status === 'suspended' && studio.statusReason && (
                                                            <div
                                                                className="fs-8 text-muted mt-1 text-truncate"
                                                                style={{ maxWidth: 220 }}
                                                                title={studio.statusReason}
                                                            >
                                                                {studio.statusReason}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="text-nowrap">
                                                        <div className="fs-7">{created.date}</div>
                                                        {created.time && (
                                                            <div className="fs-8 text-muted">{created.time}</div>
                                                        )}
                                                    </td>
                                                    <td className="text-end pe-4 text-nowrap">
                                                        <div className="d-inline-flex align-items-center gap-1">
                                                            <Button
                                                                as={Link}
                                                                href={`/platform/studios/${studio.id}`}
                                                                size="sm"
                                                                variant="outline-light"
                                                            >
                                                                View
                                                            </Button>
                                                            <Dropdown align="end">
                                                                <Dropdown.Toggle
                                                                    variant="flush-dark"
                                                                    size="sm"
                                                                    className="btn-icon btn-rounded flush-soft-hover no-caret"
                                                                    aria-label={`Actions for ${studio.displayName}`}
                                                                >
                                                                    <span className="icon">
                                                                        <span className="feather-icon">
                                                                            <MoreVertical size={15} />
                                                                        </span>
                                                                    </span>
                                                                </Dropdown.Toggle>
                                                                <Dropdown.Menu>
                                                                    <Dropdown.Item
                                                                        as={Link}
                                                                        href={`/platform/studios/${studio.id}`}
                                                                    >
                                                                        <span className="dropdown-icon feather-icon">
                                                                            <ExternalLink size={14} />
                                                                        </span>
                                                                        <span>Open studio detail</span>
                                                                    </Dropdown.Item>
                                                                    <Dropdown.Divider />
                                                                    {studio.status !== 'active' && (
                                                                        <Dropdown.Item
                                                                            as="button"
                                                                            type="button"
                                                                            onClick={() => openStatusModal(studio, 'active')}
                                                                        >
                                                                            <span className="dropdown-icon feather-icon text-success">
                                                                                <Play size={14} />
                                                                            </span>
                                                                            <span>
                                                                                {studio.status === 'suspended'
                                                                                    ? 'Reactivate studio'
                                                                                    : 'Activate studio'}
                                                                            </span>
                                                                        </Dropdown.Item>
                                                                    )}
                                                                    {studio.status !== 'suspended' && (
                                                                        <Dropdown.Item
                                                                            as="button"
                                                                            type="button"
                                                                            className="text-danger"
                                                                            onClick={() => openStatusModal(studio, 'suspended')}
                                                                        >
                                                                            <span className="dropdown-icon feather-icon text-danger">
                                                                                <Slash size={14} />
                                                                            </span>
                                                                            <span>Suspend studio</span>
                                                                        </Dropdown.Item>
                                                                    )}
                                                                </Dropdown.Menu>
                                                            </Dropdown>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </Table>

                                {pagination && (
                                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 px-4 py-3 border-top">
                                        <p className="text-muted fs-8 mb-0">
                                            Showing {rangeStart}–{rangeEnd} of {pagination.total} studio{pagination.total === 1 ? '' : 's'}
                                            {' · '}
                                            Page {pagination.page} of {pagination.totalPages}
                                        </p>
                                        <Pagination className="custom-pagination pagination-simple mb-0">
                                            <Pagination.Prev
                                                disabled={pagination.page <= 1}
                                                onClick={() => loadStudios(pagination.page - 1, applied)}
                                                aria-label="Previous page"
                                            >
                                                <i className="ri-arrow-left-s-line" />
                                            </Pagination.Prev>
                                            {pageNumbers.map((pageNumber) => (
                                                <Pagination.Item
                                                    key={pageNumber}
                                                    active={pageNumber === pagination.page}
                                                    onClick={() => pageNumber !== pagination.page && loadStudios(pageNumber, applied)}
                                                >
                                                    {pageNumber}
                                                </Pagination.Item>
                                            ))}
                                            <Pagination.Next
                                                disabled={pagination.page >= pagination.totalPages}
                                                onClick={() => loadStudios(pagination.page + 1, applied)}
                                                aria-label="Next page"
                                            >
                                                <i className="ri-arrow-right-s-line" />
                                            </Pagination.Next>
                                        </Pagination>
                                    </div>
                                )}
                            </>
                        )}
                    </Card.Body>
                </Card>
            </div>

            <Modal show={Boolean(actionTarget)} onHide={closeStatusModal} centered>
                <Form onSubmit={submitStatusChange} noValidate>
                    <Modal.Header closeButton={!actionSaving}>
                        <Modal.Title as="h5">{modalTitle}</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        {actionServerError && (
                            <HkAlert variant="danger" className="mb-3">
                                {actionServerError}
                            </HkAlert>
                        )}
                        {actionTarget && (
                            <>
                                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 p-3 border rounded mb-3">
                                    <div>
                                        <div className="fw-medium">{actionTarget.studio.displayName}</div>
                                        <div className="fs-8 text-muted">{actionTarget.studio.legalName}</div>
                                    </div>
                                    <div className="d-flex align-items-center gap-2">
                                        <HkBadge bg={STATUS_META[actionTarget.studio.status]?.bg || 'secondary'} soft size="sm">
                                            {STATUS_META[actionTarget.studio.status]?.label || actionTarget.studio.status}
                                        </HkBadge>
                                        <span className="text-muted">→</span>
                                        <HkBadge bg={STATUS_META[actionTarget.nextStatus]?.bg || 'secondary'} soft size="sm">
                                            {STATUS_META[actionTarget.nextStatus]?.label || actionTarget.nextStatus}
                                        </HkBadge>
                                    </div>
                                </div>
                                <p className="text-muted fs-7 mb-3">
                                    {actionTarget.nextStatus === 'suspended'
                                        ? 'Suspended studios cannot use normal tenant access until they are reactivated. This action is recorded in the platform audit log.'
                                        : 'This will grant or restore normal tenant access for this studio and record the transition in the platform audit log.'}
                                </p>
                                <Form.Group>
                                    <Form.Label htmlFor="row-status-reason">
                                        Audit reason <span className="text-danger">*</span>
                                    </Form.Label>
                                    <Form.Control
                                        id="row-status-reason"
                                        as="textarea"
                                        rows={3}
                                        maxLength={255}
                                        value={actionReason}
                                        isInvalid={Boolean(actionReasonError)}
                                        onChange={(event) => {
                                            setActionReason(event.target.value);
                                            if (actionReasonError && event.target.value.trim().length >= 3) {
                                                setActionReasonError('');
                                            }
                                        }}
                                        placeholder="Explain why this studio status is being changed (minimum 3 characters)"
                                        autoFocus
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {actionReasonError}
                                    </Form.Control.Feedback>
                                    <div className="d-flex justify-content-between fs-8 text-muted mt-1">
                                        <span>Recorded permanently in studio status history.</span>
                                        <span>{actionReason.trim().length}/255</span>
                                    </div>
                                </Form.Group>
                            </>
                        )}
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="outline-light" type="button" onClick={closeStatusModal} disabled={actionSaving}>
                            Cancel
                        </Button>
                        <Button
                            variant={actionTarget?.nextStatus === 'suspended' ? 'danger' : 'primary'}
                            type="submit"
                            disabled={actionSaving}
                        >
                            {actionSaving ? (
                                <>
                                    <Spinner animation="border" size="sm" className="me-2" />
                                    Saving…
                                </>
                            ) : (
                                actionTarget?.nextStatus === 'suspended'
                                    ? 'Confirm suspension'
                                    : actionTarget?.studio.status === 'suspended'
                                        ? 'Confirm reactivation'
                                        : 'Confirm activation'
                            )}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </Container>
    );
};

const StudiosPageRoute = () => (
    <Suspense fallback={<PageState variant="loading" title="Loading studios" />}>
        <StudiosListing />
    </Suspense>
);

export default StudiosPageRoute;

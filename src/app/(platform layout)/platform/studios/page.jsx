'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Badge, Button, Card, Col, Container, Form, Pagination, Row, Table } from 'react-bootstrap';
import PageState from '@/components/feedback/PageState';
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

const formatWhen = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

const StudiosPage = () => {
    const [query, setQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [applied, setApplied] = useState({ q: '', status: '' });
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [rows, setRows] = useState([]);
    const [pagination, setPagination] = useState(null);

    const load = async (page = 1, filters = applied) => {
        setStatus('loading');
        setError('');
        try {
            const payload = await platformApi.listStudios({ q: filters.q, status: filters.status, page });
            setRows(payload.data || []);
            setPagination(payload.pagination || null);
            setStatus((payload.data || []).length ? 'ready' : 'empty');
        } catch (err) {
            setError(err.message);
            setStatus(err.status === 403 ? 'denied' : 'error');
        }
    };

    useEffect(() => {
        load(1, { q: '', status: '' });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const search = (event) => {
        event.preventDefault();
        const next = { q: query.trim(), status: statusFilter };
        setApplied(next);
        load(1, next);
    };

    return (
        <Container fluid="xxl">
            <div className="hk-pg-header pt-7">
                <h1 className="pg-title">All studios</h1>
                <p>ADM-02 · Search registered organizations and open a studio record.</p>
            </div>
            <div className="hk-pg-body">
                <Card className="card-border mb-3">
                    <Card.Body>
                        <Form onSubmit={search}>
                            <Row className="g-2">
                                <Col md={6}>
                                    <Form.Label className="fs-8">Studio or legal name</Form.Label>
                                    <Form.Control
                                        placeholder="Search by studio or legal name"
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                    />
                                </Col>
                                <Col md={3}>
                                    <Form.Label className="fs-8">Status</Form.Label>
                                    <Form.Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                                        <option value="">All statuses</option>
                                        <option value="setup_pending">Setup pending</option>
                                        <option value="active">Active</option>
                                        <option value="suspended">Suspended</option>
                                    </Form.Select>
                                </Col>
                                <Col md={3} className="d-flex align-items-end">
                                    <Button variant="primary" type="submit" className="w-100">Search</Button>
                                </Col>
                            </Row>
                        </Form>
                    </Card.Body>
                </Card>
                {status === 'loading' && <PageState variant="loading" title="Loading studios" screenId="ADM-02" />}
                {status === 'denied' && <PageState variant="denied" description={error} screenId="ADM-02" />}
                {status === 'error' && (
                    <PageState
                        variant="error"
                        description={error}
                        screenId="ADM-02"
                        actionLabel="Retry"
                        onAction={() => load(pagination?.page || 1)}
                    />
                )}
                {status === 'empty' && (
                    <PageState
                        variant="empty"
                        title="No studios found"
                        description={applied.q || applied.status
                            ? 'No organizations match this search or status filter.'
                            : 'Registered organizations will appear here after a studio owner creates one.'}
                        screenId="ADM-02"
                    />
                )}
                {status === 'ready' && (
                    <Card className="card-border">
                        <Card.Body>
                            <Table responsive hover className="mb-0">
                                <thead>
                                    <tr>
                                        <th>Studio</th>
                                        <th>Business</th>
                                        <th>Status</th>
                                        <th>Registered</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map((studio) => (
                                        <tr key={studio.id}>
                                            <td>
                                                <div className="fw-medium">{studio.displayName}</div>
                                                <div className="fs-8 text-muted">{studio.legalName}</div>
                                            </td>
                                            <td>{TYPE_LABEL[studio.type] || studio.type}</td>
                                            <td>
                                                <Badge bg={STATUS_BADGE[studio.status] || 'secondary'}>
                                                    {STATUS_LABEL[studio.status] || studio.status}
                                                </Badge>
                                            </td>
                                            <td>{formatWhen(studio.createdAt)}</td>
                                            <td className="text-end">
                                                <Button as={Link} href={`/platform/studios/${studio.id}`} size="sm" variant="outline-primary">Open</Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                            {pagination && (
                                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
                                    <p className="text-muted fs-8 mb-0">
                                        Page {pagination.page} of {pagination.totalPages} · {pagination.total} studio{pagination.total === 1 ? '' : 's'}
                                    </p>
                                    <Pagination className="custom-pagination pagination-simple mb-0">
                                        <Pagination.Prev
                                            disabled={pagination.page <= 1}
                                            onClick={() => load(pagination.page - 1)}
                                        >
                                            <i className="ri-arrow-left-s-line" />
                                        </Pagination.Prev>
                                        <Pagination.Item active>{pagination.page}</Pagination.Item>
                                        <Pagination.Next
                                            disabled={pagination.page >= pagination.totalPages}
                                            onClick={() => load(pagination.page + 1)}
                                        >
                                            <i className="ri-arrow-right-s-line" />
                                        </Pagination.Next>
                                    </Pagination>
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                )}
            </div>
        </Container>
    );
};

export default StudiosPage;

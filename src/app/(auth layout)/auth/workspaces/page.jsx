'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, Card, Col, Container, Form, ListGroup, Row } from 'react-bootstrap';
import CommonFooter1 from '../CommonFooter1';
import BrandMark from '@/components/brand/BrandMark';
import PageState from '@/components/feedback/PageState';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import { authApi, tenancyApi } from '@/lib/api';

const WorkspaceSwitcher = () => {
    const router = useRouter();
    const [status, setStatus] = useState('loading');
    const [memberships, setMemberships] = useState([]);
    const [error, setError] = useState('');
    const [creating, setCreating] = useState(false);
    const [form, setForm] = useState({ type: 'individual', displayName: '', legalName: '' });

    const load = async () => {
        setStatus('loading');
        try {
            const me = (await authApi.me()).data;
            if (me.platformRole === 'super_admin') {
                router.replace('/platform');
                return;
            }
            if (me.identityKind === 'client') {
                router.replace('/portal');
                return;
            }
            const payload = await tenancyApi.listOrganizations();
            setMemberships(payload.data || []);
            setStatus((payload.data || []).length ? 'ready' : 'empty');
        } catch (err) {
            if (err.status === 401) {
                router.replace('/auth/login?next=/auth/workspaces');
                return;
            }
            setError(err.message);
            setStatus('error');
        }
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const switchWorkspace = async (organizationId) => {
        setError('');
        try {
            await tenancyApi.switchOrganization(organizationId);
            router.push('/dashboard');
        } catch (err) {
            setError(err.message);
        }
    };

    const createOrganization = async (e) => {
        e.preventDefault();
        setCreating(true);
        setError('');
        try {
            await tenancyApi.createOrganization({
                type: form.type,
                displayName: form.displayName,
                legalName: form.legalName || form.displayName,
            });
            router.push('/dashboard');
        } catch (err) {
            setError(err.message);
        } finally {
            setCreating(false);
        }
    };

    const logout = async () => {
        await authApi.logout();
        router.push('/auth/login');
    };

    return (
        <div className="hk-pg-wrapper pt-0 pb-xl-0 pb-5">
            <div className="hk-pg-body pt-0 pb-xl-0">
                <Container>
                    <Row>
                        <Col sm={10} className="position-relative mx-auto">
                            <div className="auth-content py-8">
                                <Row>
                                    <Col lg={6} md={8} className="mx-auto">
                                        <div className="text-center mb-7">
                                            <BrandMark href="/" />
                                        </div>
                                        <Card className="card-flush">
                                            <Card.Body>
                                                <h4 className="text-center mb-3">Choose a workspace</h4>
                                                {error && <HkAlert variant="danger" className="mb-3">{error}</HkAlert>}
                                                {status === 'loading' && <PageState variant="loading" screenId="AUTH-06" title="Loading workspaces" />}
                                                {status === 'error' && <PageState variant="error" screenId="AUTH-06" title="Workspaces unavailable" description={error} />}
                                                {status === 'empty' && (
                                                    <PageState
                                                        variant="empty"
                                                        screenId="AUTH-06"
                                                        title="No memberships yet"
                                                        description="Create an organization after email verification. Full onboarding remains a later phase."
                                                    />
                                                )}
                                                {status === 'ready' && (
                                                    <ListGroup className="mb-3">
                                                        {memberships.map((item) => (
                                                            <ListGroup.Item key={item.id} className="d-flex justify-content-between align-items-center">
                                                                <div>
                                                                    <div className="fw-medium">{item.displayName}</div>
                                                                    <div className="fs-8 text-muted">{item.role} · {item.status}</div>
                                                                </div>
                                                                <Button size="sm" variant="primary" onClick={() => switchWorkspace(item.id)}>Open</Button>
                                                            </ListGroup.Item>
                                                        ))}
                                                    </ListGroup>
                                                )}
                                                {(status === 'empty' || status === 'ready') && (
                                                    <Form onSubmit={createOrganization} className="mt-3">
                                                        <Form.Group className="mb-2">
                                                            <Form.Label>Studio display name</Form.Label>
                                                            <Form.Control value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value, legalName: e.target.value })} required />
                                                        </Form.Group>
                                                        <Form.Group className="mb-3">
                                                            <Form.Label>Ownership type</Form.Label>
                                                            <Form.Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                                                                <option value="individual">Individual artist</option>
                                                                <option value="business">Registered business</option>
                                                            </Form.Select>
                                                        </Form.Group>
                                                        <Button type="submit" variant="outline-primary" className="w-100" disabled={creating}>
                                                            {creating ? 'Creating…' : 'Create organization'}
                                                        </Button>
                                                    </Form>
                                                )}
                                                <div className="d-flex flex-wrap gap-2 justify-content-center mt-3">
                                                    <Button as={Link} href="/auth/login" variant="outline-light">Sign in</Button>
                                                    <Button variant="flush-dark" onClick={logout}>Log out</Button>
                                                </div>
                                            </Card.Body>
                                        </Card>
                                    </Col>
                                </Row>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </div>
            <CommonFooter1 />
        </div>
    );
};

export default WorkspaceSwitcher;

'use client';

import { useEffect, useState } from 'react';
import { Card, Col, Container, Row } from 'react-bootstrap';
import PageState from '@/components/feedback/PageState';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import { platformApi } from '@/lib/api';

const ConnectPage = () => {
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [data, setData] = useState(null);

    const load = () => {
        setStatus('loading');
        setError('');
        platformApi.connect()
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

    return (
        <Container fluid="xxl">
            <div className="hk-pg-header pt-7">
                <h1 className="pg-title">Connect requests</h1>
                <p>ADM-02 · Stripe account queue for studio payment onboarding.</p>
            </div>
            <div className="hk-pg-body">
                {status === 'loading' && <PageState variant="loading" title="Loading Connect requests" />}
                {status === 'denied' && <PageState variant="denied" description={error} />}
                {status === 'error' && <PageState variant="error" description={error} actionLabel="Retry" onAction={load} />}
                {status === 'ready' && data && (
                    <>
                        <HkAlert variant="warning" className="mb-3">{data.message}</HkAlert>
                        <Row>
                            {[
                                ['Total requests', data.counts?.total ?? 0],
                                ['Pending', data.counts?.pending ?? 0],
                                ['Approved', data.counts?.approved ?? 0],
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
                        <Card className="card-border">
                            <Card.Header><h6 className="mb-0">Studio Connect queue</h6></Card.Header>
                            <Card.Body>
                                <PageState
                                    variant="unavailable"
                                    title="Stripe Connect unavailable"
                                    description={data.message}
                                    screenId="ADM-02"
                                />
                            </Card.Body>
                        </Card>
                    </>
                )}
            </div>
        </Container>
    );
};

export default ConnectPage;

'use client';

import { useEffect, useState } from 'react';
import { Card, Container } from 'react-bootstrap';
import PageState from '@/components/feedback/PageState';
import { platformApi } from '@/lib/api';

const SubscriptionsPage = () => {
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [data, setData] = useState(null);

    useEffect(() => {
        platformApi.subscriptions()
            .then((payload) => {
                setData(payload.data);
                setStatus(payload.data.available ? 'ready' : 'unavailable');
            })
            .catch((err) => {
                setError(err.message);
                setStatus(err.status === 403 ? 'denied' : 'error');
            });
    }, []);

    return (
        <Container fluid="xxl">
            <div className="hk-pg-header pt-7">
                <h1 className="pg-title">Subscriptions</h1>
                <p>Plans and studio subscription records, when billing is connected.</p>
            </div>
            <div className="hk-pg-body">
                {status === 'loading' && <PageState variant="loading" title="Loading subscriptions" />}
                {status === 'denied' && <PageState variant="denied" description={error} />}
                {status === 'error' && <PageState variant="error" description={error} />}
                {status === 'unavailable' && (
                    <Card className="card-border">
                        <Card.Body>
                            <PageState
                                variant="unavailable"
                                title="Subscription records unavailable"
                                description={data?.message}
                            />
                        </Card.Body>
                    </Card>
                )}
            </div>
        </Container>
    );
};

export default SubscriptionsPage;

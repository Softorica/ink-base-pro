'use client';

import { useEffect, useState } from 'react';
import { Card, Container, Table } from 'react-bootstrap';
import PageState from '@/components/feedback/PageState';
import { platformApi } from '@/lib/api';

const SettingsPage = () => {
    const [status, setStatus] = useState('loading');
    const [error, setError] = useState('');
    const [data, setData] = useState(null);

    useEffect(() => {
        platformApi.settings()
            .then((payload) => {
                setData(payload.data);
                setStatus('ready');
            })
            .catch((err) => {
                setError(err.message);
                setStatus(err.status === 403 ? 'denied' : 'error');
            });
    }, []);

    const rows = data ? [
        ['Session lifetime', `${data.sessionCookieAgeSeconds} seconds`],
        ['Remember-me lifetime', `${data.rememberMeSessionAgeSeconds} seconds`],
        ['Email verification TTL', `${data.emailVerificationTtlHours} hours`],
        ['Password reset TTL', `${data.passwordResetTtlHours} hours`],
        ['MFA challenge TTL', `${data.mfaChallengeTtlSeconds} seconds`],
        ['MFA enrollment TTL', `${data.mfaEnrollmentTtlSeconds} seconds`],
        ['Password minimum length', data.passwordMinLength],
        ['Google / Microsoft OAuth', data.oauthEnabled ? 'Enabled' : 'Disabled'],
        ['Feature flags', data.featureFlagsAvailable ? `${data.featureFlagsEnabled ?? 0} enabled` : data.featureFlagsMessage],
    ] : [];

    return (
        <Container fluid="xxl">
            <div className="hk-pg-header pt-7">
                <h1 className="pg-title">Platform settings</h1>
                <p>Security lifetimes are environment settings and stay read-only. Optional integration rollout is changed on Feature flags. No commercial prices are stored here.</p>
            </div>
            <div className="hk-pg-body">
                {status === 'loading' && <PageState variant="loading" title="Loading settings" />}
                {status === 'denied' && <PageState variant="denied" description={error} />}
                {status === 'error' && <PageState variant="error" description={error} />}
                {status === 'ready' && (
                    <Card className="card-border">
                        <Card.Body>
                            <Table responsive className="mb-0">
                                <tbody>
                                    {rows.map(([label, value]) => (
                                        <tr key={label}>
                                            <th>{label}</th>
                                            <td>{value}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </Card.Body>
                    </Card>
                )}
            </div>
        </Container>
    );
};

export default SettingsPage;

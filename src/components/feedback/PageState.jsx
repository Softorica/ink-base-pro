'use client';

import { Button, Card } from 'react-bootstrap';
import HkAlert from '@/components/@hk-alert/@hk-alert';
import HkLoader from '@/components/@hk-loader/@HkLoader';

const STATE_COPY = {
    loading: {
        title: 'Loading',
        description: 'Please wait while this screen is prepared.',
    },
    empty: {
        title: 'Nothing to show yet',
        description: 'Records will appear here after the studio backend is connected.',
    },
    error: {
        title: 'Something went wrong',
        description: 'The request could not be completed. Try again after the backend is available.',
    },
    denied: {
        title: 'Permission denied',
        description: 'This area requires an authenticated role that is not available in the current preview.',
    },
    unavailable: {
        title: 'Backend not connected',
        description: 'This is a Phase 1 UI foundation. Django authentication and studio APIs are scheduled for a later phase.',
    },
};

const PageState = ({
    variant = 'empty',
    title,
    description,
    actionLabel,
    onAction,
    screenId,
}) => {
    const copy = STATE_COPY[variant] || STATE_COPY.empty;

    if (variant === 'loading') {
        return (
            <Card className="card-border">
                <Card.Body className="text-center py-6">
                    <HkLoader loadingState="loading" />
                    <h5 className="mt-4 mb-1">{title || copy.title}</h5>
                    <p className="text-muted mb-0">{description || copy.description}</p>
                    {screenId && <p className="fs-8 text-muted mt-2 mb-0">{screenId}</p>}
                </Card.Body>
            </Card>
        );
    }

    const alertVariant = variant === 'error' ? 'danger' : variant === 'denied' ? 'warning' : 'info';

    return (
        <Card className="card-border">
            <Card.Body>
                <HkAlert variant={alertVariant} className="mb-3">
                    <strong>{title || copy.title}.</strong> {description || copy.description}
                </HkAlert>
                {screenId && <p className="fs-8 text-muted mb-3">{screenId}</p>}
                {actionLabel && (
                    <Button variant="primary" onClick={onAction}>
                        {actionLabel}
                    </Button>
                )}
            </Card.Body>
        </Card>
    );
};

export default PageState;

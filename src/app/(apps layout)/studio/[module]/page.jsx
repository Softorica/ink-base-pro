'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Button, Container } from 'react-bootstrap';
import PageState from '@/components/feedback/PageState';
import { STUDIO_MODULES } from '@/lib/studioModules';

const StudioModulePage = () => {
    const params = useParams();
    const moduleKey = Array.isArray(params.module) ? params.module[0] : params.module;
    const studioModule = STUDIO_MODULES[moduleKey];

    if (!studioModule) {
        return (
            <Container fluid="xxl">
                <div className="hk-pg-header pt-7">
                    <h1 className="pg-title">Screen not found</h1>
                </div>
                <div className="hk-pg-body">
                    <PageState
                        variant="error"
                        title="Unknown studio screen"
                        description="This route is not part of the Phase 1 studio information architecture."
                    />
                </div>
            </Container>
        );
    }

    return (
        <Container fluid="xxl">
            <div className="hk-pg-header pt-7">
                <div className="d-flex flex-wrap justify-content-between">
                    <div>
                        <h1 className="pg-title">{studioModule.title}</h1>
                        <p>{studioModule.screenId} · UI foundation. Working functionality is scheduled after the backend phase.</p>
                    </div>
                    <Button as={Link} href="/dashboard" variant="outline-light">Back to overview</Button>
                </div>
            </div>
            <div className="hk-pg-body">
                <PageState
                    variant="empty"
                    title={`${studioModule.title} is not connected`}
                    description={studioModule.description}
                    screenId={studioModule.screenId}
                />
            </div>
        </Container>
    );
};

export default StudioModulePage;

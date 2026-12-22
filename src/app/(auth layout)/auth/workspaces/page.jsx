'use client';
import Link from 'next/link';
import { Button, Card, Col, Container, Row } from 'react-bootstrap';
import CommonFooter1 from '../CommonFooter1';
import BrandMark from '@/components/brand/BrandMark';
import PageState from '@/components/feedback/PageState';

const WorkspaceSwitcher = () => {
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
                                                <PageState
                                                    variant="empty"
                                                    screenId="AUTH-06"
                                                    title="No memberships loaded"
                                                    description="Workspace switching requires an authenticated membership list from the backend. One identity may belong to multiple organizations."
                                                />
                                                <div className="d-flex flex-wrap gap-2 justify-content-center mt-3">
                                                    <Button as={Link} href="/auth/login" variant="primary">Sign in</Button>
                                                    <Button as={Link} href="/dashboard" variant="outline-light">Open studio preview</Button>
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

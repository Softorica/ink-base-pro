import { Col, Container, Row } from 'react-bootstrap';

const CommonFooter1 = () => {
    return (
        <div className="hk-footer border-0">
            <Container as="footer" className="footer">
                <Row>
                    <Col xl={8} className="text-center">
                        <p className="footer-text pb-0">
                            <span className="copy-text">InkBase Pro © {new Date().getFullYear()} All rights reserved.</span>
                            <a href="/pricing">Pricing</a>
                            <span className="footer-link-sep">|</span><a href="/auth/login">Sign in</a>
                        </p>
                    </Col>
                </Row>
            </Container>
        </div>
    )
}

export default CommonFooter1

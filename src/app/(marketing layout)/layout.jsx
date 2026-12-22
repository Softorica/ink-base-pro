'use client';

import Link from 'next/link';
import { Button, Container, Nav, Navbar } from 'react-bootstrap';
import BrandMark from '@/components/brand/BrandMark';
import { ThemeSwitcher } from '@/layout/theme-provider/theme-switcher';

const MarketingLayout = ({ children }) => {
    return (
        <div className="hk-wrapper" data-layout="vertical" data-footer="simple">
            <Navbar expand="lg" className="hk-navbar navbar-light">
                <Container>
                    <BrandMark href="/" />
                    <Navbar.Toggle aria-controls="marketing-nav" />
                    <Navbar.Collapse id="marketing-nav">
                        <Nav className="ms-auto align-items-lg-center gap-lg-2">
                            <Nav.Link as={Link} href="/pricing">Pricing</Nav.Link>
                            <Nav.Link as={Link} href="/auth/login">Sign in</Nav.Link>
                            <ThemeSwitcher />
                            <Button as={Link} href="/auth/signup" variant="primary" className="ms-lg-2">Create studio</Button>
                        </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>
            {children}
            <footer className="hk-footer">
                <Container className="footer">
                    <p className="footer-text mb-0">InkBase Pro © {new Date().getFullYear()} Tattoo studio management for the United States.</p>
                </Container>
            </footer>
        </div>
    );
};

export default MarketingLayout;

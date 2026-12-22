'use client';

import Link from 'next/link';

const BrandMark = ({ href = '/', compact = false, className = '' }) => {
    return (
        <Link href={href} className={`navbar-brand d-inline-flex align-items-center ${className}`.trim()}>
            <span className="avatar avatar-xs avatar-primary avatar-rounded me-2">
                <span className="initial-wrap">IB</span>
            </span>
            {!compact && (
                <span className="brand-text fw-bold text-dark">
                    InkBase <span className="text-primary">Pro</span>
                </span>
            )}
        </Link>
    );
};

export default BrandMark;

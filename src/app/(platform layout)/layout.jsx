'use client';
import MainLayout from '@/layout/apps-layout';
import PlatformAuthGate from '@/components/auth/PlatformAuthGate';
import { PlatformMenu } from '@/layout/Sidebar/PlatformMenu';

const PlatformLayout = ({ children }) => {
    return (
        <PlatformAuthGate>
            <MainLayout
                menu={PlatformMenu}
                callout={{
                    title: 'Platform console',
                    text: 'Local subscription, support, feature-flag, and monitoring records can be reviewed here. Stripe Billing stays unavailable until that provider is connected.',
                    href: '/platform/settings',
                    action: 'View settings',
                }}
            >
                {children}
            </MainLayout>
        </PlatformAuthGate>
    );
};

export default PlatformLayout;

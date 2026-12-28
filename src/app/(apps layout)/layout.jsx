'use client';
import MainLayout from '@/layout/apps-layout'
import StudioAuthGate from '@/components/auth/StudioAuthGate'
import ImpersonationBanner from '@/components/auth/ImpersonationBanner'

const AppsLayout = ({ children }) => {

    return (
        <StudioAuthGate>
            <MainLayout>
                <ImpersonationBanner />
                {children}
            </MainLayout>
        </StudioAuthGate>
    )
}

export default AppsLayout

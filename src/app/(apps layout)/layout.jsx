'use client';
import MainLayout from '@/layout/apps-layout'
import StudioAuthGate from '@/components/auth/StudioAuthGate'

const AppsLayout = ({ children }) => {

    return (
        <StudioAuthGate>
            <MainLayout>
                {children}
            </MainLayout>
        </StudioAuthGate>
    )
}

export default AppsLayout

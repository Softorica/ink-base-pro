import * as Icons from 'tabler-icons-react';

export const PlatformMenu = [
    {
        group: '',
        contents: [
            {
                name: 'Overview',
                icon: <Icons.Template />,
                path: '/platform',
            },
        ],
    },
    {
        group: 'Platform',
        contents: [
            {
                name: 'Studios',
                icon: <Icons.BuildingStore />,
                path: '/platform/studios',
            },
            {
                name: 'Subscriptions',
                icon: <Icons.CreditCard />,
                path: '/platform/subscriptions',
            },
            {
                name: 'Connect requests',
                icon: <Icons.BuildingBank />,
                path: '/platform/connect',
            },
            {
                name: 'Support',
                icon: <Icons.Lifebuoy />,
                path: '/platform/support',
            },
            {
                name: 'Feature flags',
                icon: <Icons.ToggleLeft />,
                path: '/platform/flags',
            },
            {
                name: 'Monitoring',
                icon: <Icons.ActivityHeartbeat />,
                path: '/platform/monitoring',
            },
            {
                name: 'Incidents',
                icon: <Icons.AlertTriangle />,
                path: '/platform/incidents',
            },
            {
                name: 'Audit',
                icon: <Icons.ClipboardList />,
                path: '/platform/audit',
            },
            {
                name: 'Reports',
                icon: <Icons.ChartBar />,
                path: '/platform/reports',
            },
            {
                name: 'Settings',
                icon: <Icons.Settings />,
                path: '/platform/settings',
            },
        ],
    },
];

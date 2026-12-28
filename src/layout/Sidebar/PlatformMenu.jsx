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
                name: 'Support',
                icon: <Icons.Lifebuoy />,
                path: '/platform/support',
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

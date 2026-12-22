import * as Icons from 'tabler-icons-react';

export const SidebarMenu = [
    {
        group: '',
        contents: [
            {
                name: 'Overview',
                icon: <Icons.Template />,
                path: '/dashboard',
            },
        ]
    },
    {
        group: 'Studio',
        contents: [
            {
                name: 'Inbox',
                icon: <Icons.Inbox />,
                path: '/studio/inbox',
            },
            {
                name: 'Calendar',
                icon: <Icons.CalendarTime />,
                path: '/studio/calendar',
            },
            {
                name: 'Clients',
                icon: <Icons.Notebook />,
                path: '/studio/clients',
            },
            {
                name: 'Projects',
                icon: <Icons.Pencil />,
                path: '/studio/projects',
            },
            {
                name: 'Services',
                icon: <Icons.ListDetails />,
                path: '/studio/services',
            },
            {
                name: 'Portfolio',
                icon: <Icons.Photo />,
                path: '/studio/portfolio',
            },
        ]
    },
    {
        group: 'Business',
        contents: [
            {
                name: 'Invoices',
                icon: <Icons.FileDigit />,
                path: '/studio/invoices',
            },
            {
                name: 'Finance',
                icon: <Icons.CreditCard />,
                path: '/studio/finance',
            },
            {
                name: 'Staff',
                icon: <Icons.Users />,
                path: '/studio/staff',
            },
            {
                name: 'Inventory',
                icon: <Icons.Package />,
                path: '/studio/inventory',
            },
            {
                name: 'Aftercare',
                icon: <Icons.Heart />,
                path: '/studio/aftercare',
            },
            {
                name: 'Reports',
                icon: <Icons.ChartBar />,
                path: '/studio/reports',
            },
            {
                name: 'Settings',
                icon: <Icons.Settings />,
                path: '/studio/settings',
            },
        ]
    },
];

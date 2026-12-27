'use client';

import dynamic from 'next/dynamic';

const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false });

const StudioStatusChart = ({ studiosByStatus }) => {
    const series = [
        studiosByStatus?.setup_pending || 0,
        studiosByStatus?.active || 0,
        studiosByStatus?.suspended || 0,
    ];

    const options = {
        chart: {
            type: 'donut',
            fontFamily: 'DM Sans',
            toolbar: { show: false },
        },
        labels: ['Setup pending', 'Active', 'Suspended'],
        colors: ['#FFC107', '#007D88', '#DC3545'],
        legend: {
            position: 'bottom',
            fontFamily: 'DM Sans',
        },
        dataLabels: { enabled: false },
        stroke: { width: 0 },
        plotOptions: {
            pie: {
                donut: {
                    size: '68%',
                    labels: {
                        show: true,
                        total: {
                            show: true,
                            label: 'Studios',
                            formatter: () => String(series.reduce((sum, value) => sum + value, 0)),
                        },
                    },
                },
            },
        },
    };

    return <ReactApexChart options={options} series={series} type="donut" height={280} width="100%" />;
};

export default StudioStatusChart;

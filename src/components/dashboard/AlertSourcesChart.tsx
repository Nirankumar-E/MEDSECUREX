'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import { PieChart, Pie, Cell } from 'recharts';

// Environment variable: NEXT_PUBLIC_BACKEND_URL="https://med-backend-niran-1.onrender.com"
const backendURL = process.env.NEXT_PUBLIC_BACKEND_URL;

export function AlertSourcesChart({ className }: { className?: string }) {
  const [chartData, setChartData] = React.useState<
    { source: string; alerts: number; fill: string }[]
  >([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);

  React.useEffect(() => {
    const fetchThreatData = async () => {
      try {
        const res = await fetch(`${backendURL}/api/threat-report`);
        if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`);
        const data = await res.json();

        // ✅ Format backend data into chart-friendly format
        // Assuming backend response includes `alert_source` and `alert_count`
        const formatted = data.alerts.map((item: any, index: number) => ({
          source: item.source || `Source ${index + 1}`,
          alerts: item.count || 0,
          fill: index % 2 === 0 ? '#00BFFF' : '#00FFB2',
        }));

        setChartData(formatted);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchThreatData();
  }, []);

  const totalAlerts = React.useMemo(() => {
    return chartData.reduce((acc, curr) => acc + curr.alerts, 0);
  }, [chartData]);

  const onPieEnter = (_: any, index: number) => setActiveIndex(index);
  const onPieLeave = () => setActiveIndex(null);

  if (loading) {
    return (
      <Card className={`rounded-2xl shadow-lg h-full flex flex-col ${className}`}>
        <CardHeader className="items-center pb-2">
          <CardTitle>Alert Sources</CardTitle>
          <CardDescription>Loading data...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={`rounded-2xl shadow-lg h-full flex flex-col ${className}`}>
        <CardHeader className="items-center pb-2">
          <CardTitle>Alert Sources</CardTitle>
          <CardDescription>Error: {error}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className={`rounded-2xl shadow-lg h-full flex flex-col ${className}`}>
      <CardHeader className="items-center pb-2">
        <CardTitle>Alert Sources</CardTitle>
        <CardDescription>Last 24 hours</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="relative w-full h-[250px] flex items-center justify-center">
          <ChartContainer
            config={{
              alerts: { label: 'Alerts' },
              'API Shield': { label: 'API Shield', color: '#00BFFF' },
              'MED Box': { label: 'MED Box', color: '#00FFB2' },
            }}
            className="mx-auto aspect-square h-full"
          >
            <PieChart>
              <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
              <Pie
                data={chartData}
                dataKey="alerts"
                nameKey="source"
                innerRadius="60%"
                strokeWidth={0}
                onMouseEnter={onPieEnter}
                onMouseLeave={onPieLeave}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${entry.source}`}
                    fill={entry.fill}
                    style={{
                      transform: activeIndex === index ? 'scale(1.05)' : 'scale(1)',
                      transformOrigin: 'center center',
                      transition: 'transform 0.2s ease-in-out',
                    }}
                  />
                ))}
              </Pie>
              <ChartLegend
                content={<ChartLegendContent nameKey="source" />}
                verticalAlign="bottom"
                align="center"
                wrapperStyle={{
                  position: 'relative',
                  bottom: '10px',
                  boxSizing: 'content-box',
                }}
              />
            </PieChart>
          </ChartContainer>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">Total Alerts: {totalAlerts}</p>
      </CardContent>
    </Card>
  );
}

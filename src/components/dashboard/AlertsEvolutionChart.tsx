'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from 'recharts';

const backendURL = process.env.NEXT_PUBLIC_BACKEND_URL;

const chartConfig = {
  'SRV-DB01': { label: 'SRV-DB01', color: 'hsl(var(--chart-1))' },
  'PC-MKTG-05': { label: 'PC-MKTG-05', color: 'hsl(var(--chart-2))' },
  'SRV-WEB02': { label: 'SRV-WEB02', color: 'hsl(var(--chart-3))' },
  'DB-PATIENTS': { label: 'DB-PATIENTS', color: 'hsl(var(--chart-4))' },
  'SRV-APP03': { label: 'SRV-APP03', color: 'hsl(var(--chart-5))' },
};

export function AlertsEvolutionChart() {
  const [chartData, setChartData] = React.useState<any[]>([]);
  const [activeBar, setActiveBar] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${backendURL}/api/threat-report`);
        if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`);
        const data = await res.json();

        // ✅ Expected backend data format
        // {
        //   "alerts_evolution": [
        //     { "date": "Mon", "SRV-DB01": 40, "PC-MKTG-05": 24, "SRV-WEB02": 22, "DB-PATIENTS": 10, "SRV-APP03": 13 },
        //     { "date": "Tue", ... }
        //   ]
        // }

        setChartData(data.alerts_evolution || []);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <Card className="rounded-2xl shadow-lg h-full flex flex-col">
        <CardHeader>
          <CardTitle>Alerts Evolution – Top 5 Agents</CardTitle>
          <CardDescription>Loading data...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="rounded-2xl shadow-lg h-full flex flex-col">
        <CardHeader>
          <CardTitle>Alerts Evolution – Top 5 Agents</CardTitle>
          <CardDescription>Error: {error}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl shadow-lg h-full flex flex-col">
      <CardHeader>
        <CardTitle>Alerts Evolution – Top 5 Agents</CardTitle>
        <CardDescription>Alert counts over the last week for each agent.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer config={chartConfig} className="h-[250px] w-full">
          <BarChart
            data={chartData}
            margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
            onMouseMove={(state) => {
              if (state.isTooltipActive && state.activePayload?.[0]?.payload) {
                setActiveBar(state.activePayload[0].payload.date);
              } else {
                setActiveBar(null);
              }
            }}
            onMouseLeave={() => setActiveBar(null)}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              stroke="hsl(var(--muted-foreground))"
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              stroke="hsl(var(--muted-foreground))"
            />
            <ChartTooltip
              content={<ChartTooltipContent />}
              cursor={{ fill: 'hsl(var(--accent) / 0.2)' }}
            />
            <Legend />
            {Object.keys(chartConfig).map((key) => (
              <Bar
                key={key}
                dataKey={key}
                stackId="a"
                fill={chartConfig[key as keyof typeof chartConfig].color}
                stroke="hsl(var(--card))"
                strokeWidth={1}
                style={{
                  filter:
                    activeBar === chartData.find((d) => d.date === activeBar)?.date
                      ? `drop-shadow(0 0 6px ${chartConfig[key as keyof typeof chartConfig].color})`
                      : 'none',
                  transition: 'filter 0.2s ease-in-out',
                }}
              />
            ))}
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

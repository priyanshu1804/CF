"use client"

import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts"
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { type RatingChange } from "@/lib/codeforces"
import { format } from "date-fns"

const chartConfig = {
  rating: {
    label: "Rating",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig

type OverviewProps = {
    ratingHistory: (RatingChange & {handle: string})[] | undefined;
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background/80 backdrop-blur-sm p-2 border border-border rounded-lg shadow-lg">
          <p className="label text-sm text-muted-foreground">{`${format(new Date(label * 1000), "PPpp")}`}</p>
          {payload.map((pld: any, index: number) => (
             <div key={index} style={{ color: pld.stroke }}>
                <p className="intro font-medium">{`${pld.dataKey}: ${pld.value}`}</p>
             </div>
          ))}
        </div>
      );
    }
  
    return null;
  };

export function Overview({ ratingHistory }: OverviewProps) {
  const isComparison = new Set(ratingHistory?.map(item => item.handle)).size > 1;

  const data = ratingHistory?.map(item => ({
    ...item,
    date: format(new Date(item.ratingUpdateTimeSeconds * 1000), "MMM yyyy"),
    rating: item.newRating
  })) || []

  if (!data.length) {
    return (
        <div className="h-[350px] w-full flex items-center justify-center text-muted-foreground">
            No rating history available to display.
        </div>
    )
  }

  const minRating = Math.min(...data.map(item => item.rating)) - 100;
  const maxRating = Math.max(...data.map(item => item.rating)) + 100;


  if (isComparison) {
    const series = Array.from(new Set(data.map(item => item.handle))).map((handle, index) => {
        const handleData = data.filter(item => item.handle === handle);
        return (
          <Line
            key={handle}
            dataKey="rating"
            data={handleData}
            name={handle}
            stroke={`hsl(var(--chart-${index + 1}))`}
            strokeWidth={2}
            dot={false}
            type="monotone"
          />
        );
      });

      return (
        <ChartContainer config={chartConfig} className="h-[350px] w-full">
            <LineChart>
                <CartesianGrid vertical={false} />
                <XAxis
                    dataKey="ratingUpdateTimeSeconds"
                    type="number"
                    domain={['dataMin', 'dataMax']}
                    tickFormatter={(unixTime) => format(new Date(unixTime * 1000), "MMM yyyy")}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                />
                 <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    domain={[minRating, maxRating]}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                {series}
            </LineChart>
        </ChartContainer>
      )
  }


  return (
    <ChartContainer config={chartConfig} className="h-[350px] w-full">
      <LineChart
        accessibilityLayer
        data={data}
        margin={{
          left: 12,
          right: 12,
        }}
      >
        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          domain={[minRating, maxRating]}
        />
        <Tooltip
            cursor={false}
            content={<ChartTooltipContent indicator="line" />}
          />
        <Legend />
        <Line
          dataKey="rating"
          type="monotone"
          stroke="hsl(var(--chart-1))"
          strokeWidth={2}
          dot={{
            fill: "hsl(var(--primary))",
          }}
          activeDot={{
            r: 6,
          }}
        />
      </LineChart>
    </ChartContainer>
  )
}

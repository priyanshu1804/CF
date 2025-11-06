"use client"

import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts"
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

export type TopicProficiency = {
  topic: string,
  proficiency: number,
}

const chartConfig = {
  proficiency: {
    label: "Proficiency",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig

type TopicAnalysisChartProps = {
  data: TopicProficiency[];
}

export function TopicAnalysisChart({ data }: TopicAnalysisChartProps) {

  if (!data || data.length === 0) {
    return (
        <div className="h-[300px] w-full flex items-center justify-center text-muted-foreground">
            Not enough data for topic analysis.
        </div>
    )
  }

  const chartData = data.map(item => ({
    ...item,
    fill: "var(--color-proficiency)",
  }));


  return (
    <ChartContainer config={chartConfig} className="h-[300px] w-full">
      <RadarChart data={chartData}>
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent hideLabel />}
        />
        <PolarGrid />
        <PolarAngleAxis dataKey="topic" />
        <PolarRadiusAxis angle={30} domain={[0, 100]} />
        <Radar
          dataKey="proficiency"
          fill="hsl(var(--chart-1))"
          fillOpacity={0.6}
          stroke="hsl(var(--chart-1))"
        />
      </RadarChart>
    </ChartContainer>
  )
}

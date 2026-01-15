"use client"

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { Card } from "@/components/ui/card"
import { useTheme } from "next-themes"

interface ChartData {
  date: string
  count: number
  [key: string]: string | number
}

interface CategoryData {
  category: string
  count: number
  [key: string]: string | number
}

interface NameData {
  name: string
  count: number
  [key: string]: string | number
}

interface StatsChartProps {
  title: string
  data: ChartData[] | CategoryData[] | NameData[] | any[]
  type?: "line" | "bar" | "pie"
  dataKey?: string
  xAxisKey?: string
}

const COLORS = ["#10b981", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444"]

export function StatsChart({
  title,
  data,
  type = "line",
  dataKey = "count",
  xAxisKey = "date",
}: StatsChartProps) {
  const { theme } = useTheme()
  const isDark = theme === "dark"

  const chartConfig = {
    text: isDark ? "#e5e7eb" : "#374151",
    grid: isDark ? "#374151" : "#e5e7eb",
  }

  if (type === "pie") {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
          {title}
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={(entry: any) => {
                const category = entry.category || entry.name || ""
                const count = entry.count || 0
                return `${category}: ${count}`
              }}
              outerRadius={80}
              fill="#8884d8"
              dataKey={dataKey}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: isDark ? "#1f2937" : "#ffffff",
                border: `1px solid ${chartConfig.grid}`,
                borderRadius: "8px",
              }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </Card>
    )
  }

  if (type === "bar") {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
          {title}
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={chartConfig.grid} />
            <CartesianGrid strokeDasharray="3 3" stroke={chartConfig.grid} />
            <XAxis
              dataKey={xAxisKey}
              stroke={chartConfig.text}
              tick={{ fill: chartConfig.text }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis stroke={chartConfig.text} tick={{ fill: chartConfig.text }} />
            <Tooltip
              contentStyle={{
                backgroundColor: isDark ? "#1f2937" : "#ffffff",
                border: `1px solid ${chartConfig.grid}`,
                borderRadius: "8px",
              }}
            />
            <Legend />
            <Bar dataKey={dataKey} fill="#10b981" />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    )
  }

  // Line chart (default)
  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        {title}
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke={chartConfig.grid} />
          <XAxis
            dataKey={xAxisKey}
            stroke={chartConfig.text}
            tick={{ fill: chartConfig.text }}
          />
          <YAxis stroke={chartConfig.text} tick={{ fill: chartConfig.text }} />
          <Tooltip
            contentStyle={{
              backgroundColor: isDark ? "#1f2937" : "#ffffff",
              border: `1px solid ${chartConfig.grid}`,
              borderRadius: "8px",
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke="#10b981"
            strokeWidth={2}
            dot={{ fill: "#10b981", r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  )
}

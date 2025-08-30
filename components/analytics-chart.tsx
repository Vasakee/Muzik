"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"

const playData = [
  { name: "Jan", plays: 4000, revenue: 120 },
  { name: "Feb", plays: 3000, revenue: 90 },
  { name: "Mar", plays: 5000, revenue: 150 },
  { name: "Apr", plays: 7800, revenue: 234 },
  { name: "May", plays: 8900, revenue: 267 },
  { name: "Jun", plays: 12000, revenue: 360 },
]

const topTracksData = [
  { name: "Midnight Dreams", plays: 45000 },
  { name: "Electric Pulse", plays: 32000 },
  { name: "Ocean Breeze", plays: 28000 },
  { name: "Urban Jungle", plays: 21000 },
  { name: "Starlight", plays: 18000 },
]

interface AnalyticsChartProps {
  type: "plays" | "revenue" | "topTracks"
  title: string
  description?: string
}

export function AnalyticsChart({ type, title, description }: AnalyticsChartProps) {
  if (type === "topTracks") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topTracksData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="plays" fill="hsl(var(--accent))" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={playData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey={type}
              stroke={type === "plays" ? "hsl(var(--primary))" : "hsl(var(--accent))"}
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

"use client"

import { useState } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList } from "recharts"
import { Skeleton } from "@/components/ui/skeleton"
import { Newspaper } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface PublishersChartProps {
  data: Array<{
    name: string
    count: number
    percentage?: number
  }>
  isLoading?: boolean
}

export function PublishersChart({ data, isLoading }: PublishersChartProps) {
  const [selectedPublisher, setSelectedPublisher] = useState<string | null>(null)
  const [hoveredBar, setHoveredBar] = useState<string | null>(null)

  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="space-y-4">
          <Skeleton className="h-6 w-48" />
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-3">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-4 w-12" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const handleBarClick = (data: any) => {
    setSelectedPublisher(data.name)
  }

  return (
    <>
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-card-foreground mb-6">Maisons de Presse les plus lues</h3>

        {data.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
            <Newspaper className="h-12 w-12 mb-3 opacity-50" />
            <p className="text-center text-sm">Les statistiques des maisons de presse apparaîtront ici</p>
            <p className="text-center text-xs mt-1">dès que vos clients commenceront à lire</p>
          </div>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                layout="horizontal"
                margin={{ top: 5, right: 50, left: 20, bottom: 5 }}
                style={{ cursor: "pointer" }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis dataKey="name" type="category" width={120} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "6px",
                    color: "hsl(var(--card-foreground))",
                  }}
                  formatter={(value: number, name: string, props: any) => {
                    const percentage = props.payload.percentage
                    return [
                      `${value.toLocaleString("fr-FR")} lectures${percentage ? ` (${percentage.toFixed(1)}%)` : ""}`,
                      "Lectures",
                    ]
                  }}
                  cursor={{ fill: "hsl(var(--accent))" }}
                />
                <Bar
                  dataKey="count"
                  fill="hsl(var(--primary))"
                  radius={[0, 4, 4, 0]}
                  onClick={handleBarClick}
                  onMouseEnter={(data) => setHoveredBar(data.name)}
                  onMouseLeave={() => setHoveredBar(null)}
                >
                  <LabelList
                    dataKey="count"
                    position="right"
                    style={{
                      fill: "hsl(var(--foreground))",
                      fontSize: "12px",
                      fontWeight: 500,
                    }}
                    formatter={(value: number) => value.toLocaleString("fr-FR")}
                  />
                  {data.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={hoveredBar === entry.name ? "hsl(var(--primary) / 0.8)" : "hsl(var(--primary))"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <Dialog open={selectedPublisher !== null} onOpenChange={() => setSelectedPublisher(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Détails de : {selectedPublisher}</DialogTitle>
            <DialogDescription>Analyse détaillée des lectures pour cette maison de presse</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground mb-4">
              Fonctionnalité à venir : Vous pourrez voir ici les articles les plus lus de cette maison de presse.
            </p>
            <div className="bg-muted/50 rounded-lg p-4">
              <p className="text-sm font-medium mb-2">Exemple de données détaillées :</p>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• Article 1 : 85 lectures</li>
                <li>• Article 2 : 62 lectures</li>
                <li>• Article 3 : 38 lectures</li>
              </ul>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

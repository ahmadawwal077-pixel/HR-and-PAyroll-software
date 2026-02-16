import React from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface DepartmentChartData {
  name: string
  employees: number
  budget?: number
}

interface DepartmentChartProps {
  data: DepartmentChartData[]
}

export default function DepartmentChart({ data }: DepartmentChartProps) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: '12px' }} />
        <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
        <Tooltip 
          contentStyle={{ 
            borderRadius: '8px', 
            border: 'none', 
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            backgroundColor: '#fff'
          }}
        />
        <Legend />
        <Bar dataKey="employees" fill="#2563eb" radius={[8, 8, 0, 0]} />
        {data[0]?.budget && <Bar dataKey="budget" fill="#059669" radius={[8, 8, 0, 0]} />}
      </BarChart>
    </ResponsiveContainer>
  )
}

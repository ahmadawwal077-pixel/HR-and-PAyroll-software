import React from 'react'

export default function Card({ title, children, className = '' }: { title?: string; children: JSX.Element | JSX.Element[]; className?: string }){
  return (
    <div className={`bg-white rounded shadow-sm border border-gray-200 ${className}`}>
      {title && <div className="p-4 border-b border-gray-200"><h3 className="font-semibold">{title}</h3></div>}
      <div className="p-4">{children}</div>
    </div>
  )
}

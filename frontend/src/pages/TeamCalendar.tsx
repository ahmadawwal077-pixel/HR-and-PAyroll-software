import React, { useState } from 'react'
import { ArrowLeft, CaretLeft, CaretRight } from 'phosphor-react'
import { useNavigate } from 'react-router-dom'

type CalendarEvent = 'leave' | 'wfh' | 'training' | 'meeting'

interface DayEvent {
  employee: string
  type: CalendarEvent
  note?: string
}

export default function TeamCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 1, 9)) // Feb 9, 2026
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month')
  const navigate = useNavigate()

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay()
  }

  const days = Array.from({ length: getDaysInMonth(currentDate) }, (_, i) => i + 1)
  const firstDay = getFirstDayOfMonth(currentDate)
  const emptyDays = Array.from({ length: firstDay }, () => null)

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
    setSelectedDay(null)
  }

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
    setSelectedDay(null)
  }

  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })

  const colorMap: Record<CalendarEvent, string> = {
    leave: 'bg-red-100 border-red-300',
    wfh: 'bg-blue-100 border-blue-300',
    training: 'bg-green-100 border-green-300',
    meeting: 'bg-purple-100 border-purple-300'
  }

  // Mock events for demonstration
  const mockEvents: Record<number, DayEvent[]> = {
    10: [{ employee: 'John Doe', type: 'leave' }],
    12: [{ employee: 'Jane Smith', type: 'wfh' }],
    14: [{ employee: 'Mike Johnson', type: 'training' }],
    18: [
      { employee: 'Sarah Wilson', type: 'leave' },
      { employee: 'Tom Brown', type: 'wfh' }
    ],
    25: [{ employee: 'Team Meeting', type: 'meeting' }]
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="p-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/manager/dashboard')}
                className="p-2 hover:bg-white rounded-lg transition"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-3xl font-bold text-slate-900">Team Calendar</h1>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('month')}
                className={`px-4 py-2 rounded-lg transition ${
                  viewMode === 'month'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-slate-300 hover:bg-slate-50'
                }`}
              >
                Month
              </button>
              <button
                onClick={() => setViewMode('week')}
                className={`px-4 py-2 rounded-lg transition ${
                  viewMode === 'week'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-slate-300 hover:bg-slate-50'
                }`}
              >
                Week
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Calendar */}
            <div className="lg:col-span-3 bg-white rounded-lg shadow-sm p-6 border border-slate-200">
              {/* Month/Year Navigation */}
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={handlePrevMonth}
                  className="p-2 hover:bg-slate-100 rounded-lg transition"
                >
                  <CaretLeft className="w-5 h-5" />
                </button>
                <h2 className="text-xl font-bold text-slate-900">{monthName}</h2>
                <button
                  onClick={handleNextMonth}
                  className="p-2 hover:bg-slate-100 rounded-lg transition"
                >
                  <CaretRight className="w-5 h-5" />
                </button>
              </div>

              {/* Day Headers */}
              <div className="grid grid-cols-7 gap-2 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <div key={day} className="text-center text-sm font-semibold text-slate-600 py-2">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-2">
                {emptyDays.map((_, idx) => (
                  <div key={`empty-${idx}`} className="min-h-24 bg-slate-50 rounded-lg"></div>
                ))}
                {days.map((day) => {
                  const events = mockEvents[day] || []
                  return (
                    <div
                      key={day}
                      onClick={() => setSelectedDay(selectedDay === day ? null : day)}
                      className={`min-h-24 p-2 border-2 rounded-lg cursor-pointer transition ${
                        selectedDay === day
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <p className="text-sm font-semibold text-slate-900 mb-1">{day}</p>
                      <div className="space-y-1">
                        {events.slice(0, 2).map((event, idx) => (
                          <div
                            key={idx}
                            className={`text-xs p-1 rounded border ${colorMap[event.type]}`}
                            title={event.employee}
                          >
                            <span className="truncate block">{event.employee.split(' ')[0]}</span>
                          </div>
                        ))}
                        {events.length > 2 && (
                          <div className="text-xs text-slate-600 p-1">
                            +{events.length - 2} more
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Legend */}
              <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
                <h3 className="font-bold text-slate-900 mb-4">Legend</h3>
                <div className="space-y-2">
                  {Object.entries(colorMap).map(([type, classes]) => (
                    <div key={type} className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded border ${classes}`}></div>
                      <span className="text-sm text-slate-600 capitalize">{type.replace('_', ' ')}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Selected Day Events */}
              {selectedDay && (
                <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
                  <h3 className="font-bold text-slate-900 mb-4">
                    Events - {currentDate.toLocaleString('default', { month: 'short' })} {selectedDay}
                  </h3>
                  {(mockEvents[selectedDay] || []).length > 0 ? (
                    <div className="space-y-2">
                      {mockEvents[selectedDay].map((event, idx) => (
                        <div key={idx} className={`p-3 rounded-lg border ${colorMap[event.type]}`}>
                          <p className="text-sm font-medium text-slate-900">{event.employee}</p>
                          <p className="text-xs text-slate-600 mt-1 capitalize">{event.type.replace('_', ' ')}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-600">No events scheduled</p>
                  )}
                </div>
              )}

              {/* Upcoming Events */}
              <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
                <h3 className="font-bold text-slate-900 mb-4">Upcoming Events</h3>
                <div className="space-y-2">
                  {[10, 12, 14, 18, 25].map((day) => (
                    (mockEvents[day] || []).length > 0 && (
                      <div
                        key={day}
                        onClick={() => setSelectedDay(day)}
                        className="p-2 border border-slate-200 rounded hover:bg-slate-50 cursor-pointer transition"
                      >
                        <p className="text-sm font-medium text-slate-900">
                          {currentDate.toLocaleString('default', { month: 'short' })} {day}
                        </p>
                        <p className="text-xs text-slate-600">{mockEvents[day].length} event(s)</p>
                      </div>
                    )
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { X, SlidersHorizontal, RotateCcw } from 'lucide-react'

const RELIGIONS = ['hindu', 'muslim', 'christian', 'sikh', 'buddhist', 'jain', 'parsi', 'other', 'no_religion']
const MARITAL = ['never_married', 'divorced', 'widowed', 'separated']
const EDUCATION = ['high_school', 'diploma', 'bachelors', 'masters', 'phd', 'mbbs', 'ca', 'other']
const INCOME = ['0-3L', '3-5L', '5-10L', '10-20L', '20-50L', '50L+', '1Cr+']
const DIET = ['vegetarian', 'non_vegetarian', 'vegan', 'eggetarian', 'jain']

const defaultFilters = {
  age_min: 22,
  age_max: 40,
  height_min: 150,
  height_max: 200,
  religion: [],
  marital_status: [],
  education: [],
  income: [],
  diet: '',
  city: '',
  state: '',
  manglik: '',
  smoking: '',
  drinking: '',
}

function MultiToggle({ options, selected, onChange, label }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const isSelected = selected.includes(opt)
          return (
            <button
              key={opt}
              type="button"
              onClick={() => {
                onChange(isSelected ? selected.filter((s) => s !== opt) : [...selected, opt])
              }}
              className={`text-xs px-3 py-1.5 rounded-full border transition-all capitalize font-medium ${
                isSelected
                  ? 'bg-maroon border-maroon text-white'
                  : 'border-gray-300 text-gray-600 hover:border-maroon hover:text-maroon'
              }`}
            >
              {opt.replace(/_/g, ' ')}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function RangeField({ label, minKey, maxKey, min, max, unit, filters, onChange }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex items-center gap-3">
        <input
          type="number"
          value={filters[minKey]}
          onChange={(e) => onChange({ ...filters, [minKey]: +e.target.value })}
          min={min}
          max={filters[maxKey]}
          className="input-field w-20 text-center py-2"
        />
        <span className="text-gray-400 text-sm">to</span>
        <input
          type="number"
          value={filters[maxKey]}
          onChange={(e) => onChange({ ...filters, [maxKey]: +e.target.value })}
          min={filters[minKey]}
          max={max}
          className="input-field w-20 text-center py-2"
        />
        {unit && <span className="text-gray-500 text-sm">{unit}</span>}
      </div>
    </div>
  )
}

export default function FilterPanel({ onApply, onClose, initialFilters = {} }) {
  const [filters, setFilters] = useState({ ...defaultFilters, ...initialFilters })

  const handleApply = () => {
    const clean = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => {
        if (Array.isArray(v)) return v.length > 0
        return v !== '' && v !== null && v !== undefined
      })
    )
    onApply(clean)
    onClose?.()
  }

  const handleReset = () => {
    setFilters(defaultFilters)
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
      <div className="bg-white rounded-t-3xl md:rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-3xl">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-maroon" />
            <h2 className="font-bold text-lg">Filter Partners</h2>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleReset} className="text-gray-500 hover:text-maroon text-sm flex items-center gap-1">
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100">
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Age range */}
          <RangeField label="Age Range" minKey="age_min" maxKey="age_max" min={18} max={70} unit="yrs" filters={filters} onChange={setFilters} />

          {/* Height range */}
          <RangeField label="Height Range" minKey="height_min" maxKey="height_max" min={140} max={220} unit="cm" filters={filters} onChange={setFilters} />

          {/* Religion */}
          <MultiToggle label="Religion" options={RELIGIONS} selected={filters.religion} onChange={(v) => setFilters({ ...filters, religion: v })} />

          {/* Marital Status */}
          <MultiToggle label="Marital Status" options={MARITAL} selected={filters.marital_status} onChange={(v) => setFilters({ ...filters, marital_status: v })} />

          {/* Education */}
          <MultiToggle label="Education" options={EDUCATION} selected={filters.education} onChange={(v) => setFilters({ ...filters, education: v })} />

          {/* Income */}
          <MultiToggle label="Annual Income" options={INCOME} selected={filters.income} onChange={(v) => setFilters({ ...filters, income: v })} />

          {/* Diet */}
          <div>
            <label className="label">Diet</label>
            <div className="flex flex-wrap gap-2">
              {DIET.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setFilters({ ...filters, diet: filters.diet === d ? '' : d })}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all capitalize font-medium ${
                    filters.diet === d
                      ? 'bg-maroon border-maroon text-white'
                      : 'border-gray-300 text-gray-600 hover:border-maroon hover:text-maroon'
                  }`}
                >
                  {d.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Location */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">City</label>
              <input
                type="text"
                placeholder="e.g. Mumbai"
                value={filters.city}
                onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">State</label>
              <input
                type="text"
                placeholder="e.g. Maharashtra"
                value={filters.state}
                onChange={(e) => setFilters({ ...filters, state: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          {/* Lifestyle */}
          <div className="grid grid-cols-3 gap-3">
            {[['smoking', 'Smoking'], ['drinking', 'Drinking'], ['manglik', 'Manglik']].map(([key, lbl]) => (
              <div key={key}>
                <label className="label">{lbl}</label>
                <select
                  value={filters[key]}
                  onChange={(e) => setFilters({ ...filters, [key]: e.target.value })}
                  className="input-field py-2"
                >
                  <option value="">Any</option>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* Apply */}
        <div className="sticky bottom-0 bg-white border-t border-gray-100 p-4">
          <button onClick={handleApply} className="btn-primary w-full">
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { Heart, ChevronRight, ChevronLeft, CheckCircle, Upload } from 'lucide-react'
import { profileService } from '../services/profileService'
import { setMyProfile } from '../store/profileSlice'
import { updateUser } from '../store/authSlice'
import toast from 'react-hot-toast'
import { useDropzone } from 'react-dropzone'

const STEPS = [
  { id: 1, title: 'Basic Info', subtitle: 'About yourself' },
  { id: 2, title: 'Background', subtitle: 'Religion & culture' },
  { id: 3, title: 'Career', subtitle: 'Education & work' },
  { id: 4, title: 'Location', subtitle: 'Where you live' },
  { id: 5, title: 'Preferences', subtitle: 'Your ideal partner' },
  { id: 6, title: 'Photo', subtitle: 'Add a photo' },
]

function StepIndicator({ current, total }) {
  return (
    <div className="flex items-center gap-2 mb-8">
      {STEPS.map((step) => (
        <div
          key={step.id}
          className={`flex-1 h-1.5 rounded-full transition-all ${
            step.id <= current ? 'bg-maroon' : 'bg-gray-200'
          }`}
        />
      ))}
    </div>
  )
}

export default function ProfileSetup() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)

  const [form, setForm] = useState({
    gender: '',
    date_of_birth: '',
    marital_status: 'never_married',
    height: '',
    complexion: '',
    body_type: '',
    religion: '',
    caste: '',
    mother_tongue: '',
    manglik: false,
    education: '',
    occupation: '',
    annual_income: '',
    diet: '',
    about_me: '',
    city: '',
    state: '',
    country: 'India',
    pref_age_min: 22,
    pref_age_max: 35,
    pref_height_min: 150,
    pref_height_max: 190,
    pref_religion: '',
  })

  const { getRootProps, getInputProps } = useDropzone({
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
    onDrop: (files) => {
      const file = files[0]
      if (file) {
        setPhotoFile(file)
        setPhotoPreview(URL.createObjectURL(file))
      }
    },
  })

  const updateForm = (updates) => setForm((f) => ({ ...f, ...updates }))

  const handleNext = () => {
    if (step < STEPS.length) setStep(step + 1)
  }
  const handleBack = () => {
    if (step > 1) setStep(step - 1)
  }

  const handleSubmit = async () => {
    setIsLoading(true)
    try {
      const data = { ...form }
      if (photoFile) data.profile_photo = photoFile
      const res = await profileService.createProfile(data)
      dispatch(setMyProfile(res.data))
      dispatch(updateUser({ has_profile: true, profile_complete: res.data.is_complete }))
      toast.success('Profile created successfully!')
      navigate('/discover')
    } catch (error) {
      const msg = error.response?.data
        ? Object.values(error.response.data).flat().join(' ')
        : 'Failed to create profile.'
      toast.error(msg)
    } finally {
      setIsLoading(false)
    }
  }

  const SelectField = ({ label, name, options, required = false }) => (
    <div>
      <label className="label">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
      <select
        value={form[name]}
        onChange={(e) => updateForm({ [name]: e.target.value })}
        className="input-field"
      >
        <option value="">Select {label}</option>
        {options.map(([val, lbl]) => (
          <option key={val} value={val}>{lbl}</option>
        ))}
      </select>
    </div>
  )

  const InputField = ({ label, name, type = 'text', placeholder, required = false }) => (
    <div>
      <label className="label">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
      <input
        type={type}
        value={form[name]}
        onChange={(e) => updateForm({ [name]: e.target.value })}
        placeholder={placeholder}
        className="input-field"
      />
    </div>
  )

  return (
    <div className="min-h-screen bg-cream flex items-start justify-center py-8 px-4">
      <div className="bg-white rounded-3xl shadow-xl p-8 w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 bg-maroon rounded-full flex items-center justify-center">
            <Heart className="w-3.5 h-3.5 text-white fill-white" />
          </div>
          <span className="font-serif font-bold text-maroon">Shaadi</span>
        </div>

        <StepIndicator current={step} total={STEPS.length} />

        <h2 className="text-xl font-bold text-gray-900">{STEPS[step - 1].title}</h2>
        <p className="text-gray-500 text-sm mb-6">{STEPS[step - 1].subtitle}</p>

        {/* Step 1: Basic Info */}
        {step === 1 && (
          <div className="space-y-4">
            <SelectField label="Gender" name="gender" required options={[['M', 'Male'], ['F', 'Female'], ['O', 'Other']]} />
            <InputField label="Date of Birth" name="date_of_birth" type="date" required />
            <SelectField label="Marital Status" name="marital_status" options={[
              ['never_married', 'Never Married'], ['divorced', 'Divorced'],
              ['widowed', 'Widowed'], ['separated', 'Separated'],
            ]} />
            <div>
              <label className="label">Height (cm) <span className="text-red-500">*</span></label>
              <input type="number" value={form.height} onChange={(e) => updateForm({ height: e.target.value })}
                placeholder="e.g. 170" min="140" max="220" className="input-field" />
            </div>
            <SelectField label="Complexion" name="complexion" options={[
              ['fair', 'Fair'], ['wheatish', 'Wheatish'], ['dusky', 'Dusky'], ['dark', 'Dark'],
            ]} />
          </div>
        )}

        {/* Step 2: Background */}
        {step === 2 && (
          <div className="space-y-4">
            <SelectField label="Religion" name="religion" required options={[
              ['hindu', 'Hindu'], ['muslim', 'Muslim'], ['christian', 'Christian'],
              ['sikh', 'Sikh'], ['buddhist', 'Buddhist'], ['jain', 'Jain'],
              ['parsi', 'Parsi'], ['other', 'Other'], ['no_religion', 'No Religion'],
            ]} />
            <InputField label="Caste" name="caste" placeholder="e.g. Brahmin (optional)" />
            <InputField label="Mother Tongue" name="mother_tongue" placeholder="e.g. Hindi, Tamil" required />
            <SelectField label="Diet" name="diet" options={[
              ['vegetarian', 'Vegetarian'], ['non_vegetarian', 'Non-Vegetarian'],
              ['vegan', 'Vegan'], ['eggetarian', 'Eggetarian'], ['jain', 'Jain'],
            ]} />
            <div>
              <label className="label">About Yourself</label>
              <textarea value={form.about_me} onChange={(e) => updateForm({ about_me: e.target.value })}
                placeholder="Write a brief about yourself..." rows={3}
                className="input-field resize-none" maxLength={500} />
            </div>
          </div>
        )}

        {/* Step 3: Career */}
        {step === 3 && (
          <div className="space-y-4">
            <SelectField label="Education" name="education" required options={[
              ['high_school', 'High School'], ['diploma', 'Diploma'],
              ['bachelors', "Bachelor's Degree"], ['masters', "Master's Degree"],
              ['phd', 'PhD / Doctorate'], ['mbbs', 'MBBS'], ['ca', 'CA'], ['other', 'Other'],
            ]} />
            <InputField label="Occupation" name="occupation" placeholder="e.g. Software Engineer" required />
            <SelectField label="Annual Income" name="annual_income" options={[
              ['0-3L', 'Below 3 Lakhs'], ['3-5L', '3-5 Lakhs'], ['5-10L', '5-10 Lakhs'],
              ['10-20L', '10-20 Lakhs'], ['20-50L', '20-50 Lakhs'], ['50L+', '50 Lakhs+'], ['1Cr+', '1 Crore+'],
            ]} />
          </div>
        )}

        {/* Step 4: Location */}
        {step === 4 && (
          <div className="space-y-4">
            <InputField label="City" name="city" placeholder="e.g. Mumbai" required />
            <InputField label="State" name="state" placeholder="e.g. Maharashtra" required />
            <InputField label="Country" name="country" placeholder="India" />
          </div>
        )}

        {/* Step 5: Preferences */}
        {step === 5 && (
          <div className="space-y-4">
            <p className="text-sm text-gray-500 bg-gray-50 p-3 rounded-xl">
              These preferences help us show you the most relevant matches.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Min Age</label>
                <input type="number" value={form.pref_age_min} onChange={(e) => updateForm({ pref_age_min: +e.target.value })}
                  min={18} max={form.pref_age_max} className="input-field" />
              </div>
              <div>
                <label className="label">Max Age</label>
                <input type="number" value={form.pref_age_max} onChange={(e) => updateForm({ pref_age_max: +e.target.value })}
                  min={form.pref_age_min} max={70} className="input-field" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Min Height (cm)</label>
                <input type="number" value={form.pref_height_min} onChange={(e) => updateForm({ pref_height_min: +e.target.value })}
                  min={140} max={form.pref_height_max} className="input-field" />
              </div>
              <div>
                <label className="label">Max Height (cm)</label>
                <input type="number" value={form.pref_height_max} onChange={(e) => updateForm({ pref_height_max: +e.target.value })}
                  min={form.pref_height_min} max={220} className="input-field" />
              </div>
            </div>
            <InputField label="Preferred Religion(s)" name="pref_religion" placeholder="e.g. hindu, any (optional)" />
          </div>
        )}

        {/* Step 6: Photo */}
        {step === 6 && (
          <div className="space-y-4">
            <div {...getRootProps()} className={`photo-upload-area ${photoPreview ? 'border-maroon' : ''}`}>
              <input {...getInputProps()} />
              {photoPreview ? (
                <div className="flex flex-col items-center gap-3">
                  <img src={photoPreview} alt="Preview" className="w-32 h-32 rounded-full object-cover border-4 border-maroon" />
                  <p className="text-sm text-maroon font-medium">Photo selected! Click to change.</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <Upload className="w-10 h-10 text-gray-400" />
                  <p className="font-medium text-gray-700">Upload your photo</p>
                  <p className="text-sm text-gray-400">Drag & drop or click to browse (max 5MB)</p>
                </div>
              )}
            </div>
            <p className="text-xs text-gray-400 text-center">
              A photo gets 10x more responses! You can add more photos later.
            </p>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8">
          <button
            onClick={handleBack}
            disabled={step === 1}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 disabled:opacity-30 disabled:cursor-not-allowed font-medium"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>

          {step < STEPS.length ? (
            <button onClick={handleNext} className="btn-primary flex items-center gap-2">
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="btn-primary flex items-center gap-2"
            >
              {isLoading ? 'Creating...' : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Create Profile
                </>
              )}
            </button>
          )}
        </div>

        <p className="text-center text-gray-400 text-xs mt-4">Step {step} of {STEPS.length}</p>
      </div>
    </div>
  )
}

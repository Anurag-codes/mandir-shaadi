import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Save, Camera, Trash2, Star } from 'lucide-react'
import { profileService } from '../services/profileService'
import { setMyProfile } from '../store/profileSlice'
import { selectMyProfile } from '../store/profileSlice'
import Loader from '../components/common/Loader'
import toast from 'react-hot-toast'
import { useDropzone } from 'react-dropzone'

const MEDIA_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function getPhotoUrl(path) {
  if (!path) return null
  if (path.startsWith('http')) return path
  return `${MEDIA_URL}${path}`
}

export default function EditProfile() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const myProfile = useSelector(selectMyProfile)
  const [isLoading, setIsLoading] = useState(!myProfile)
  const [isSaving, setIsSaving] = useState(false)
  const [photoUploading, setPhotoUploading] = useState(false)
  const [form, setForm] = useState(null)
  const [activeSection, setActiveSection] = useState('basic')

  useEffect(() => {
    if (myProfile) {
      initForm(myProfile)
    } else {
      profileService.getMyProfile()
        .then((res) => {
          dispatch(setMyProfile(res.data))
          initForm(res.data)
        })
        .finally(() => setIsLoading(false))
    }
  }, [])

  const initForm = (profile) => {
    setForm({
      gender: profile.gender || '',
      date_of_birth: profile.date_of_birth || '',
      marital_status: profile.marital_status || 'never_married',
      height: profile.height || '',
      complexion: profile.complexion || '',
      body_type: profile.body_type || '',
      religion: profile.religion || '',
      caste: profile.caste || '',
      mother_tongue: profile.mother_tongue || '',
      manglik: profile.manglik || false,
      education: profile.education || '',
      occupation: profile.occupation || '',
      employer: profile.employer || '',
      annual_income: profile.annual_income || '',
      diet: profile.diet || '',
      smoking: profile.smoking || '',
      drinking: profile.drinking || '',
      about_me: profile.about_me || '',
      hobbies: profile.hobbies || '',
      city: profile.city || '',
      state: profile.state || '',
      country: profile.country || 'India',
      family_type: profile.family_type || '',
      family_values: profile.family_values || '',
      pref_age_min: profile.pref_age_min || 22,
      pref_age_max: profile.pref_age_max || 35,
      pref_height_min: profile.pref_height_min || 150,
      pref_height_max: profile.pref_height_max || 190,
      pref_religion: profile.pref_religion || '',
    })
    if (!myProfile) setIsLoading(false)
  }

  const updateForm = (updates) => setForm((f) => ({ ...f, ...updates }))

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const res = await profileService.updateProfile(form)
      dispatch(setMyProfile(res.data))
      toast.success('Profile updated!')
    } catch (err) {
      const msg = err.response?.data
        ? Object.values(err.response.data).flat().join(' ')
        : 'Failed to save.'
      toast.error(msg)
    } finally {
      setIsSaving(false)
    }
  }

  const { getRootProps, getInputProps } = useDropzone({
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
    onDrop: async (files) => {
      const file = files[0]
      if (!file) return
      setPhotoUploading(true)
      try {
        const res = await profileService.uploadPhoto(file)
        const profileRes = await profileService.getMyProfile()
        dispatch(setMyProfile(profileRes.data))
        toast.success('Photo uploaded!')
      } catch {
        toast.error('Photo upload failed.')
      } finally {
        setPhotoUploading(false)
      }
    },
  })

  const handleDeletePhoto = async (photoId) => {
    try {
      await profileService.deletePhoto(photoId)
      const res = await profileService.getMyProfile()
      dispatch(setMyProfile(res.data))
      toast.success('Photo deleted.')
    } catch {
      toast.error('Failed to delete photo.')
    }
  }

  const handleSetPrimary = async (photoId) => {
    try {
      await profileService.setPrimaryPhoto(photoId)
      const res = await profileService.getMyProfile()
      dispatch(setMyProfile(res.data))
      toast.success('Primary photo updated!')
    } catch {
      toast.error('Failed to update primary photo.')
    }
  }

  if (isLoading || !form) {
    return (
      <div className="flex justify-center py-16">
        <Loader text="Loading profile..." />
      </div>
    )
  }

  const profile = myProfile || {}
  const photos = profile.photos || []

  const SECTIONS = [
    { id: 'basic', label: 'Basic' },
    { id: 'background', label: 'Background' },
    { id: 'career', label: 'Career' },
    { id: 'lifestyle', label: 'Lifestyle' },
    { id: 'preferences', label: 'Preferences' },
    { id: 'photos', label: 'Photos' },
  ]

  const SelectField = ({ label, name, options }) => (
    <div>
      <label className="label">{label}</label>
      <select value={form[name]} onChange={(e) => updateForm({ [name]: e.target.value })} className="input-field">
        <option value="">Select...</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  )

  const InputField = ({ label, name, type = 'text', placeholder }) => (
    <div>
      <label className="label">{label}</label>
      <input type={type} value={form[name]} onChange={(e) => updateForm({ [name]: e.target.value })}
        placeholder={placeholder} className="input-field" />
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">Edit Profile</h1>
        <button onClick={handleSave} disabled={isSaving} className="btn-primary flex items-center gap-2">
          <Save className="w-4 h-4" />
          {isSaving ? 'Saving...' : 'Save'}
        </button>
      </div>

      {/* Profile completion status */}
      {!profile.is_complete && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-5 text-sm text-yellow-700">
          Complete all required fields to make your profile visible.
        </div>
      )}

      {/* Section Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1 mb-6 scrollbar-hide">
        {SECTIONS.map((sec) => (
          <button key={sec.id} onClick={() => setActiveSection(sec.id)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              activeSection === sec.id ? 'bg-maroon text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}>
            {sec.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {activeSection === 'basic' && (
          <>
            <SelectField label="Gender" name="gender" options={[['M', 'Male'], ['F', 'Female'], ['O', 'Other']]} />
            <InputField label="Date of Birth" name="date_of_birth" type="date" />
            <SelectField label="Marital Status" name="marital_status" options={[
              ['never_married', 'Never Married'], ['divorced', 'Divorced'],
              ['widowed', 'Widowed'], ['separated', 'Separated'],
            ]} />
            <InputField label="Height (cm)" name="height" type="number" placeholder="e.g. 170" />
            <SelectField label="Complexion" name="complexion" options={[
              ['fair', 'Fair'], ['wheatish', 'Wheatish'], ['dusky', 'Dusky'], ['dark', 'Dark'],
            ]} />
          </>
        )}

        {activeSection === 'background' && (
          <>
            <SelectField label="Religion" name="religion" options={[
              ['hindu', 'Hindu'], ['muslim', 'Muslim'], ['christian', 'Christian'],
              ['sikh', 'Sikh'], ['buddhist', 'Buddhist'], ['jain', 'Jain'],
              ['parsi', 'Parsi'], ['other', 'Other'], ['no_religion', 'No Religion'],
            ]} />
            <InputField label="Caste" name="caste" placeholder="e.g. Brahmin" />
            <InputField label="Mother Tongue" name="mother_tongue" placeholder="e.g. Hindi, Tamil" />
            <div>
              <label className="label">Manglik</label>
              <div className="flex gap-3">
                {[['', 'Not Specified'], ['true', 'Yes'], ['false', 'No']].map(([v, l]) => (
                  <button key={v} onClick={() => updateForm({ manglik: v === '' ? null : v === 'true' })}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border-2 transition-colors ${
                      String(form.manglik) === v ? 'border-maroon bg-maroon/5 text-maroon' : 'border-gray-200 text-gray-600'
                    }`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <InputField label="City" name="city" placeholder="e.g. Mumbai" />
            <InputField label="State" name="state" placeholder="e.g. Maharashtra" />
            <InputField label="Country" name="country" placeholder="India" />
          </>
        )}

        {activeSection === 'career' && (
          <>
            <SelectField label="Education" name="education" options={[
              ['high_school', 'High School'], ['diploma', 'Diploma'],
              ['bachelors', "Bachelor's"], ['masters', "Master's"],
              ['phd', 'PhD'], ['mbbs', 'MBBS'], ['ca', 'CA'], ['other', 'Other'],
            ]} />
            <InputField label="Occupation" name="occupation" placeholder="e.g. Software Engineer" />
            <InputField label="Employer" name="employer" placeholder="e.g. Google" />
            <SelectField label="Annual Income" name="annual_income" options={[
              ['0-3L', 'Below 3 Lakhs'], ['3-5L', '3-5 Lakhs'], ['5-10L', '5-10 Lakhs'],
              ['10-20L', '10-20 Lakhs'], ['20-50L', '20-50 Lakhs'], ['50L+', '50 Lakhs+'], ['1Cr+', '1 Crore+'],
            ]} />
          </>
        )}

        {activeSection === 'lifestyle' && (
          <>
            <SelectField label="Diet" name="diet" options={[
              ['vegetarian', 'Vegetarian'], ['non_vegetarian', 'Non-Vegetarian'],
              ['vegan', 'Vegan'], ['eggetarian', 'Eggetarian'], ['jain', 'Jain'],
            ]} />
            <SelectField label="Smoking" name="smoking" options={[
              ['no', 'No'], ['occasionally', 'Occasionally'], ['yes', 'Yes'],
            ]} />
            <SelectField label="Drinking" name="drinking" options={[
              ['no', 'No'], ['occasionally', 'Occasionally'], ['yes', 'Yes'],
            ]} />
            <div>
              <label className="label">About Me</label>
              <textarea value={form.about_me} onChange={(e) => updateForm({ about_me: e.target.value })}
                placeholder="Write about yourself..." rows={4} className="input-field resize-none" maxLength={500} />
              <p className="text-xs text-gray-400 mt-1">{form.about_me?.length || 0}/500</p>
            </div>
            <InputField label="Hobbies" name="hobbies" placeholder="e.g. reading, cooking, travel" />
            <SelectField label="Family Type" name="family_type" options={[
              ['joint', 'Joint'], ['nuclear', 'Nuclear'], ['extended', 'Extended'],
            ]} />
            <SelectField label="Family Values" name="family_values" options={[
              ['traditional', 'Traditional'], ['moderate', 'Moderate'], ['liberal', 'Liberal'],
            ]} />
          </>
        )}

        {activeSection === 'preferences' && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <InputField label="Min Age" name="pref_age_min" type="number" />
              <InputField label="Max Age" name="pref_age_max" type="number" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <InputField label="Min Height (cm)" name="pref_height_min" type="number" />
              <InputField label="Max Height (cm)" name="pref_height_max" type="number" />
            </div>
            <InputField label="Preferred Religion" name="pref_religion" placeholder="e.g. Hindu, any" />
          </>
        )}

        {activeSection === 'photos' && (
          <div className="space-y-4">
            <div {...getRootProps()} className="photo-upload-area cursor-pointer">
              <input {...getInputProps()} />
              <div className="flex flex-col items-center gap-2">
                {photoUploading ? (
                  <Loader size="sm" text="Uploading..." />
                ) : (
                  <>
                    <Camera className="w-8 h-8 text-gray-400" />
                    <p className="font-medium text-gray-700 text-sm">Add a photo</p>
                    <p className="text-xs text-gray-400">Max 6 photos, 5MB each</p>
                  </>
                )}
              </div>
            </div>

            {photos.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {photos.map((photo) => {
                  const url = getPhotoUrl(photo.image)
                  return (
                    <div key={photo.id} className="relative group aspect-square rounded-xl overflow-hidden">
                      <img src={url} alt="Photo" className="w-full h-full object-cover" />
                      {photo.is_primary && (
                        <div className="absolute top-1.5 left-1.5 bg-gold text-white text-xs px-1.5 py-0.5 rounded-full flex items-center gap-1">
                          <Star className="w-2.5 h-2.5 fill-white" />
                          Primary
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        {!photo.is_primary && (
                          <button onClick={() => handleSetPrimary(photo.id)}
                            className="w-8 h-8 bg-white rounded-full flex items-center justify-center hover:bg-gold hover:text-white transition-colors"
                            title="Set as primary">
                            <Star className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button onClick={() => handleDeletePhoto(photo.id)}
                          className="w-8 h-8 bg-white rounded-full flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors"
                          title="Delete photo">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Save button (bottom) */}
      {activeSection !== 'photos' && (
        <button onClick={handleSave} disabled={isSaving} className="btn-primary w-full mt-6 flex items-center justify-center gap-2">
          <Save className="w-4 h-4" />
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      )}
    </div>
  )
}

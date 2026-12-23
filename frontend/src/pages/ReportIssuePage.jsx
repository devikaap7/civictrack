import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SidebarLayout from '../components/SidebarLayout';
import ComplaintMap from '../components/ComplaintMap';
import { complaintsAPI } from '../services/api';
import { Upload, MapPin, Sparkles, AlertTriangle, CheckCircle2 } from 'lucide-react';

const CATEGORIES = [
  'Damaged Roads & Potholes',
  'Garbage Accumulation',
  'Water Leakage',
  'Drainage Problems',
  'Broken Streetlights',
  'Public Infrastructure Damage',
];

export default function ReportIssuePage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [address, setAddress] = useState('');
  const [coords, setCoords] = useState({ lat: 28.6139, lng: 77.209 });
  const [files, setFiles] = useState([]);
  const [duplicates, setDuplicates] = useState([]);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLocationSelect = async (lat, lng) => {
    setCoords({ lat, lng });
    try {
      const res = await complaintsAPI.checkDuplicates({ latitude: lat, longitude: lng, category });
      setDuplicates(res.data.duplicates || []);
    } catch {
      setDuplicates([]);
    }
  };

  const handleFileChange = async (e) => {
    const selected = Array.from(e.target.files || []);
    setFiles(selected);
    if (selected.length > 0) {
      const fd = new FormData();
      fd.append('image', selected[0]);
      try {
        const res = await complaintsAPI.classifyImage(fd);
        if (res.data?.suggested_category) {
          setAiSuggestion(res.data);
        }
      } catch {
        // AI classification is optional
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!title.trim() || !description.trim() || !address.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('description', description);
      fd.append('category', category);
      fd.append('address', address);
      fd.append('latitude', coords.lat);
      fd.append('longitude', coords.lng);
      files.forEach((f) => fd.append('images', f));

      const res = await complaintsAPI.create(fd);
      navigate(`/complaints/${res.data.complaint.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SidebarLayout title="Report an Issue" subtitle="Submit a civic problem with location and photos">
      <form onSubmit={handleSubmit} className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-lavender-100 shadow-card space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-civic-text mb-1.5">Issue Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Large pothole near Central Market"
              className="w-full px-4 py-2.5 rounded-xl border border-lavender-200 focus:outline-none focus:ring-2 focus:ring-lavender-400 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-civic-text mb-1.5">Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-lavender-200 focus:outline-none focus:ring-2 focus:ring-lavender-400 text-sm bg-white"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {aiSuggestion && (
            <div className="p-3 rounded-xl bg-lavender-50 border border-lavender-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-lavender-800">
                <Sparkles className="w-4 h-4 text-lavender-600 shrink-0" />
                <span>
                  AI detected: <strong>{aiSuggestion.suggested_category}</strong> ({Math.round((aiSuggestion.confidence || 0.8) * 100)}% confidence)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCategory(aiSuggestion.suggested_category)}
                className="text-xs font-semibold text-lavender-700 hover:underline shrink-0"
              >
                Apply
              </button>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-civic-text mb-1.5">Description *</label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the severity, landmarks, and impact..."
              className="w-full px-4 py-2.5 rounded-xl border border-lavender-200 focus:outline-none focus:ring-2 focus:ring-lavender-400 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-civic-text mb-1.5">Address / Landmark *</label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g., 14 MG Road, Sector 4"
              className="w-full px-4 py-2.5 rounded-xl border border-lavender-200 focus:outline-none focus:ring-2 focus:ring-lavender-400 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-civic-text mb-1.5">Upload Photographs</label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-lavender-200 rounded-2xl p-6 cursor-pointer hover:bg-lavender-50/50 transition-colors">
              <Upload className="w-6 h-6 text-lavender-600 mb-2" />
              <span className="text-sm font-medium text-civic-text">Click to upload images</span>
              <span className="text-xs text-civic-subtext mt-1">PNG, JPG up to 5MB each</span>
              <input type="file" multiple accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
            {files.length > 0 && (
              <p className="text-xs text-emerald-700 mt-2 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {files.length} file(s) selected
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-lavender-600 text-white font-semibold hover:bg-lavender-700 transition-all disabled:opacity-60"
          >
            {loading ? 'Submitting Complaint...' : 'Submit Complaint'}
          </button>
        </div>

        {/* Map Picker */}
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-lavender-100 shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-civic-text flex items-center gap-2">
                <MapPin className="w-4 h-4 text-lavender-600" />
                Pin Issue Location
              </h3>
              <span className="text-xs text-civic-subtext">
                {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
              </span>
            </div>
            <p className="text-xs text-civic-subtext">Click anywhere on the map to set the exact issue coordinates.</p>
            <ComplaintMap
              pickerMode
              selectedPosition={coords}
              onLocationSelect={handleLocationSelect}
              center={[coords.lat, coords.lng]}
              height="380px"
            />
          </div>

          {duplicates.length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
              <div className="flex items-center gap-2 text-amber-800 font-semibold text-sm">
                <AlertTriangle className="w-4 h-4" />
                Similar nearby issues detected
              </div>
              <p className="text-xs text-amber-700">
                There are {duplicates.length} existing complaint(s) in this category near your selected location:
              </p>
              <ul className="text-xs text-amber-800 list-disc pl-5 space-y-1">
                {duplicates.map((d) => (
                  <li key={d.id}>
                    {d.complaint_code}: {d.title} ({d.status})
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </form>
    </SidebarLayout>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus, X } from 'lucide-react';
import api, { getErrorMessage, getFieldErrors } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { QUANTITY_UNITS, FOOD_TYPES, CITIES } from '../../utils/constants';

const emptyForm = {
  foodName: '', categoryId: '', description: '', quantity: '', quantityUnit: 'KG', foodType: 'VEGETARIAN',
  preparedAt: '', expiresAt: '', pickupStart: '', pickupEnd: '', pickupAddress: '', city: '', notes: '',
};

export default function NewDonation() {
  const navigate = useNavigate();
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.data));
  }, []);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/jpg'].includes(file.type)) {
      toast.error('Only JPEG, PNG, or WEBP images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5MB.');
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    setFormError('');
    setSubmitting(true);
    try {
      let imageUrl;
      if (imageFile) {
        const fd = new FormData();
        fd.append('image', imageFile);
        const uploadRes = await api.post('/uploads/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        imageUrl = uploadRes.data.url;
      }

      const payload = { ...form, quantity: Number(form.quantity), imageUrl };
      const res = await api.post('/donations', payload);
      toast.success('Donation published successfully.');
      navigate(`/donor/donations/${res.data.data.id}`);
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      if (fieldErrors) setErrors(fieldErrors);
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-semibold text-brand-950 mb-1">Create a Donation</h1>
      <p className="text-brand-600/80 text-sm mb-8">Fill in the details of your surplus food so NGOs can find and request it.</p>

      <form onSubmit={submit} className="card p-6 space-y-6">
        {formError && <div className="rounded-lg bg-clay-500/10 text-clay-700 text-sm px-3 py-2">{formError}</div>}

        {/* Image */}
        <div>
          <label className="label">Food image</label>
          {imagePreview ? (
            <div className="relative w-40 h-40">
              <img src={imagePreview} alt="Preview" className="w-40 h-40 object-cover rounded-xl" />
              <button type="button" onClick={() => { setImageFile(null); setImagePreview(null); }} className="absolute -top-2 -right-2 bg-white rounded-full shadow p-1 text-brand-700">
                <X size={14} />
              </button>
            </div>
          ) : (
            <label className="w-40 h-40 rounded-xl border-2 border-dashed border-brand-200 flex flex-col items-center justify-center gap-2 text-brand-400 cursor-pointer hover:bg-brand-50">
              <ImagePlus size={22} />
              <span className="text-xs">Upload image</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleImage} />
            </label>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="foodName">Food name</label>
            <input id="foodName" required className="input" value={form.foodName} onChange={set('foodName')} placeholder="e.g. Vegetable Biryani" />
            {errors.foodName && <p className="field-error">{errors.foodName}</p>}
          </div>
          <div>
            <label className="label" htmlFor="categoryId">Category</label>
            <select id="categoryId" required className="input" value={form.categoryId} onChange={set('categoryId')}>
              <option value="">Select category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {errors.categoryId && <p className="field-error">{errors.categoryId}</p>}
          </div>
        </div>

        <div>
          <label className="label" htmlFor="description">Description</label>
          <textarea id="description" rows={3} className="input" value={form.description} onChange={set('description')} placeholder="Brief description of the food" />
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="label" htmlFor="quantity">Quantity</label>
            <input id="quantity" type="number" min="0.1" step="0.1" required className="input" value={form.quantity} onChange={set('quantity')} placeholder="e.g. 25" />
            {errors.quantity && <p className="field-error">{errors.quantity}</p>}
          </div>
          <div>
            <label className="label" htmlFor="quantityUnit">Unit</label>
            <select id="quantityUnit" className="input" value={form.quantityUnit} onChange={set('quantityUnit')}>
              {QUANTITY_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="foodType">Food type</label>
            <select id="foodType" className="input" value={form.foodType} onChange={set('foodType')}>
              {FOOD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="preparedAt">Prepared at</label>
            <input id="preparedAt" type="datetime-local" required className="input" value={form.preparedAt} onChange={set('preparedAt')} />
            {errors.preparedAt && <p className="field-error">{errors.preparedAt}</p>}
          </div>
          <div>
            <label className="label" htmlFor="expiresAt">Best before / expires at</label>
            <input id="expiresAt" type="datetime-local" required className="input" value={form.expiresAt} onChange={set('expiresAt')} />
            {errors.expiresAt && <p className="field-error">{errors.expiresAt}</p>}
          </div>
          <div>
            <label className="label" htmlFor="pickupStart">Pickup start</label>
            <input id="pickupStart" type="datetime-local" required className="input" value={form.pickupStart} onChange={set('pickupStart')} />
            {errors.pickupStart && <p className="field-error">{errors.pickupStart}</p>}
          </div>
          <div>
            <label className="label" htmlFor="pickupEnd">Pickup end</label>
            <input id="pickupEnd" type="datetime-local" required className="input" value={form.pickupEnd} onChange={set('pickupEnd')} />
            {errors.pickupEnd && <p className="field-error">{errors.pickupEnd}</p>}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="city">City</label>
            <input id="city" list="cities" required className="input" value={form.city} onChange={set('city')} placeholder="Coimbatore" />
            <datalist id="cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
            {errors.city && <p className="field-error">{errors.city}</p>}
          </div>
          <div>
            <label className="label" htmlFor="pickupAddress">Pickup address</label>
            <input id="pickupAddress" required className="input" value={form.pickupAddress} onChange={set('pickupAddress')} placeholder="Street, landmark" />
            {errors.pickupAddress && <p className="field-error">{errors.pickupAddress}</p>}
          </div>
        </div>

        <div>
          <label className="label" htmlFor="notes">Additional notes</label>
          <textarea id="notes" rows={2} className="input" value={form.notes} onChange={set('notes')} placeholder="Anything NGOs should know" />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? 'Publishing…' : 'Publish donation'}
          </button>
        </div>
      </form>
    </div>
  );
}

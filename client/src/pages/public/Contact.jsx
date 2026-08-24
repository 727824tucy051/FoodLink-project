import { useState } from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export default function Contact() {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error('Please fill in all fields.');
      return;
    }
    // This is a demo contact form for the academic project; in production this would POST to a backend endpoint.
    setSubmitted(true);
    toast.success('Message sent. We will get back to you soon.');
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 grid md:grid-cols-2 gap-12">
      <div>
        <h1 className="text-4xl font-semibold text-brand-950 mb-4">Contact & Help</h1>
        <p className="text-brand-700/80 mb-8">
          Have a question about donating, partnering as an NGO, or using the platform?
          Reach out — we're happy to help.
        </p>
        <div className="space-y-4 text-sm">
          <div className="flex items-center gap-3 text-brand-800"><Mail size={18} className="text-brand-500" /> hello@foodlink.org</div>
          <div className="flex items-center gap-3 text-brand-800"><Phone size={18} className="text-brand-500" /> +91 98400 00000</div>
          <div className="flex items-center gap-3 text-brand-800"><MapPin size={18} className="text-brand-500" /> Coimbatore, Tamil Nadu, India</div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card p-6">
        {submitted && (
          <div className="mb-4 rounded-lg bg-brand-50 text-brand-700 text-sm px-3 py-2">
            Thanks — we've received your message.
          </div>
        )}
        <div className="mb-4">
          <label className="label" htmlFor="name">Name</label>
          <input id="name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" />
        </div>
        <div className="mb-4">
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
        </div>
        <div className="mb-6">
          <label className="label" htmlFor="message">Message</label>
          <textarea id="message" rows={5} className="input" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="How can we help?" />
        </div>
        <button type="submit" className="btn-primary w-full">Send message</button>
      </form>
    </div>
  );
}

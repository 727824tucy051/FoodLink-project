import { Link } from 'react-router-dom';
import { Leaf, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-brand-950 text-brand-100 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-white">
              <Leaf size={16} />
            </div>
            <span className="font-display text-lg font-semibold text-white">FoodLink</span>
          </div>
          <p className="text-sm text-brand-300 leading-relaxed">
            Connecting surplus food with the people who need it most — reducing waste, one donation at a time.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white mb-3">Platform</h4>
          <ul className="space-y-2 text-sm text-brand-300">
            <li><Link to="/about" className="hover:text-white">About FoodLink</Link></li>
            <li><Link to="/how-it-works" className="hover:text-white">How It Works</Link></li>
            <li><Link to="/register" className="hover:text-white">Become a Donor</Link></li>
            <li><Link to="/register" className="hover:text-white">Join as an NGO</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white mb-3">Support</h4>
          <ul className="space-y-2 text-sm text-brand-300">
            <li><Link to="/contact" className="hover:text-white">Contact Us</Link></li>
            <li><Link to="/login" className="hover:text-white">Log In</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white mb-3">Get in Touch</h4>
          <ul className="space-y-2.5 text-sm text-brand-300">
            <li className="flex items-center gap-2"><Mail size={15} /> hello@foodlink.org</li>
            <li className="flex items-center gap-2"><Phone size={15} /> +91 98400 00000</li>
            <li className="flex items-center gap-2"><MapPin size={15} /> Coimbatore, Tamil Nadu, India</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-brand-800 py-5 text-center text-xs text-brand-400">
        © {new Date().getFullYear()} FoodLink. Built as an academic project for social good.
      </div>
    </footer>
  );
}

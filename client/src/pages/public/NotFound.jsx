import { Link } from 'react-router-dom';
import { Leaf } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-4 py-28 text-center">
      <div className="w-16 h-16 rounded-full bg-brand-100 text-brand-500 flex items-center justify-center mx-auto mb-6">
        <Leaf size={28} />
      </div>
      <h1 className="text-3xl font-semibold text-brand-950 mb-2">Page not found</h1>
      <p className="text-brand-600/80 mb-8">The page you're looking for doesn't exist or may have moved.</p>
      <Link to="/" className="btn-primary">Back to home</Link>
    </div>
  );
}

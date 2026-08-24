import { Routes, Route } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import ProtectedRoute from './components/ProtectedRoute';

import Landing from './pages/public/Landing';
import Join from './pages/public/Join';
import About from './pages/public/About';
import HowItWorks from './pages/public/HowItWorks';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import Contact from './pages/public/Contact';
import NotFound from './pages/public/NotFound';
import Notifications from './pages/Notifications';

import DonorDashboard from './pages/donor/Dashboard';
import DonorDonations from './pages/donor/Donations';
import NewDonation from './pages/donor/NewDonation';
import DonorDonationDetail from './pages/donor/DonationDetail';
import DonorRequests from './pages/donor/Requests';
import DonorProfile from './pages/donor/Profile';

import NgoDashboard from './pages/ngo/Dashboard';
import NgoFood from './pages/ngo/Food';
import NgoFoodDetail from './pages/ngo/FoodDetail';
import NgoRequests from './pages/ngo/Requests';
import NgoRequestDetail from './pages/ngo/RequestDetail';
import NgoProfile from './pages/ngo/Profile';

import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminDonations from './pages/admin/Donations';
import AdminRequests from './pages/admin/Requests';
import AdminCategories from './pages/admin/Categories';
import AdminAnalytics from './pages/admin/Analytics';
import AdminProfile from './pages/admin/Profile';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        {/* Public */}
        <Route path="/" element={<Landing />} />
        <Route path="/join" element={<Join />} />
        <Route path="/about" element={<About />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/contact" element={<Contact />} />

        {/* Any authenticated user */}
        <Route element={<ProtectedRoute />}>
          <Route path="/notifications" element={<Notifications />} />
        </Route>

        {/* Donor */}
        <Route element={<ProtectedRoute roles={['DONOR']} />}>
          <Route path="/donor/dashboard" element={<DonorDashboard />} />
          <Route path="/donor/donations" element={<DonorDonations />} />
          <Route path="/donor/donations/new" element={<NewDonation />} />
          <Route path="/donor/donations/:id" element={<DonorDonationDetail />} />
          <Route path="/donor/requests" element={<DonorRequests />} />
          <Route path="/donor/profile" element={<DonorProfile />} />
        </Route>

        {/* NGO */}
        <Route element={<ProtectedRoute roles={['NGO']} />}>
          <Route path="/ngo/dashboard" element={<NgoDashboard />} />
          <Route path="/ngo/food" element={<NgoFood />} />
          <Route path="/ngo/food/:id" element={<NgoFoodDetail />} />
          <Route path="/ngo/requests" element={<NgoRequests />} />
          <Route path="/ngo/requests/:id" element={<NgoRequestDetail />} />
          <Route path="/ngo/profile" element={<NgoProfile />} />
        </Route>

        {/* Admin */}
        <Route element={<ProtectedRoute roles={['ADMIN']} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/donations" element={<AdminDonations />} />
          <Route path="/admin/requests" element={<AdminRequests />} />
          <Route path="/admin/categories" element={<AdminCategories />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
          <Route path="/admin/profile" element={<AdminProfile />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

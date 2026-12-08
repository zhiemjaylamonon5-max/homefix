import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-[#F3F4F6] border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link to="/" className="font-display text-xl font-bold text-[#15803D]">
              HomeFix
            </Link>
            <p className="mt-2 text-sm font-medium text-[#166534]">Your home, our priority.</p>
            <p className="mt-3 text-sm text-gray-600 max-w-md leading-relaxed">
              Connecting homeowners with trusted repair and maintenance professionals for plumbing,
              electrical, carpentry, air conditioning, painting, and home cleaning.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#1F2937] mb-3">
              Marketplace
            </h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <Link to="/services" className="hover:text-[#15803D] transition-colors">
                  Browse Services
                </Link>
              </li>
              <li>
                <Link to="/technicians" className="hover:text-[#15803D] transition-colors">
                  Find Technicians
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="hover:text-[#15803D] transition-colors">
                  Customer Reviews
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#1F2937] mb-3">
              Account
            </h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <Link to="/login" className="hover:text-[#15803D] transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#15803D] transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[#15803D] transition-colors">
                  My Dashboard
                </Link>
              </li>
              <li>
                <Link to="/payments" className="hover:text-[#15803D] transition-colors">
                  Payment Information
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>&copy; {new Date().getFullYear()} HomeFix. All rights reserved.</p>
          <p>Home Repair and Maintenance Booking System</p>
        </div>
      </div>
    </footer>
  );
}

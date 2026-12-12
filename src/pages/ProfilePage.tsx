import { useEffect, useState, type FormEvent } from 'react';
import { User, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function ProfilePage() {
  const { user, profile, technician, profileError, refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [bio, setBio] = useState('');
  const [yearsExperience, setYearsExperience] = useState('0');
  const [serviceArea, setServiceArea] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name);
      setPhone(profile.phone ?? '');
      setAddress(profile.address ?? '');
    } else if (user) {
      const meta = user.user_metadata ?? {};
      setFullName((meta.full_name as string) || user.email?.split('@')[0] || '');
      setPhone((meta.phone as string) || '');
      setAddress((meta.address as string) || '');
    }

    if (technician) {
      setBio(technician.bio);
      setYearsExperience(String(technician.years_experience));
      setServiceArea(technician.service_area);
      setIsAvailable(technician.is_available);
    }
  }, [profile, technician, user]);

  const effectiveRole =
    profile?.role ?? (user?.user_metadata?.role === 'technician' ? 'technician' : 'customer');

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!user?.id) {
      showToast('You must be signed in to save your profile.', 'error');
      return;
    }
    if (fullName.trim().length < 2) {
      showToast('Full name must be at least 2 characters.', 'error');
      return;
    }

    setSaving(true);
    let profErr: { message: string } | null = null;

    if (profile) {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName.trim(),
          phone: phone.trim() || null,
          address: address.trim() || null,
        })
        .eq('id', user.id);
      profErr = error;
    } else {
      const { error } = await supabase.from('profiles').insert({
        id: user.id,
        email: user.email ?? `${user.id}@homefix.local`,
        full_name: fullName.trim(),
        phone: phone.trim() || null,
        address: address.trim() || null,
        role: effectiveRole,
      });
      profErr = error;
    }

    if (profErr) {
      setSaving(false);
      showToast(`Could not save profile: ${profErr.message}`, 'error');
      return;
    }

    if (effectiveRole === 'technician') {
      let techErr: { message: string } | null = null;
      if (technician) {
        const { error } = await supabase
          .from('technicians')
          .update({
            bio: bio.trim(),
            years_experience: Math.max(0, Number(yearsExperience) || 0),
            service_area: serviceArea.trim() || 'General / Nationwide',
            is_available: isAvailable,
          })
          .eq('id', user.id);
        techErr = error;
      } else {
        const { error } = await supabase.from('technicians').insert({
          id: user.id,
          bio: bio.trim(),
          years_experience: Math.max(0, Number(yearsExperience) || 0),
          service_area: serviceArea.trim() || 'General / Nationwide',
          is_available: isAvailable,
        });
        techErr = error;
      }

      if (techErr) {
        setSaving(false);
        showToast(`Could not save technician info: ${techErr.message}`, 'error');
        return;
      }
    }

    await refreshProfile();
    setSaving(false);
    showToast('Your profile has been updated!', 'success');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-11 w-11 rounded-lg bg-[#F0FDF4] text-[#15803D] flex items-center justify-center">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1F2937]">Account Profile</h1>
            <p className="text-xs text-gray-500">
              {profile?.email || user?.email} · Role:{' '}
              <span className="capitalize font-medium">{effectiveRole}</span>
            </p>
          </div>
        </div>

        {profileError && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3.5 flex items-start gap-2.5 text-sm text-[#DC2626]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>Database notice: {profileError}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#1F2937] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1F2937] mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1F2937] mb-1">
              Default Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm"
            />
          </div>

          {effectiveRole === 'technician' && (
            <div className="pt-4 border-t border-gray-200 space-y-4">
              <h2 className="font-display text-lg font-semibold text-[#1F2937]">
                Technician Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#1F2937] mb-1">
                    Service Area
                  </label>
                  <input
                    type="text"
                    value={serviceArea}
                    onChange={(e) => setServiceArea(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1F2937] mb-1">
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="70"
                    value={yearsExperience}
                    onChange={(e) => setYearsExperience(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1F2937] mb-1">
                  Professional Bio
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-[#1F2937] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                  className="h-4 w-4 accent-[#15803D]"
                />
                Available to receive new booking requests
              </label>
            </div>
          )}

          <div className="pt-3">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

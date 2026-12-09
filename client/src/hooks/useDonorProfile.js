import { useCallback, useEffect, useRef, useState } from 'react';
import ApiClient from '../services/api';
import { useAuth } from './useAuth';

function buildFallbackDonor(session) {
  if (!session) return null;
  return {
    id: session.userId,
    userId: session.userId,
    name: session.name || 'Registered Donor',
    email: session.email || '',
    phone: '',
    bloodGroup: session.bloodGroup || 'O+',
    city: 'Patiala',
    area: '',
    profilePhoto: session.profilePhoto || null,
    eligibilityStatus: 'Eligible Now',
    daysUntilEligible: 0,
    lastDonationDate: 'None',
    nextEligibleDate: 'Immediate',
    totalDonations: 0,
    livesSaved: 0,
    badge: 'New Donor',
    healthVitals: {
      weight: '68 kg',
      hemoglobin: '14.0 g/dL (Normal)',
      bloodPressure: '120/80 mmHg',
      pulse: '72 bpm',
    },
    appointments: [],
    donations: [],
    documents: [],
  };
}

/**
 * Fetches and manages authoritative donor profile, donations, appointments,
 * and documents from GET /api/donors/profile.
 */
export function useDonorProfile() {
  const { session } = useAuth();
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const userId = session?.userId || null;

  const [donor, setDonor] = useState(() => buildFallbackDonor(session));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await ApiClient.donor.getProfile();
      if (res && res.success && res.data && res.data.donor) {
        setDonor(res.data.donor);
      } else {
        setDonor((prev) => prev || buildFallbackDonor(sessionRef.current));
      }
    } catch (err) {
      setError(err.message || 'Unable to load donor profile.');
      setDonor((prev) => prev || buildFallbackDonor(sessionRef.current));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return {
    donor,
    setDonor,
    loading,
    error,
    refetch: fetchProfile,
  };
}

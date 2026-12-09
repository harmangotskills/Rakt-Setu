import { useCallback, useEffect, useRef, useState } from 'react';
import ApiClient from '../services/api';
import { useAuth } from './useAuth';

function buildFallbackFacility(portalRole, session) {
  if (portalRole === 'BLOOD_BANK') {
    return {
      facilityId: session?.facilityId || 'bb_01',
      name: session?.facilityName || 'Patiala Central Blood Centre',
      license: 'PB-CENTRAL-BB-2024',
      type: 'Blood Bank',
      city: 'Patiala',
      emergencyPhone: '+91 175 221 9999',
      coldStorageTemp: '3.8 °C',
      storageCapacity: '2,500 Units',
      reservedUnits: 12,
      inventory: {},
    };
  }

  return {
    facilityId: session?.facilityId || 'hosp_01',
    name: session?.facilityName || 'Government Rajindra Hospital, Patiala',
    license: 'PB-NABH-2024-8841',
    type: 'Hospital',
    city: 'Patiala',
    emergencyPhone: '+91 175 221 9999',
    inventory: {},
  };
}

/**
 * Loads the current Hospital or Blood Bank facility profile from GET /api/hospitals,
 * matching session.facilityId or session.facilityName without refetching on profile edits.
 */
export function useFacilityProfile(portalRole = 'HOSPITAL') {
  const { session } = useAuth();
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const userId = session?.userId || null;

  const [facility, setFacility] = useState(() => buildFallbackFacility(portalRole, session));
  const [loading, setLoading] = useState(true);

  const fetchFacility = useCallback(async () => {
    setLoading(true);
    const curSession = sessionRef.current;
    try {
      const res = await ApiClient.hospitals.getAll();
      if (res && res.success && res.data && Array.isArray(res.data.facilities)) {
        const list = res.data.facilities;
        let matched = null;

        if (curSession?.facilityId) {
          matched = list.find(
            (f) => f.facilityId === curSession.facilityId || f._id === curSession.facilityId
          );
        }
        if (!matched && curSession?.facilityName) {
          const targetName = curSession.facilityName.toLowerCase();
          matched = list.find((f) => f.name && f.name.toLowerCase() === targetName);
        }
        if (!matched) {
          if (portalRole === 'BLOOD_BANK') {
            matched = list.find((f) => f.type === 'Blood Bank') || list[list.length - 1];
          } else {
            matched = list.find((f) => f.type === 'Hospital') || list[0];
          }
        }

        if (matched) {
          setFacility(matched);
        }
      }
    } catch {
      setFacility((prev) => prev || buildFallbackFacility(portalRole, curSession));
    } finally {
      setLoading(false);
    }
  }, [portalRole, userId]);

  useEffect(() => {
    fetchFacility();
  }, [fetchFacility]);

  return {
    facility,
    setFacility,
    loading,
    refetch: fetchFacility,
  };
}

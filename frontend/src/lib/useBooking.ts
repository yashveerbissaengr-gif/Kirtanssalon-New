import { useState, useCallback, useMemo, useEffect } from 'react';
import { db } from './firebase';
import { collection, addDoc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { calculateTokenFee, generateKToken } from './token-logic';

export const useBooking = (initialGender: 'Men' | 'Women' | null = null) => {
  const [gender, setGender] = useState<'Men' | 'Women' | null>(initialGender);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [activeTokens, setActiveTokens] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Real-time listener for tokens
  useEffect(() => {
    const q = query(collection(db, "bookings"), orderBy("timestamp", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tokensData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setActiveTokens(tokensData);
    });
    return () => unsubscribe();
  }, []);

  const tokenFee = useMemo(() => {
    if (!gender) return 0;
    return calculateTokenFee(gender, selectedServices.length);
  }, [gender, selectedServices.length]);

  const toggleService = useCallback((id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }, []);

  const createBooking = async (staffName: string) => {
    if (!gender || selectedServices.length === 0) return;
    
    setIsSubmitting(true);
    try {
      const tokenId = generateKToken(activeTokens.length + 101);
      await addDoc(collection(db, "bookings"), {
        tokenId,
        gender,
        services: selectedServices,
        staff: staffName,
        fee: tokenFee,
        status: 'pending',
        timestamp: new Date().toISOString()
      });
      return tokenId;
    } catch (error) {
      console.error("Booking failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    gender,
    setGender,
    selectedServices,
    toggleService,
    tokenFee,
    createBooking,
    activeTokens,
    isSubmitting
  };
};

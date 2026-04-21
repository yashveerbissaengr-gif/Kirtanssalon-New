import { useState, useCallback, useMemo } from 'react';
import { calculateTokenFee, generateKToken } from './token-logic';

export const useTokenLogic = (initialGender: 'Men' | 'Women' | null = null) => {
  const [gender, setGender] = useState<'Men' | 'Women' | null>(initialGender);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  const tokenFee = useMemo(() => {
    if (!gender) return 0;
    return calculateTokenFee(gender, selectedServices.length);
  }, [gender, selectedServices.length]);

  const toggleService = useCallback((id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }, []);

  const resetSelection = useCallback(() => {
    setSelectedServices([]);
  }, []);

  return {
    gender,
    setGender,
    selectedServices,
    toggleService,
    resetSelection,
    tokenFee,
    generateKToken: (index: number) => generateKToken(index),
  };
};

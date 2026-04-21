export const calculateTokenFee = (gender: 'Men' | 'Women', serviceCount: number): number => {
  const feePerService = gender === 'Men' ? 20 : 25;
  return serviceCount * feePerService;
};

export const generateKToken = (index: number): string => {
  // Generates K-Series token like K-101, K-102, etc.
  return `K-${100 + index}`;
};

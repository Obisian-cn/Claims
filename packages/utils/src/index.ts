export const generateClaimId = (): string => {
  return `CLM-${Math.floor(1000 + Math.random() * 9000)}`;
};

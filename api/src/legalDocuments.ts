// Shared by the browser and the API. Update the database validator with each release.
export const termsVersion = "2026-12-23-draft.1";
export const privacyVersion = "2026-12-23-draft.2";

export function legalAcceptance(checked: boolean) {
  return {
    termsAccepted: checked,
    privacyAcknowledged: checked,
    termsVersion,
    privacyVersion,
  };
}

export type LegalAcceptanceData = ReturnType<typeof legalAcceptance>;

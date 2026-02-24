/**
 * Calculate apartment charges for a published expense list
 * This implements the Romanian expense allocation methods:
 * - Per Individual Share (Cota-parte indiviza)
 * - Per Number of Persons (Pe numar de persoane)
 * - Per Beneficiary / Per Apartment (Pe beneficiari)
 * - Per Metered Consumption (Pe consumatori tehnici)
 */
export declare function calculateApartmentCharges(expenseListId: string, associationId: string): Promise<void>;
/**
 * Calculate penalty for overdue payments
 * Romanian law allows penalties for late payments
 */
export declare function calculatePenalty(chargeId: string, penaltyRate: number, gracePeriodDays: number): Promise<number>;
/**
 * Update penalty for all overdue charges in an expense list
 */
export declare function updateOverduePenalties(expenseListId: string, penaltyRate: number, gracePeriodDays: number): Promise<void>;
declare const _default: {
    calculateApartmentCharges: typeof calculateApartmentCharges;
    calculatePenalty: typeof calculatePenalty;
    updateOverduePenalties: typeof updateOverduePenalties;
};
export default _default;
//# sourceMappingURL=expenseCalculator.d.ts.map
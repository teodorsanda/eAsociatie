import { 
  calculateApartmentShare, 
  calculatePenalty, 
  calculateMonthlyCharges,
  ApartmentShareInput,
  PenaltyInput,
  MonthlyChargeInput
} from '../expenseCalculator';

describe('Expense Calculator Service', () => {
  describe('calculateApartmentShare', () => {
    it('should calculate equal share for apartments with same share', () => {
      const input: ApartmentShareInput = {
        totalAmount: 1000,
        apartments: [
          { id: '1', share: 100 },
          { id: '2', share: 100 },
          { id: '3', share: 100 },
        ],
      };

      const result = calculateApartmentShare(input);
      
      expect(result[0].amount).toBeCloseTo(333.33, 1);
      expect(result[1].amount).toBeCloseTo(333.33, 1);
      expect(result[2].amount).toBeCloseTo(333.33, 1);
    });

    it('should calculate proportional share based on apartment share value', () => {
      const input: ApartmentShareInput = {
        totalAmount: 1000,
        apartments: [
          { id: '1', share: 200 },
          { id: '2', share: 100 },
        ],
      };

      const result = calculateApartmentShare(input);
      
      expect(result[0].amount).toBeCloseTo(666.67, 1);
      expect(result[1].amount).toBeCloseTo(333.33, 1);
    });

    it('should handle zero total amount', () => {
      const input: ApartmentShareInput = {
        totalAmount: 0,
        apartments: [
          { id: '1', share: 100 },
        ],
      };

      const result = calculateApartmentShare(input);
      
      expect(result[0].amount).toBe(0);
    });

    it('should handle empty apartments array', () => {
      const input: ApartmentShareInput = {
        totalAmount: 1000,
        apartments: [],
      };

      const result = calculateApartmentShare(input);
      
      expect(result).toEqual([]);
    });
  });

  describe('calculatePenalty', () => {
    it('should calculate penalty for late payment', () => {
      const input: PenaltyInput = {
        amount: 1000,
        daysOverdue: 30,
        dailyRate: 0.002,
      };

      const result = calculatePenalty(input);
      
      // 1000 * 30 * 0.002 = 60
      expect(result).toBe(60);
    });

    it('should return 0 for no days overdue', () => {
      const input: PenaltyInput = {
        amount: 1000,
        daysOverdue: 0,
        dailyRate: 0.002,
      };

      const result = calculatePenalty(input);
      
      expect(result).toBe(0);
    });

    it('should return 0 for negative days overdue', () => {
      const input: PenaltyInput = {
        amount: 1000,
        daysOverdue: -5,
        dailyRate: 0.002,
      };

      const result = calculatePenalty(input);
      
      expect(result).toBe(0);
    });

    it('should calculate penalty with grace period', () => {
      const input: PenaltyInput = {
        amount: 1000,
        daysOverdue: 45,
        dailyRate: 0.002,
        gracePeriodDays: 30,
      };

      const result = calculatePenalty(input);
      
      // (45 - 30) * 1000 * 0.002 = 30
      expect(result).toBe(30);
    });
  });

  describe('calculateMonthlyCharges', () => {
    it('should calculate total monthly charges', () => {
      const input: MonthlyChargeInput = {
        maintenance: 500,
        utilities: 200,
        repairs: 150,
        managementFee: 100,
        reserves: 50,
      };

      const result = calculateMonthlyCharges(input);
      
      expect(result.total).toBe(1000);
      expect(result.maintenance).toBe(500);
      expect(result.utilities).toBe(200);
      expect(result.repairs).toBe(150);
      expect(result.managementFee).toBe(100);
      expect(result.reserves).toBe(50);
    });

    it('should handle zero values', () => {
      const input: MonthlyChargeInput = {
        maintenance: 0,
        utilities: 0,
        repairs: 0,
        managementFee: 0,
        reserves: 0,
      };

      const result = calculateMonthlyCharges(input);
      
      expect(result.total).toBe(0);
    });
  });
});

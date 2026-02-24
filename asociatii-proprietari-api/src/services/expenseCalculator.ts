import {
  Apartment,
  ExpenseLineItem,
  ApartmentCharge,
  MonthlyExpenseList,
  Association,
  ExpenseAllocationType,
  ChargeStatus
} from '../database/models';
import { Op } from 'sequelize';

/**
 * Calculate apartment charges for a published expense list
 * This implements the Romanian expense allocation methods:
 * - Per Individual Share (Cota-parte indiviza)
 * - Per Number of Persons (Pe numar de persoane)
 * - Per Beneficiary / Per Apartment (Pe beneficiari)
 * - Per Metered Consumption (Pe consumatori tehnici)
 */
export async function calculateApartmentCharges(
  expenseListId: string,
  associationId: string
): Promise<void> {
  // Get the expense list
  const expenseList = await MonthlyExpenseList.findByPk(expenseListId);
  if (!expenseList) {
    throw new Error('Expense list not found');
  }

  // Get all expense items for this list
  const expenseItems = await ExpenseLineItem.findAll({
    where: { expenseListId },
  });

  // Get all active apartments in the association
  const apartments = await Apartment.findAll({
    where: { associationId, isActive: true },
  });

  // Calculate totals for allocation
  const totalSharePercentage = apartments.reduce(
    (sum, apt) => sum + Number(apt.sharePercentage),
    0
  );

  const totalPersons = apartments.reduce(
    (sum, apt) => sum + apt.numberOfOccupants,
    0
  );

  // Group expense items by allocation type
  const shareBasedItems = expenseItems.filter(
    item => item.allocationType === ExpenseAllocationType.SHARE_PERCENTAGE
  );
  const personBasedItems = expenseItems.filter(
    item => item.allocationType === ExpenseAllocationType.NUMBER_OF_PERSONS
  );
  const apartmentBasedItems = expenseItems.filter(
    item => item.allocationType === ExpenseAllocationType.PER_APARTMENT
  );
  const meteredItems = expenseItems.filter(
    item => item.allocationType === ExpenseAllocationType.METERED_CONSUMPTION
  );

  // Calculate total amounts for each allocation type
  const totalShareAmount = shareBasedItems.reduce(
    (sum, item) => sum + Number(item.totalAmount),
    0
  );
  const totalPersonAmount = personBasedItems.reduce(
    (sum, item) => sum + Number(item.totalAmount),
    0
  );
  const totalApartmentAmount = apartmentBasedItems.reduce(
    (sum, item) => sum + Number(item.totalAmount),
    0
  );

  // Delete existing charges for this expense list
  await ApartmentCharge.destroy({
    where: { expenseListId },
  });

  // Calculate charges for each apartment
  for (const apartment of apartments) {
    if (!apartment.ownerId) {
      continue; // Skip apartments without owners
    }

    // Calculate share-based amount
    const sharePercentage = Number(apartment.sharePercentage);
    const shareAmount = totalShareAmount > 0 && totalSharePercentage > 0
      ? (sharePercentage / totalSharePercentage) * totalShareAmount
      : 0;

    // Calculate person-based amount
    const personsAmount = totalPersons > 0
      ? (apartment.numberOfOccupants / totalPersons) * totalPersonAmount
      : 0;

    // Calculate per-apartment amount
    const perApartmentAmount = apartmentBasedItems.length > 0
      ? totalApartmentAmount / apartments.length
      : 0;

    // Calculate metered consumption amount
    let consumptionAmount = 0;
    for (const meterItem of meteredItems) {
      if (meterItem.meterId === apartment.waterMeterId) {
        // This is for water - calculate based on consumption
        const consumption = meterItem.consumption 
          ? Number(meterItem.consumption) 
          : 0;
        consumptionAmount += consumption * (Number(meterItem.unitPrice) || 0);
      }
    }

    // Calculate total amount
    const totalAmount = shareAmount + personsAmount + perApartmentAmount + consumptionAmount;

    // Create the charge
    await ApartmentCharge.create({
      expenseListId,
      apartmentId: apartment.id,
      ownerId: apartment.ownerId,
      tenantId: apartment.tenantId,
      sharePercentage,
      shareAmount,
      numberOfPersons: apartment.numberOfOccupants,
      personsAmount,
      perApartmentAmount,
      consumptionAmount,
      totalAmount,
      paidAmount: 0,
      remainingAmount: totalAmount,
      status: ChargeStatus.PENDING,
      dueDate: expenseList.dueDate,
      paymentDeadline: expenseList.paymentDeadline,
      penaltyAmount: 0,
    });
  }
}

/**
 * Calculate penalty for overdue payments
 * Romanian law allows penalties for late payments
 */
export async function calculatePenalty(
  chargeId: string,
  penaltyRate: number,
  gracePeriodDays: number
): Promise<number> {
  const charge = await ApartmentCharge.findByPk(chargeId);
  if (!charge) {
    throw new Error('Charge not found');
  }

  const dueDate = new Date(charge.dueDate);
  const today = new Date();
  
  // Calculate days overdue after grace period
  const graceEndDate = new Date(dueDate);
  graceEndDate.setDate(graceEndDate.getDate() + gracePeriodDays);

  if (today <= graceEndDate) {
    return 0; // Within grace period
  }

  const daysOverdue = Math.floor(
    (today.getTime() - graceEndDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  const outstandingAmount = Number(charge.totalAmount) - Number(charge.paidAmount);
  const penalty = outstandingAmount * penaltyRate * daysOverdue;

  return Math.round(penalty * 100) / 100;
}

/**
 * Update penalty for all overdue charges in an expense list
 */
export async function updateOverduePenalties(
  expenseListId: string,
  penaltyRate: number,
  gracePeriodDays: number
): Promise<void> {
  const charges = await ApartmentCharge.findAll({
    where: { expenseListId },
  });

  for (const charge of charges) {
    const isOverdue = new Date() > new Date(charge.paymentDeadline);
    
    if (isOverdue && charge.status !== ChargeStatus.PAID) {
      const penalty = await calculatePenalty(
        charge.id,
        penaltyRate,
        gracePeriodDays
      );

      if (penalty !== Number(charge.penaltyAmount)) {
        await charge.update({
          penaltyAmount: penalty,
          penaltyCalculatedAt: new Date(),
          status: ChargeStatus.OVERDUE,
        });
      }
    }
  }
}

export default {
  calculateApartmentCharges,
  calculatePenalty,
  updateOverduePenalties,
};

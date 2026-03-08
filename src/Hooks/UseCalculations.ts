import { useMemo } from 'react';
import { CalculationService } from '../Services/CalculationService';
import type { ICreditCard } from '../Interfaces/ICreditCard';
import type { IPurchase } from '../Interfaces/IPurchase';

export function UseCalculations(
  cards: ICreditCard[],
  purchases: IPurchase[],
  referenceDate: Date = new Date()
) {
  return useMemo(
    () => CalculationService.getAggregates(cards, purchases, referenceDate),
    [cards, purchases, referenceDate]
  );
}

export function UseCardCalculations(
  card: ICreditCard | null,
  purchases: IPurchase[],
  referenceDate: Date = new Date()
) {
  return useMemo(() => {
    if (!card) {
      return {
        outstanding: 0,
        monthlyDue: 0,
        availableCredit: 0,
      };
    }
    return {
      outstanding: CalculationService.getOutstandingBalance(
        purchases,
        card.id
      ),
      monthlyDue: CalculationService.getMonthlyDue(
        purchases,
        card.id,
        referenceDate
      ),
      availableCredit: CalculationService.getAvailableCredit(
        card.credit_limit,
        purchases,
        card.id
      ),
    };
  }, [card, purchases, referenceDate]);
}

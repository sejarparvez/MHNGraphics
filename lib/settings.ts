import Prisma from '@/lib/prisma';

export const SETTING_KEYS = {
  BKASH_ADMISSION_FEE_ENABLED: 'bkashAdmissionFeeEnabled',
  ADMISSION_FEE_AMOUNT: 'admissionFeeAmount',
} as const;

export interface AdmissionFeeSettings {
  bkashFeeEnabled: boolean;
  amount: number;
}

export const DEFAULT_ADMISSION_FEE_SETTINGS: AdmissionFeeSettings = {
  bkashFeeEnabled: true,
  amount: 100,
};

/**
 * Reads the requested keys from the generic Setting collection.
 * Missing keys are simply absent from the returned map so callers can apply defaults.
 */
export async function getSettings(
  keys: readonly string[],
): Promise<Map<string, string>> {
  const rows = await Prisma.setting.findMany({
    where: { key: { in: [...keys] } },
    select: { key: true, value: true },
  });

  return new Map(rows.map((row) => [row.key, row.value]));
}

export async function upsertSetting(key: string, value: string) {
  return Prisma.setting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

export async function getAdmissionFeeSettings(): Promise<AdmissionFeeSettings> {
  const settings = await getSettings(Object.values(SETTING_KEYS));

  const enabledValue = settings.get(SETTING_KEYS.BKASH_ADMISSION_FEE_ENABLED);
  const amountValue = settings.get(SETTING_KEYS.ADMISSION_FEE_AMOUNT);

  const parsedAmount =
    amountValue !== undefined ? Number.parseInt(amountValue, 10) : NaN;

  return {
    bkashFeeEnabled:
      enabledValue === undefined
        ? DEFAULT_ADMISSION_FEE_SETTINGS.bkashFeeEnabled
        : enabledValue.trim().toLowerCase() === 'true',
    amount:
      Number.isInteger(parsedAmount) && parsedAmount >= 0
        ? parsedAmount
        : DEFAULT_ADMISSION_FEE_SETTINGS.amount,
  };
}

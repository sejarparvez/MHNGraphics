import { type NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { validateCsrf } from '@/lib/csrf';
import {
  getAdmissionFeeSettings,
  SETTING_KEYS,
  upsertSetting,
} from '@/lib/settings';

const MAX_FEE_AMOUNT = 100000;

export async function GET() {
  try {
    const settings = await getAdmissionFeeSettings();
    return NextResponse.json(settings);
  } catch {
    return NextResponse.json(
      { message: 'Failed to load admission fee settings' },
      { status: 500 },
    );
  }
}

export async function PATCH(req: NextRequest) {
  const authError = await requireAuth(req, ['ADMIN']);
  if (authError) return authError;

  const csrfError = validateCsrf(req);
  if (csrfError) return csrfError;

  try {
    const body = await req.json();
    const { bkashFeeEnabled, amount } = body ?? {};

    if (typeof bkashFeeEnabled !== 'boolean') {
      return NextResponse.json(
        { message: 'bkashFeeEnabled must be a boolean' },
        { status: 400 },
      );
    }

    if (
      typeof amount !== 'number' ||
      !Number.isInteger(amount) ||
      amount < 0 ||
      amount > MAX_FEE_AMOUNT
    ) {
      return NextResponse.json(
        {
          message: `amount must be an integer between 0 and ${MAX_FEE_AMOUNT}`,
        },
        { status: 400 },
      );
    }

    await Promise.all([
      upsertSetting(
        SETTING_KEYS.BKASH_ADMISSION_FEE_ENABLED,
        String(bkashFeeEnabled),
      ),
      upsertSetting(SETTING_KEYS.ADMISSION_FEE_AMOUNT, String(amount)),
    ]);

    return NextResponse.json({ bkashFeeEnabled, amount });
  } catch {
    return NextResponse.json(
      { message: 'Failed to update admission fee settings' },
      { status: 500 },
    );
  }
}

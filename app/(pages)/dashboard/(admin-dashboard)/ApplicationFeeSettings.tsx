'use client';

import { InfoIcon, WalletIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  useFetchApplicationFee,
  useUpdateApplicationFee,
} from '@/services/admin';

const MAX_FEE_AMOUNT = 100000;

/**
 * ApplicationFeeSettings Component
 *
 * Allows admins to enable/disable the bKash admission fee and set its amount (BDT).
 * Changes are saved together via a single request.
 */
export default function ApplicationFeeSettings() {
  const { data, isLoading, isError } = useFetchApplicationFee();
  const { updateApplicationFee, isUpdating } = useUpdateApplicationFee();

  const [enabled, setEnabled] = useState(true);
  const [amount, setAmount] = useState('100');

  useEffect(() => {
    if (data) {
      setEnabled(data.bkashFeeEnabled);
      setAmount(String(data.amount));
    }
  }, [data]);

  const parsedAmount = Number.parseInt(amount, 10);
  const isAmountValid =
    /^\d+$/.test(amount.trim()) &&
    Number.isInteger(parsedAmount) &&
    parsedAmount >= 0 &&
    parsedAmount <= MAX_FEE_AMOUNT;

  const hasChanges =
    data !== undefined &&
    (enabled !== data.bkashFeeEnabled || parsedAmount !== data.amount);

  if (isLoading) {
    return (
      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <Skeleton className='h-5 w-40' />
          <Skeleton className='h-9 w-9 rounded-full' />
        </CardHeader>
        <CardContent className='mt-4 space-y-3'>
          <Skeleton className='h-6 w-44' />
          <Skeleton className='h-9 w-full' />
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className='border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-900/20'>
        <CardContent className='p-6'>
          <p className='text-red-500 text-sm dark:text-red-400'>
            Failed to load admission fee settings.
          </p>
        </CardContent>
      </Card>
    );
  }

  const handleSave = async () => {
    if (!isAmountValid || !hasChanges) return;

    await updateApplicationFee({
      bkashFeeEnabled: enabled,
      amount: parsedAmount,
    });
  };

  return (
    <Card className='h-full'>
      <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
        <div className='flex items-center gap-2'>
          <CardTitle className='text-sm font-medium'>
            bKash Admission Fee
          </CardTitle>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <InfoIcon className='h-4 w-4 cursor-help text-muted-foreground' />
              </TooltipTrigger>
              <TooltipContent>
                <p className='w-50 text-xs'>
                  Toggle the bKash admission fee on or off and set the amount
                  students pay when applying.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <div className='rounded-full bg-primary/10 p-2 text-primary'>
          <WalletIcon className='h-5 w-5' />
        </div>
      </CardHeader>
      <CardContent className='space-y-3 pt-6'>
        <div className='flex items-center space-x-2'>
          <Switch
            id='bkash-fee'
            checked={enabled}
            onCheckedChange={setEnabled}
            disabled={isUpdating}
          />
          <Label htmlFor='bkash-fee' className='font-medium'>
            bKash Fee {enabled ? 'On' : 'Off'}
          </Label>
        </div>
        <div className='space-y-1.5'>
          <Label htmlFor='admission-fee-amount'>Admission Fee (৳)</Label>
          <Input
            id='admission-fee-amount'
            type='number'
            min={0}
            max={MAX_FEE_AMOUNT}
            step={1}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={!enabled || isUpdating}
            placeholder='100'
          />
        </div>
        <p className='text-xs text-muted-foreground'>
          {enabled
            ? `Students will pay ৳${isAmountValid ? parsedAmount : (data?.amount ?? 100)} via bKash.`
            : 'Students can submit applications without paying an admission fee.'}
        </p>
        <Button
          type='button'
          size='sm'
          className='w-full'
          onClick={handleSave}
          disabled={!hasChanges || !isAmountValid || isUpdating}
        >
          {isUpdating ? 'Saving...' : 'Save Fee Settings'}
        </Button>
      </CardContent>
    </Card>
  );
}

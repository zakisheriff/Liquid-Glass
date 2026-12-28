'use client';

import { useEffect, useState } from 'react';

/** Today, filled in once the page has loaded. The pages are built ahead of time,
 *  so a date read while rendering would be the build day's, not the visitor's,
 *  and React would throw the whole page away over the difference. */
export function useToday() {
  const [date, setDate] = useState(() => new Date(2027, 0, 15));
  useEffect(() => setDate(new Date()), []);
  return [date, setDate] as const;
}

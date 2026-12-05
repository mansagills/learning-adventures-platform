import { getSummary } from '@/lib/arcade/service';
import { failed, json } from '../http';

export const dynamic = 'force-dynamic';

/** Every board's top 3, this week and all time, for the Arcade page. */
export async function GET() {
  try {
    return json(await getSummary());
  } catch (err) {
    return failed(err);
  }
}

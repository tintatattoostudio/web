import { cronSecret } from './config';
import { secretsMatch } from './state';

/** True when the request carries `Authorization: Bearer <CRON_SECRET>`. */
export function isAuthorizedOperator(request: Request): boolean {
  const secret = cronSecret();
  const header = request.headers.get('authorization') ?? '';
  if (!secret || !header.startsWith('Bearer ')) return false;
  return secretsMatch(header.slice('Bearer '.length), secret);
}

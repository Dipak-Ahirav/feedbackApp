import { asyncHandler } from '../utils/asyncHandler';
import { sendData } from '../utils/response';

export const getHealth = asyncHandler(async (_req, res) => {
  sendData(res, { status: 'ok', time: new Date().toISOString() });
});
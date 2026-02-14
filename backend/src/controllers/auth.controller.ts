import { asyncHandler } from '../utils/asyncHandler';
import { registerValidator, loginValidator } from '../validators/auth.validators';
import { createUser, authenticateUser, getUserById, toSafeUser } from '../services/auth.service';
import { sendData } from '../utils/response';

export const register = asyncHandler(async (req, res) => {
  const data = registerValidator(req.body);
  const user = await createUser(data);
  const token = authenticateUser.issueToken({ userId: user.id, role: user.role });

  sendData(res, { token, user: toSafeUser(user) }, 201);
});

export const login = asyncHandler(async (req, res) => {
  const data = loginValidator(req.body);
  const { user, token } = await authenticateUser.login(data.email, data.password);

  sendData(res, { token, user: toSafeUser(user) });
});

export const me = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ data: null, error: { message: 'Unauthorized' } });
    return;
  }

  const user = await getUserById(userId);
  sendData(res, { user: toSafeUser(user) });
});
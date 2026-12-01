import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { HttpError } from './errorHandler.ts';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error('JWT_SECRET no definido');

export interface UsuarioToken { id: number; role: 'professional' }

declare global {
  namespace Express {
    interface Request { user?: UsuarioToken }
  }
}

export const signToken = (user: { id: number }) => jwt.sign({ id: user.id, role: 'professional' }, JWT_SECRET, { expiresIn: '8h' });

/** Bearer JWT → req.user = { id, role }. */
export const authenticate: RequestHandler = (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return next(new HttpError(401, 'Token requerido'));
  try {
    req.user = jwt.verify(token, JWT_SECRET) as UsuarioToken;
    next();
  } catch {
    next(new HttpError(401, 'Token inválido o expirado'));
  }
};

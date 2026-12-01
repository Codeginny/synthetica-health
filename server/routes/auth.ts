import { Router } from 'express';
import bcrypt from 'bcrypt';
import { query } from '../config/db.ts';
import { loginSchema } from '../validators/schemas.ts';
import { asyncHandler, HttpError } from '../middleware/errorHandler.ts';
import { signToken } from '../middleware/auth.ts';

interface FilaProfesional { id: number; nombre: string; email: string; especialidad: string | null; password: string }

const router = Router();

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    const { rows } = await query<FilaProfesional>('SELECT id, nombre, email, especialidad, password FROM profesionales WHERE email = $1', [email]);
    const user = rows[0];
    // Mismo mensaje en ambos casos: no revela si el email existe.
    if (!user || !(await bcrypt.compare(password, user.password))) throw new HttpError(401, 'Credenciales inválidas');
    const { password: _, ...profesional } = user;
    res.json({ token: signToken(profesional), profesional });
  }),
);

export default router;

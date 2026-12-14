import { NextResponse } from 'next/server';
import {
  ADMIN_SESSION_COOKIE,
  createSessionToken,
  isAdminRequestAuthenticated,
  verifyAdminPassword,
} from '@/utils/adminAuth';

export async function GET(request) {
  return NextResponse.json({ authenticated: isAdminRequestAuthenticated(request) });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!verifyAdminPassword(password)) {
      return NextResponse.json({ authenticated: false, error: 'Contraseña incorrecta' }, { status: 401 });
    }

    const response = NextResponse.json({ authenticated: true });
    response.cookies.set(ADMIN_SESSION_COOKIE, createSessionToken(), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });
    return response;
  } catch {
    return NextResponse.json({ authenticated: false, error: 'Solicitud inválida' }, { status: 400 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(ADMIN_SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}

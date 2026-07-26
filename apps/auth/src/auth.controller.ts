import { Controller } from '@nestjs/common';
import { MessagePattern, Payload, RpcException } from '@nestjs/microservices';
import { AuthService } from './auth.service';
const run = async (operation: () => Promise<unknown>) => { try { return await operation(); } catch (error: any) { const code = error?.message || 'AUTH_INTERNAL_ERROR'; const status = code === 'AUTH_CONFLICT' ? 409 : code.includes('VALIDATION') ? 400 : code.includes('UNAUTHORIZED') || code.includes('CREDENTIALS') || code.includes('TOKEN') ? 401 : 500; throw new RpcException({ statusCode: status, code, message: code === 'AUTH_INVALID_CREDENTIALS' ? 'Credenciales incorrectas' : 'No fue posible completar la operación' }); } };
@Controller() export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @MessagePattern({ cmd: 'auth.register' }) register(@Payload() p: any) { return run(() => this.auth.register(p.input, p.context)); }
  @MessagePattern({ cmd: 'auth.verify-email' }) verify(@Payload() p: any) { return run(() => this.auth.verifyEmail(p.token, p.context)); }
  @MessagePattern({ cmd: 'auth.resend-verification' }) resend(@Payload() p: any) { return run(() => this.auth.resendVerification(p.email, p.context)); }
  @MessagePattern({ cmd: 'auth.login' }) login(@Payload() p: any) { return run(() => this.auth.login(p.input, p.context)); }
  @MessagePattern({ cmd: 'auth.refresh' }) refresh(@Payload() p: any) { return run(() => this.auth.refresh(p.refreshToken, p.context)); }
  @MessagePattern({ cmd: 'auth.logout' }) logout(@Payload() p: any) { return run(() => this.auth.logout(p.userId, p.sessionId, p.context)); }
  @MessagePattern({ cmd: 'auth.logout-all' }) logoutAll(@Payload() p: any) { return run(() => this.auth.logoutAll(p.userId, p.context)); }
  @MessagePattern({ cmd: 'auth.me' }) me(@Payload() p: any) { return run(() => this.auth.me(p.userId, p.organizationId)); }
  @MessagePattern({ cmd: 'auth.sessions' }) sessions(@Payload() p: any) { return run(() => this.auth.sessionsFor(p.userId)); }
  @MessagePattern({ cmd: 'auth.revoke-session' }) revokeSession(@Payload() p: any) { return run(() => this.auth.revokeSession(p.userId, p.sessionId, p.context)); }
  @MessagePattern({ cmd: 'auth.forgot-password' }) forgot(@Payload() p: any) { return run(() => this.auth.forgotPassword(p.email, p.context)); }
  @MessagePattern({ cmd: 'auth.reset-password' }) reset(@Payload() p: any) { return run(() => this.auth.resetPassword(p.token, p.password, p.context)); }
}

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export const UserStatuses = ['PENDING_VERIFICATION', 'ACTIVE', 'BLOCKED', 'DISABLED'] as const;
export type UserStatus = (typeof UserStatuses)[number];
@Schema({ collection: 'users', timestamps: true }) export class User {
  @Prop({ required: true }) email!: string;
  @Prop({ required: true, unique: true, index: true }) normalizedEmail!: string;
  @Prop({ required: true, select: false }) passwordHash!: string;
  @Prop({ required: true }) firstName!: string; @Prop({ required: true }) lastName!: string;
  @Prop({ required: true, enum: UserStatuses, default: 'PENDING_VERIFICATION' }) status!: UserStatus;
  @Prop() emailVerifiedAt?: Date; @Prop() passwordChangedAt?: Date;
  @Prop({ default: 0 }) failedLoginAttempts!: number; @Prop() temporaryLockUntil?: Date;
}
export type UserDocument = HydratedDocument<User>; export const UserSchema = SchemaFactory.createForClass(User);
UserSchema.index({ normalizedEmail: 1 }, { unique: true, name: 'uq_users_normalized_email' });

@Schema({ collection: 'organizations', timestamps: true }) export class Organization {
  @Prop({ required: true }) name!: string; @Prop({ required: true }) normalizedName!: string;
  @Prop({ required: true, unique: true }) slug!: string; @Prop() taxIdentifier?: string;
  @Prop({ required: true, enum: ['ACTIVE', 'SUSPENDED', 'DISABLED'], default: 'ACTIVE' }) status!: string;
  @Prop({ type: Types.ObjectId, required: true }) createdBy!: Types.ObjectId;
}
export type OrganizationDocument = HydratedDocument<Organization>; export const OrganizationSchema = SchemaFactory.createForClass(Organization);
OrganizationSchema.index({ slug: 1 }, { unique: true, name: 'uq_organizations_slug' });
OrganizationSchema.index({ taxIdentifier: 1 }, { unique: true, partialFilterExpression: { taxIdentifier: { $type: 'string' } }, name: 'uq_organizations_tax_identifier' });

@Schema({ collection: 'memberships', timestamps: true }) export class Membership {
  @Prop({ type: Types.ObjectId, required: true }) userId!: Types.ObjectId; @Prop({ type: Types.ObjectId, required: true }) organizationId!: Types.ObjectId;
  @Prop({ type: [String], required: true }) roles!: string[]; @Prop({ type: [String] }) permissions?: string[];
  @Prop({ required: true, enum: ['ACTIVE', 'INVITED', 'SUSPENDED', 'REMOVED'], default: 'ACTIVE' }) status!: string;
  @Prop() joinedAt?: Date;
}
export type MembershipDocument = HydratedDocument<Membership>; export const MembershipSchema = SchemaFactory.createForClass(Membership);
MembershipSchema.index({ userId: 1, organizationId: 1 }, { unique: true, name: 'uq_membership_user_organization' }); MembershipSchema.index({ organizationId: 1, status: 1 }); MembershipSchema.index({ userId: 1, status: 1 });

@Schema({ collection: 'auth_sessions', timestamps: true }) export class AuthSession {
  @Prop({ type: Types.ObjectId, required: true }) userId!: Types.ObjectId; @Prop({ type: Types.ObjectId, required: true }) organizationId!: Types.ObjectId;
  @Prop({ required: true, unique: true }) refreshTokenHash!: string; @Prop({ required: true, index: true }) tokenFamilyId!: string;
  @Prop({ required: true, enum: ['ACTIVE', 'REVOKED', 'EXPIRED'], default: 'ACTIVE' }) status!: string; @Prop({ required: true }) expiresAt!: Date;
  @Prop() lastUsedAt?: Date; @Prop() rotatedAt?: Date; @Prop() revokedAt?: Date; @Prop() revokeReason?: string; @Prop({ type: Types.ObjectId }) replacedBySessionId?: Types.ObjectId;
  @Prop({ maxlength: 512 }) userAgent?: string; @Prop() ipAddressHash?: string;
}
export type AuthSessionDocument = HydratedDocument<AuthSession>; export const AuthSessionSchema = SchemaFactory.createForClass(AuthSession);
AuthSessionSchema.index({ userId: 1, status: 1 }); AuthSessionSchema.index({ tokenFamilyId: 1 }); AuthSessionSchema.index({ refreshTokenHash: 1 }, { unique: true }); AuthSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, name: 'ttl_auth_sessions' });

class OneTimeToken { @Prop({ type: Types.ObjectId, required: true }) userId!: Types.ObjectId; @Prop({ required: true, unique: true }) tokenHash!: string; @Prop({ required: true }) expiresAt!: Date; @Prop() usedAt?: Date; }
@Schema({ collection: 'email_verification_tokens', timestamps: true }) export class EmailVerificationToken extends OneTimeToken {}
export type EmailVerificationTokenDocument = HydratedDocument<EmailVerificationToken>; export const EmailVerificationTokenSchema = SchemaFactory.createForClass(EmailVerificationToken); EmailVerificationTokenSchema.index({ tokenHash: 1 }, { unique: true }); EmailVerificationTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
@Schema({ collection: 'password_reset_tokens', timestamps: true }) export class PasswordResetToken extends OneTimeToken {}
export type PasswordResetTokenDocument = HydratedDocument<PasswordResetToken>; export const PasswordResetTokenSchema = SchemaFactory.createForClass(PasswordResetToken); PasswordResetTokenSchema.index({ tokenHash: 1 }, { unique: true }); PasswordResetTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

@Schema({ collection: 'auth_audit_logs', timestamps: { createdAt: true, updatedAt: false } }) export class AuthAuditLog {
  @Prop({ required: true }) eventType!: string; @Prop({ type: Types.ObjectId }) userId?: Types.ObjectId; @Prop({ type: Types.ObjectId }) organizationId?: Types.ObjectId; @Prop({ type: Types.ObjectId }) sessionId?: Types.ObjectId;
  @Prop({ required: true }) success!: boolean; @Prop() reasonCode?: string; @Prop({ required: true }) requestId!: string; @Prop() ipAddressHash?: string; @Prop({ maxlength: 512 }) userAgent?: string; @Prop({ type: Object }) metadata?: Record<string, unknown>;
}
export type AuthAuditLogDocument = HydratedDocument<AuthAuditLog>; export const AuthAuditLogSchema = SchemaFactory.createForClass(AuthAuditLog); AuthAuditLogSchema.index({ userId: 1, createdAt: -1 }); AuthAuditLogSchema.index({ organizationId: 1, createdAt: -1 }); AuthAuditLogSchema.index({ eventType: 1, createdAt: -1 }); AuthAuditLogSchema.index({ requestId: 1 });

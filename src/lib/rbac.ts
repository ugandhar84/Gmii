import { UserRole } from '../types/family';

export interface RolePermissions {
  canApproveQuests: boolean;
  canVerifyProofs: boolean;
  canManageBudget: boolean;
  canApproveHelpRequests: boolean;
  canSubmitHelpRequests: boolean;
  canSelfAssignHelpRequests: boolean;
  canApproveSchedules: boolean;
  canManageMeds: boolean;
  canSendGrandparentBonus: boolean;
  canTriggerEmergencySos: boolean;
}

export const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  parent: {
    canApproveQuests: true,
    canVerifyProofs: true,
    canManageBudget: true,
    canApproveHelpRequests: true,
    canSubmitHelpRequests: true,
    canSelfAssignHelpRequests: true,
    canApproveSchedules: true,
    canManageMeds: true,
    canSendGrandparentBonus: false,
    canTriggerEmergencySos: true,
  },
  kid: {
    canApproveQuests: false,
    canVerifyProofs: false,
    canManageBudget: false,
    canApproveHelpRequests: false,
    canSubmitHelpRequests: true,
    canSelfAssignHelpRequests: false,
    canApproveSchedules: false,
    canManageMeds: false,
    canSendGrandparentBonus: false,
    canTriggerEmergencySos: true,
  },
  senior: {
    canApproveQuests: false,
    canVerifyProofs: false,
    canManageBudget: false,
    canApproveHelpRequests: true,
    canSubmitHelpRequests: true,
    canSelfAssignHelpRequests: true,
    canApproveSchedules: false,
    canManageMeds: true,
    canSendGrandparentBonus: true,
    canTriggerEmergencySos: true,
  },
};

export function checkPermission(role: UserRole, permission: keyof RolePermissions): boolean {
  return ROLE_PERMISSIONS[role]?.[permission] ?? false;
}

export function getRoleBadgeColor(role: UserRole): string {
  switch (role) {
    case 'parent':
      return 'bg-purple-600 text-white border-purple-400';
    case 'kid':
      return 'bg-amber-500 text-slate-950 border-amber-300';
    case 'senior':
      return 'bg-emerald-600 text-white border-emerald-400';
    default:
      return 'bg-slate-700 text-white';
  }
}

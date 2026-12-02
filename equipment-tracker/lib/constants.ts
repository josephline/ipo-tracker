export const ROLES = ["ADMIN", "MAINT", "COMMANDER", "USER"] as const;
export type Role = (typeof ROLES)[number];

export const CATEGORIES = ["VEHICLE", "COMM", "CLOTHING", "OTHER"] as const;
export type Category = (typeof CATEGORIES)[number];

export const EQUIPMENT_STATUS = ["NORMAL", "DUE", "BROKEN", "REPAIRING"] as const;
export type EquipmentStatus = (typeof EQUIPMENT_STATUS)[number];

export const FAULT_STATUS = ["RECEIVED", "ASSIGNED", "REPAIRING", "DONE"] as const;
export type FaultStatus = (typeof FAULT_STATUS)[number];

export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: "관리자",
  MAINT: "정비·보급 담당",
  COMMANDER: "지휘관",
  USER: "일반",
};
export const CATEGORY_LABEL: Record<Category, string> = {
  VEHICLE: "차량",
  COMM: "통신",
  CLOTHING: "피복",
  OTHER: "기타",
};
export const STATUS_LABEL: Record<EquipmentStatus, string> = {
  NORMAL: "정상",
  DUE: "점검필요",
  BROKEN: "고장",
  REPAIRING: "정비중",
};
export const FAULT_LABEL: Record<FaultStatus, string> = {
  RECEIVED: "접수",
  ASSIGNED: "배정",
  REPAIRING: "정비중",
  DONE: "완료",
};

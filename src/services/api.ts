/**
 * SkillSwap Frontend API Service Client
 * Handles authenticated communication with the Express backend
 */

import {
  User,
  ContentItem,
  ContentUnlock,
  CreditTransaction,
  Session,
  ClassroomMessage,
  ClassroomFile,
  WhiteboardShape,
  DirectMessage,
  Challenge,
  ChallengeSubmission,
  Review,
  AppNotification,
  AdminAuditLog,
  Report,
  PlatformSettings,
  PlatformAnnouncement,
  ManagedSkill,
  SkillCategory,
  ClassDispute,
} from '../types';

async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<{ success: boolean; data?: T; error?: string; [key: string]: any }> {
  try {
    const res = await fetch(endpoint, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });

    const json = await res.json();
    if (!res.ok) {
      return {
        success: false,
        error: json.error || `HTTP error ${res.status}: ${res.statusText}`,
        ...json,
      };
    }
    return json;
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'Network error connecting to SkillSwap server.',
    };
  }
}

export const api = {
  // Authentication
  auth: {
    me: async () => apiFetch<{ user: User }>('/api/auth/me'),
    login: async (identifierOrEmail: string, password?: string) =>
      apiFetch<{ user: User }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          identifier: identifierOrEmail,
          email: identifierOrEmail,
          username: identifierOrEmail,
          password,
        }),
      }),
    adminLogin: async (email: string, password?: string) =>
      apiFetch<{ user: User }>('/api/auth/admin-login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    register: async (userData: any) =>
      apiFetch<{ user: User }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      }),
    logout: async () =>
      apiFetch('/api/auth/logout', {
        method: 'POST',
      }),
  },

  // Users & Profiles
  users: {
    getAll: async () => apiFetch<{ users: User[] }>('/api/users'),
    getById: async (id: string) => apiFetch<{ user: User }>(`/api/users/${id}`),
    update: async (id: string, data: Partial<User>) =>
      apiFetch<{ user: User }>(`/api/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
  },

  // Peer Requests & Connections
  requests: {
    getAll: async () => apiFetch<{ requests: any[]; connections: any[] }>('/api/requests'),
    send: async (receiverId: string, message?: string, skillTeach?: string[], skillLearn?: string[]) =>
      apiFetch('/api/requests/send', {
        method: 'POST',
        body: JSON.stringify({ receiverId, message, skillTeach, skillLearn }),
      }),
    accept: async (requestId: string) =>
      apiFetch(`/api/requests/${requestId}/accept`, {
        method: 'PATCH',
      }),
    decline: async (requestId: string) =>
      apiFetch(`/api/requests/${requestId}/decline`, {
        method: 'PATCH',
      }),
    cancel: async (requestId: string) =>
      apiFetch(`/api/requests/${requestId}/cancel`, {
        method: 'PATCH',
      }),
  },

  // Direct Messaging
  messages: {
    getAll: async () => apiFetch<{ messages: DirectMessage[] }>('/api/messages'),
    getThread: async (otherUserId: string) => apiFetch<{ messages: DirectMessage[] }>(`/api/messages/${otherUserId}`),
    send: async (receiverId: string, text: string, fileUrl?: string, fileName?: string) =>
      apiFetch<{ message: DirectMessage }>('/api/messages/send', {
        method: 'POST',
        body: JSON.stringify({ receiverId, text, fileUrl, fileName }),
      }),
    markRead: async (otherUserId: string) =>
      apiFetch(`/api/messages/read/${otherUserId}`, {
        method: 'POST',
      }),
  },

  // Notifications
  notifications: {
    getAll: async () => apiFetch<{ notifications: AppNotification[] }>('/api/notifications'),
    markRead: async (id: string) => apiFetch(`/api/notifications/${id}/read`, { method: 'PATCH' }),
    markAllRead: async () => apiFetch('/api/notifications/read-all', { method: 'POST' }),
  },

  // Recorded Courses
  courses: {
    getAll: async () => apiFetch<{ courses: ContentItem[]; unlocks?: ContentUnlock[] }>('/api/courses'),
    getUnlocks: async () => apiFetch<{ unlocks: ContentUnlock[] }>('/api/courses/unlocks'),
    getById: async (id: string) => apiFetch<{ course: ContentItem }>(`/api/courses/${id}`),
    upload: async (courseData: Partial<ContentItem>) =>
      apiFetch<{ course: ContentItem }>('/api/courses/upload', {
        method: 'POST',
        body: JSON.stringify(courseData),
      }),
    unlock: async (courseId: string) =>
      apiFetch<{ userCredits: number; creatorCredits: number; unlock: ContentUnlock }>(`/api/courses/${courseId}/unlock`, {
        method: 'POST',
      }),
    updateProgress: async (courseId: string, percentage: number, completed?: boolean) =>
      apiFetch(`/api/courses/${courseId}/progress`, {
        method: 'POST',
        body: JSON.stringify({ percentage, completed }),
      }),
    review: async (courseId: string, rating: number, comment: string, tags?: string[]) =>
      apiFetch<{ review: Review; courseRating: number; reviewCount: number }>(`/api/courses/${courseId}/review`, {
        method: 'POST',
        body: JSON.stringify({ rating, comment, tags }),
      }),
    delete: async (courseId: string) =>
      apiFetch(`/api/courses/${courseId}`, {
        method: 'DELETE',
      }),
  },

  // Live Classes & Classroom
  classes: {
    getAll: async () => apiFetch<{ sessions: Session[] }>('/api/classes'),
    request: async (data: { teacherId?: string; targetUserId?: string; skill: string; type?: string; date?: string; time?: string; durationMinutes?: number; notes?: string; isMutualExchange?: boolean; title?: string; creditCost?: number; maxParticipants?: number }) =>
      apiFetch<{ session: Session; request?: Session; message?: string }>('/api/classes/request', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    accept: async (sessionId: string) => apiFetch<{ session: Session; request?: Session; message?: string }>(`/api/classes/${sessionId}/accept`, { method: 'PATCH' }),
    decline: async (sessionId: string, reason?: string) => apiFetch<{ session: Session; request?: Session; message?: string }>(`/api/classes/${sessionId}/decline`, { method: 'PATCH', body: JSON.stringify({ reason }) }),
    cancel: async (sessionId: string) => apiFetch<{ session: Session; request?: Session; message?: string }>(`/api/classes/${sessionId}/cancel`, { method: 'PATCH' }),
    complete: async (sessionId: string, rating?: number, reviewComment?: string) => apiFetch<{ session: Session; request?: Session; message?: string }>(`/api/classes/${sessionId}/complete`, { method: 'POST', body: JSON.stringify({ rating, reviewComment }) }),
    getChat: async (roomId: string) => apiFetch<{ messages: ClassroomMessage[] }>(`/api/classes/${roomId}/chat`),
    sendChat: async (roomId: string, text: string, attachments?: any[]) =>
      apiFetch<{ message: ClassroomMessage }>(`/api/classes/${roomId}/chat`, {
        method: 'POST',
        body: JSON.stringify({ text, attachments }),
      }),
    getFiles: async (roomId: string) => apiFetch<{ files: ClassroomFile[] }>(`/api/classes/${roomId}/files`),
    uploadFile: async (roomId: string, file: Partial<ClassroomFile>) =>
      apiFetch<{ file: ClassroomFile }>(`/api/classes/${roomId}/files`, {
        method: 'POST',
        body: JSON.stringify(file),
      }),
    getWhiteboard: async (roomId: string) => apiFetch<{ shapes: WhiteboardShape[] }>(`/api/classes/${roomId}/whiteboard`),
    updateWhiteboard: async (roomId: string, shapes: WhiteboardShape[]) =>
      apiFetch<{ shapes: WhiteboardShape[] }>(`/api/classes/${roomId}/whiteboard`, {
        method: 'POST',
        body: JSON.stringify({ shapes }),
      }),
  },

  // Wallet
  wallet: {
    get: async () => apiFetch<{ balance: number; totalEarned: number; totalSpent: number; transactions: CreditTransaction[] }>('/api/wallet'),
  },

  // Challenges
  challenges: {
    getAll: async () => apiFetch<{ challenges: Challenge[] }>('/api/challenges'),
    submit: async (id: string, code: string, language: string) =>
      apiFetch<{ submission: ChallengeSubmission; reward: number; currentCredits: number }>(`/api/challenges/${id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ code, language }),
      }),
  },

  // Reports
  reports: {
    submit: async (data: Partial<Report> & { evidenceUrl?: string }) =>
      apiFetch<{ report: Report }>('/api/reports/submit', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    getMyReports: async () => apiFetch<{ reports: Report[] }>('/api/reports/my'),
  },

  // Admin Portal
  admin: {
    getStats: async () => apiFetch<{ stats: any }>('/api/admin/stats'),
    getUsers: async () => apiFetch<{ users: User[] }>('/api/admin/users'),
    userAction: async (id: string, action: 'suspend' | 'restore' | 'verify' | 'delete', reason?: string) =>
      apiFetch<{ user: User }>(`/api/admin/users/${id}/${action}`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      }),
    getCourses: async () => apiFetch<{ courses: ContentItem[] }>('/api/admin/courses'),
    courseAction: async (id: string, action: 'approve' | 'reject' | 'remove' | 'delete', reason?: string) =>
      apiFetch<{ course: ContentItem }>(`/api/admin/courses/${id}/${action}`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      }),
    getReports: async () => apiFetch<{ reports: Report[] }>('/api/admin/reports'),
    getReportById: async (id: string) => apiFetch<{ report: Report; context?: any }>(`/api/admin/reports/${id}`),
    reportAction: async (id: string, action: string, data?: { notes?: string; resolution?: string; priority?: string; status?: string; refundAmount?: number; userId?: string }) =>
      apiFetch<{ report: Report; message?: string }>(`/api/admin/reports/${id}/action`, {
        method: 'POST',
        body: JSON.stringify({ action, ...data }),
      }),
    refund: async (data: { userId: string; amount: number; reason: string; reportId?: string; contentTitle?: string; transactionId?: string }) =>
      apiFetch<{ message: string; targetUserCredits: number }>('/api/admin/refund', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    adjustCredits: async (data: { userId: string; amount: number; reason: string }) =>
      apiFetch<{ success: boolean; newBalance: number }>('/api/admin/adjust-credits', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    getAuditLogs: async () => apiFetch<{ logs: AdminAuditLog[] }>('/api/admin/audit-logs'),
    getClasses: async () => apiFetch<{ sessions: Session[]; disputes: ClassDispute[] }>('/api/admin/classes'),
    getTransactions: async () => apiFetch<{ transactions: CreditTransaction[] }>('/api/admin/transactions'),
    getReviews: async () => apiFetch<{ reviews: Review[] }>('/api/admin/reviews'),
    reviewAction: async (id: string, action: 'hide' | 'delete') =>
      apiFetch<{ success: boolean }>(`/api/admin/reviews/${id}/${action}`, {
        method: 'POST',
      }),
    getSettings: async () => apiFetch<{ settings: PlatformSettings }>('/api/admin/settings'),
    updateSettings: async (settings: Partial<PlatformSettings>) =>
      apiFetch<{ settings: PlatformSettings }>('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      }),
    getAnnouncements: async () => apiFetch<{ announcements: PlatformAnnouncement[] }>('/api/admin/announcements'),
    createAnnouncement: async (data: Partial<PlatformAnnouncement>) =>
      apiFetch<{ announcement: PlatformAnnouncement }>('/api/admin/announcements', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    getSkills: async () => apiFetch<{ skills: ManagedSkill[]; categories: SkillCategory[] }>('/api/admin/skills'),
  },
};

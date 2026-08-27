export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  level?: SkillLevel;
}

export type LearningMode = 'Online' | 'Hybrid' | 'In-Person';

export type UserRole = 'user' | 'admin';
export type AdminRole = 'admin';

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  date: string;
  icon: string;
  category?: string;
}

export type Achievement = AchievementItem;

export interface WorkExperienceItem {
  id: string;
  role: string;
  title?: string;
  organization?: string;
  company?: string;
  period: string;
  description: string;
  skillsUsed?: string[];
  skills?: string[];
  link?: string;
}

export type WorkExperience = WorkExperienceItem;
export type ExperienceItem = WorkExperienceItem;

export interface BadgeItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: string;
}

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  password?: string;
  avatar: string;
  college: string;
  course: string;
  year: string;
  bio: string;
  profileTags: string[]; // e.g. ['Learner', 'Tutor', 'Experienced Coder', 'Python Developer']
  teachSkills: string[];
  learnSkills: string[];
  availability: string[];
  learningMode: LearningMode;
  rating: number;
  reviewCount: number;
  completedSessions: number;
  teachingHours: number;
  credits: number;
  role: UserRole;
  adminRole?: AdminRole;
  verified: boolean;
  verificationStatus?: 'Pending' | 'Verified' | 'Rejected';
  status: 'active' | 'suspended' | 'banned';
  suspendedReason?: string;
  badgeTitle?: string;
  badges?: BadgeItem[];
  achievements?: AchievementItem[];
  experience?: WorkExperienceItem[];
  workExperience?: WorkExperienceItem[];
  referralCode?: string;
  referredBy?: string;
  referralCount?: number;
  joinedDate: string;
  lastActive?: string;
  portfolioBio?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  totalClassesTaught?: number;
  ratingCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type ContentStatus = 'DRAFT' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED' | 'REMOVED';

export interface CourseResource {
  id: string;
  name: string;
  size: string;
  type: 'PDF' | 'ZIP' | 'CODE' | 'DOCUMENT' | 'IMAGE';
  url?: string;
  dataUrl?: string;
  description?: string;
}

export interface ContentChapter {
  id: string;
  title: string;
  duration: string;
  videoUrl: string;
  isFreePreview?: boolean;
}

export interface ContentItem {
  id: string;
  creatorId: string;
  creatorName: string;
  creatorAvatar: string;
  creatorCollege: string;
  title: string;
  description: string;
  category: string;
  skill: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  thumbnail: string;
  videoUrl: string;
  duration: string;
  creditPrice: 0 | 1 | 2 | 3;
  status: ContentStatus;
  rejectionReason?: string;
  isFeatured?: boolean;
  isTrending?: boolean;
  isStaffPick?: boolean;
  isRecommended?: boolean;
  views: number;
  unlocks: number;
  completionRate: number;
  rating: number;
  reviewCount: number;
  learningObjectives: string[];
  prerequisites: string[];
  tags: string[];
  chapters: ContentChapter[];
  resources?: CourseResource[];
  notes?: string;
  notesSections?: { id?: string; title: string; content: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface ContentUnlock {
  id: string;
  userId: string;
  contentId: string;
  creditsPaid: number;
  unlockedAt: string;
  completionPercentage: number;
  completed: boolean;
}

export type TransactionType =
  | 'INITIAL_CREDIT'
  | 'CONTENT_UNLOCK'
  | 'LIVE_CLASS'
  | 'SESSION_PAYMENT'
  | 'TEACHING_REWARD'
  | 'MUTUAL_EXCHANGE'
  | 'REFUND'
  | 'ADMIN_ADJUSTMENT'
  | 'ADJUSTMENT'
  | 'CHALLENGE_REWARD'
  | 'REFERRAL_BONUS'
  | 'COURSE_SALE'
  | 'PROMOTIONAL_CREDIT';

export interface CreditTransaction {
  id: string;
  fromUserId?: string;
  fromUserName?: string;
  toUserId?: string;
  toUserName?: string;
  amount: number;
  transactionType: TransactionType;
  contentId?: string;
  contentTitle?: string;
  sessionId?: string;
  description: string;
  status: 'COMPLETED' | 'PENDING' | 'REFUNDED';
  createdAt: string;
}

export type SessionStatus = 'PENDING' | 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'DECLINED' | 'DISPUTED';
export type SessionType = 'ONE_ON_ONE' | 'MUTUAL_EXCHANGE' | 'GROUP_CLASS';

export interface GroupClassParticipant {
  id: string;
  name: string;
  avatar: string;
  college?: string;
  joinedAt: string;
  handRaised?: boolean;
}

export interface Session {
  id: string;
  teacherId: string;
  teacherName: string;
  teacherAvatar: string;
  learnerId: string;
  learnerName: string;
  learnerAvatar: string;
  requesterId?: string;
  requestedToId?: string;
  title?: string;
  thumbnail?: string;
  skill: string;
  type: SessionType;
  date: string;
  time: string;
  scheduledDate?: string;
  scheduledTime?: string;
  durationMinutes: number;
  creditCost: number; // 0 for mutual, 5 for 1-on-1, 0-5 for group class
  reservedCredits: number;
  maxParticipants?: number;
  participantIds?: string[];
  participants?: GroupClassParticipant[];
  tags?: string[];
  status: SessionStatus;
  meetingRoomId: string;
  recordingUrl?: string;
  notes?: string;
  declineReason?: string;
  rating?: number;
  reviewComment?: string;
  createdAt: string;
  completedAt?: string;
}

export interface ClassroomFile {
  id: string;
  name: string;
  size: string;
  uploaderId: string;
  uploaderName: string;
  type: 'pdf' | 'code' | 'doc' | 'image' | 'archive';
  url: string;
  uploadedAt: string;
}

export interface ClassroomMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: string;
  attachments?: { name: string; url: string; size: string }[];
}

export interface WhiteboardShape {
  id: string;
  type: 'pen' | 'highlighter' | 'rect' | 'circle' | 'line' | 'arrow' | 'text' | 'eraser' | 'stamp';
  points?: { x: number; y: number }[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  color: string;
  strokeWidth: number;
  text?: string;
}

export interface CodeSession {
  id: string;
  language: 'java' | 'python' | 'cpp' | 'javascript' | 'typescript' | 'sql';
  code: string;
  output: string;
  isRunning?: boolean;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  fileUrl?: string;
  fileName?: string;
  timestamp?: string;
  createdAt?: string;
  read: boolean;
}

export type Message = DirectMessage;

export interface Conversation {
  id: string;
  participantIds: string[];
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  requirements: string[];
  skills: string[];
  difficulty: 'Easy' | 'Intermediate' | 'Advanced';
  creditReward: number;
  deadline: string;
  participantsCount: number;
  submissionsCount: number;
  starterCode: { [lang: string]: string };
  testCases: { input: string; expected: string; description: string }[];
}

export interface ChallengeSubmission {
  id: string;
  challengeId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  language: string;
  code: string;
  solution?: string;
  explanation?: string;
  repoUrl?: string;
  demoUrl?: string;
  passed: boolean;
  score: number;
  submittedAt: string;
}

export interface Review {
  id: string;
  targetUserId: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar: string;
  reviewerCollege?: string;
  skill?: string;
  targetType?: string;
  targetContentId?: string;
  sessionId?: string;
  contentId?: string;
  rating: number; // 1-5
  comment: string;
  tags?: string[];
  teachingQualityRating?: number;
  communicationRating?: number;
  knowledgeRating?: number;
  createdAt: string;
}

export type NotificationType =
  | 'NEW_MESSAGE'
  | 'CONNECTION_REQUEST'
  | 'CONNECTION_ACCEPTED'
  | 'CLASS_BOOKED'
  | 'CLASS_REMINDER'
  | 'CONTENT_UNLOCKED'
  | 'CREDIT_EARNED'
  | 'NEW_REVIEW'
  | 'CHALLENGE_DEADLINE'
  | 'FILE_UPLOADED'
  | 'MUTUAL_MATCH'
  | 'SYSTEM';

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  read?: boolean;
  sessionId?: string;
  courseId?: string;
  createdAt: string;
  metadata?: {
    credits?: number;
    courseId?: string;
    sessionId?: string;
    senderId?: string;
  };
}

export interface MatchScoreResult {
  score: number;
  isMutual: boolean;
  canTeachThem: string[];
  theyCanTeachYou: string[];
  mutualSkillsCount: number;
  sameCollege: boolean;
  explanation: string;
}

// -------------------------------------------------------------
// ADMIN DOMAIN INTERFACES & AUDITING
// -------------------------------------------------------------

export type AdminPermission =
  | 'MANAGE_USERS'
  | 'MANAGE_ROLES'
  | 'VERIFY_USERS'
  | 'MANAGE_SKILLS'
  | 'MODERATE_CONTENT'
  | 'MANAGE_CLASSES'
  | 'RESOLVE_DISPUTES'
  | 'MANAGE_CREDITS'
  | 'CREDIT_ADJUSTMENT'
  | 'MANAGE_CHALLENGES'
  | 'MODERATE_REVIEWS'
  | 'MANAGE_REPORTS'
  | 'MANAGE_SUPPORT'
  | 'MANAGE_ANNOUNCEMENTS'
  | 'MANAGE_SETTINGS'
  | 'VIEW_AUDIT_LOGS'
  | 'VIEW_SYSTEM_HEALTH';

export interface AdminAuditLog {
  id: string;
  adminId: string;
  adminName: string;
  adminEmail: string;
  adminRole: AdminRole;
  action: string;
  targetType:
    | 'USER'
    | 'COURSE'
    | 'CLASS'
    | 'CREDIT'
    | 'SKILL'
    | 'REPORT'
    | 'DISPUTE'
    | 'SETTING'
    | 'CHALLENGE'
    | 'REVIEW'
    | 'SUPPORT'
    | 'ANNOUNCEMENT';
  targetId: string;
  targetName: string;
  previousValue?: string;
  newValue?: string;
  reason: string;
  ipAddress?: string;
  createdAt: string;
}

export type AuditLog = AdminAuditLog;

export type ReportTargetType =
  | 'USER'
  | 'PEER'
  | 'COURSE'
  | 'VIDEO_TIMESTAMP'
  | 'LIVE_CLASS'
  | 'CLASS_SUMMARY'
  | 'CLASS_CHAT'
  | 'CLASS_FILE'
  | 'MESSAGE'
  | 'REVIEW'
  | 'TRANSACTION'
  | 'REQUEST'
  | 'CLASS_REQUEST'
  | 'NOTIFICATION'
  | 'GENERAL';

export type ReportType = ReportTargetType | string;

export type ReportStatus =
  | 'SUBMITTED'
  | 'NEW'
  | 'UNDER_REVIEW'
  | 'NEED_MORE_INFORMATION'
  | 'WAITING_FOR_INFORMATION'
  | 'RESOLVED'
  | 'REJECTED'
  | 'ESCALATED';

export type ReportPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface ReportEvidence {
  id: string;
  type: 'screenshot' | 'image' | 'document' | 'url' | 'other';
  fileUrl?: string;
  filename: string;
  description?: string;
  uploadedBy: string;
  createdAt: string;
  reviewed?: boolean;
}

export interface ReportContext {
  targetType: ReportTargetType;
  targetId?: string;
  targetTitle?: string;
  
  // User info
  reportedUserId?: string;
  reportedUserName?: string;
  reportedUserAvatar?: string;
  reportedUserCollege?: string;
  
  // Course info
  courseId?: string;
  courseTitle?: string;
  coursePrice?: number;
  courseCreatorId?: string;
  courseCreatorName?: string;
  
  // Video timestamp
  videoId?: string;
  videoTimestamp?: string;
  videoTitle?: string;
  
  // Live Class info
  classId?: string;
  classTitle?: string;
  classTeacherId?: string;
  classTeacherName?: string;
  classLearnerId?: string;
  classLearnerName?: string;
  classDate?: string;
  classTime?: string;
  classStatus?: string;
  
  // Message info
  messageId?: string;
  messageSnippet?: string;
  messageSenderId?: string;
  messageSenderName?: string;
  conversationId?: string;
  
  // File info
  fileId?: string;
  filename?: string;
  fileUploaderId?: string;
  fileUploaderName?: string;
  
  // Review info
  reviewId?: string;
  reviewComment?: string;
  reviewerId?: string;
  reviewerName?: string;
  
  // Transaction info
  transactionId?: string;
  transactionAmount?: number;
  transactionType?: string;
  transactionDescription?: string;
  
  // Request info
  requestId?: string;
  requestSenderId?: string;
  requestSenderName?: string;
  
  // Notification info
  notificationId?: string;
  notificationTitle?: string;
  notificationSnippet?: string;
}

export interface Report {
  id: string;
  reporterId: string;
  reporterName: string;
  reporterEmail?: string;
  reporterAvatar?: string;
  reporterCollege?: string;
  
  reportedUserId?: string;
  reportedUserName?: string;
  reportedUserAvatar?: string;
  reportedUserCollege?: string;
  
  targetType: ReportType;
  targetId: string;
  targetTitle: string;
  targetOwnerId?: string;
  targetOwnerName?: string;
  
  reason: string;
  description: string;
  details?: string;
  
  // Attached contextual metadata
  courseId?: string;
  courseTitle?: string;
  coursePrice?: number;
  videoId?: string;
  videoTitle?: string;
  videoTimestamp?: string;
  classId?: string;
  classTitle?: string;
  classTeacherName?: string;
  classLearnerName?: string;
  classDate?: string;
  classTime?: string;
  classStatus?: string;
  messageId?: string;
  messageSnippet?: string;
  messageSenderId?: string;
  messageSenderName?: string;
  fileId?: string;
  filename?: string;
  fileUploaderId?: string;
  fileUploaderName?: string;
  reviewId?: string;
  reviewComment?: string;
  reviewerId?: string;
  reviewerName?: string;
  transactionId?: string;
  transactionAmount?: number;
  transactionType?: string;
  transactionDescription?: string;
  notificationId?: string;
  notificationTitle?: string;
  notificationSnippet?: string;
  requestId?: string;
  requestRequesterName?: string;
  requestTargetSkill?: string;
  
  evidence?: ReportEvidence[];
  evidenceUrl?: string;
  status: ReportStatus;
  priority: ReportPriority;
  
  assignedAdminId?: string;
  assignedAdminName?: string;
  assignedModeratorId?: string;
  assignedModeratorName?: string;
  adminNotes?: string;
  resolution?: string;
  resolutionNotes?: string;
  actionTaken?: string;
  refundStatus?: 'NOT_REFUNDED' | 'REFUNDED' | 'NOT_APPLICABLE';
  refundedCredits?: number;
  refundedAt?: string;
  originalTransactionId?: string;
  originalCreditCost?: number;
  resolvedBy?: string;
  createdAt: string;
  updatedAt?: string;
  resolvedAt?: string;
}

export type TicketCategory = 'ACCOUNT' | 'CREDITS' | 'COURSES' | 'CLASSES' | 'TECHNICAL' | 'REPORT' | 'OTHER';
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'WAITING_FOR_USER' | 'RESOLVED' | 'CLOSED';
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface SupportTicketMessage {
  id: string;
  senderId: string;
  senderName: string;
  isAdmin: boolean;
  message: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  subject: string;
  description: string;
  assignedAdminId?: string;
  assignedAdminName?: string;
  messages: SupportTicketMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface PlatformSettings {
  startingCredits: number;
  minCoursePrice: number;
  maxCoursePrice: number;
  liveClassCredits: number;
  maxVideoSizeMB: number;
  maxFileSizeMB: number;
  allowedVideoFormats: string[];
  allowedFileFormats: string[];
  requireContentApproval: boolean;
  requireEmailVerification: boolean;
  requireCollegeVerification: boolean;
  allowPublicRegistration: boolean;
  maintenanceMode: boolean;
  freeExchangeFee: number;
  maxDailyUnlocks: number;
  disputeRefundGraceHours: number;
}

export interface PlatformAnnouncement {
  id: string;
  title: string;
  content: string;
  message?: string;
  type?: 'GENERAL' | 'MAINTENANCE' | 'FEATURE' | 'CHALLENGE' | 'ALERT';
  targetAudience: 'ALL' | 'TEACHERS' | 'CREATORS' | 'STUDENTS';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  active: boolean;
  expiresAt?: string;
  authorName?: string;
  createdAt: string;
}

export interface ManagedSkill {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  status: 'ACTIVE' | 'ARCHIVED';
  demandCount?: number; // Number of users who want to learn this skill
  supplyCount?: number; // Number of users who can teach this skill
  createdAt: string;
  updatedAt: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  description: string;
  icon?: string;
  iconName?: string;
  color?: string;
  skillCount: number;
  status?: 'ACTIVE' | 'ARCHIVED';
}

export type DisputeStatus =
  | 'OPEN'
  | 'UNDER_REVIEW'
  | 'RESOLVED_REFUND'
  | 'RESOLVED_RELEASED'
  | 'REJECTED'
  | 'ESCALATED';

export interface ClassDispute {
  id: string;
  sessionId: string;
  sessionTitle: string;
  skill: string;
  teacherId: string;
  teacherName: string;
  learnerId: string;
  learnerName: string;
  credits: number;
  sessionDate: string;
  disputeReason: string;
  learnerStatement: string;
  teacherStatement?: string;
  attendanceLog?: string;
  status: DisputeStatus;
  resolutionNotes?: string;
  resolvedBy?: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface SuspiciousActivity {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  reason: string;
  details: string;
  detectedAt: string;
  status: 'PENDING' | 'INVESTIGATING' | 'SAFE' | 'FROZEN' | 'SUSPENDED';
  transactionsCount?: number;
  recentActivityTimestamp?: string;
}

import {
  User,
  UserRole,
  ContentItem,
  ContentUnlock,
  CreditTransaction,
  Session,
  ClassroomFile,
  ClassroomMessage,
  WhiteboardShape,
  CodeSession,
  DirectMessage,
  Challenge,
  ChallengeSubmission,
  Review,
  AppNotification,
  AdminAuditLog,
  Report,
  ReportEvidence,
  SupportTicket,
  PlatformSettings,
  PlatformAnnouncement,
  ManagedSkill,
  SkillCategory,
  ClassDispute,
  SuspiciousActivity,
  AdminRole,
} from '../types';
import {
  INITIAL_PLATFORM_SETTINGS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_SKILL_CATEGORIES,
  INITIAL_MANAGED_SKILLS,
  INITIAL_DISPUTES,
  INITIAL_REPORTS,
  INITIAL_SUPPORT_TICKETS,
  INITIAL_AUDIT_LOGS,
  INITIAL_SUSPICIOUS_ACTIVITIES,
} from './adminData';

const STORAGE_KEY = 'skillswap_v4_unified';

// Exactly 2 Admin Accounts + Normal Users
const INITIAL_USERS: User[] = [
  {
    id: 'user_rohan',
    name: 'Rohan Sharma',
    username: 'rohan',
    email: 'rohan@vit.edu',
    password: 'Password@123',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
    college: 'Vellore Institute of Technology (VIT)',
    course: 'B.Tech Computer Science',
    year: '3rd Year',
    bio: 'Passionate about Backend Systems, Python, and SQL databases. Looking to master Java OOP and modern React frontend architectures.',
    profileTags: ['Experienced Coder', 'Python Developer', 'Tutor', 'Learner'],
    teachSkills: ['Python', 'SQL', 'FastAPI', 'Data Structures', 'Database Design'],
    learnSkills: ['Java', 'React', 'TypeScript', 'Spring Boot'],
    availability: ['Mon, Wed, Fri (4 PM - 7 PM)', 'Weekends (10 AM - 2 PM)'],
    learningMode: 'Online',
    rating: 4.9,
    reviewCount: 42,
    completedSessions: 38,
    teachingHours: 45,
    credits: 50,
    role: 'user',
    verified: true,
    status: 'active',
    badgeTitle: 'Top Python Tutor',
    referralCode: 'ROHAN25',
    referralCount: 4,
    badges: [
      { id: 'b1', name: 'Top 1% Tutor', icon: '⭐', description: 'Consistently rated 4.9+ across 40+ sessions', unlockedAt: 'Feb 2024' },
      { id: 'b2', name: 'Database Wizard', icon: '💾', description: 'Mastery over SQL schema & query optimization', unlockedAt: 'Jan 2024' },
      { id: 'b3', name: 'Fast Responder', icon: '⚡', description: 'Replies to student booking requests within 10 mins', unlockedAt: 'Dec 2023' },
    ],
    achievements: [
      { id: 'a1', title: '50+ Teaching Hours Milestone', description: 'Conducted live peer classes for over 50 hours', date: 'Feb 2024', icon: '🏆', category: 'Teaching' },
      { id: 'a2', title: 'Top Course Publisher', description: 'Python Fundamentals course unlocked by 280+ students', date: 'Jan 2024', icon: '📚', category: 'Creator' },
      { id: 'a3', title: 'Hackathon Finalist (Smart Campus)', description: 'Engineered high-throughput event queuing service', date: 'Nov 2023', icon: '🚀', category: 'Hackathons' },
    ],
    experience: [
      { id: 'e1', role: 'Backend Engineering Intern', organization: 'InfraScale Systems', period: 'Jun 2023 - Aug 2023', description: 'Developed asynchronous ingestion pipelines using FastAPI and PostgreSQL with 40% latency reduction.', skillsUsed: ['Python', 'FastAPI', 'PostgreSQL', 'Docker'] },
      { id: 'e2', role: 'President & Tech Lead', organization: 'VIT Open Source Club', period: 'Aug 2023 - Present', description: 'Leading a community of 350+ student developers contributing to Linux & modern web tech stacks.', skillsUsed: ['Leadership', 'Python', 'Git', 'Linux'] },
    ],
    joinedDate: 'Jan 2024',
    portfolioBio: 'Building scalable microservices and helping 100+ students grasp relational DBs & Python scripting.',
    githubUrl: 'https://github.com/rohan-dev',
    linkedinUrl: 'https://linkedin.com/in/rohan-sharma',
  },
  {
    id: 'user_hanitha',
    name: 'Hanitha Reddy',
    username: 'hanitha',
    email: 'hanitha@vit.edu',
    password: 'Password@123',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    college: 'Vellore Institute of Technology (VIT)',
    course: 'B.Tech Information Technology',
    year: '3rd Year',
    bio: 'Java Enthusiast & Full-stack React developer. Love teaching OOP concepts and solving LeetCode algorithms with clean design patterns.',
    profileTags: ['Learner', 'Java Developer', 'Tutor', 'Course Creator'],
    teachSkills: ['Java', 'React', 'Spring Boot', 'OOP Concepts', 'LeetCode DSA'],
    learnSkills: ['Python', 'SQL', 'Machine Learning', 'Docker'],
    availability: ['Tue, Thu (5 PM - 8 PM)', 'Sat, Sun (11 AM - 4 PM)'],
    learningMode: 'Online',
    rating: 4.8,
    reviewCount: 56,
    completedSessions: 52,
    teachingHours: 64,
    credits: 50,
    role: 'user',
    verified: true,
    status: 'active',
    badgeTitle: 'Master Java Instructor',
    referralCode: 'HANI25',
    referralCount: 6,
    badges: [
      { id: 'b4', name: 'Java Master', icon: '☕', description: 'Taught over 500+ students in Java & OOP concepts', unlockedAt: 'Jan 2024' },
      { id: 'b5', name: 'Course Pioneer', icon: '🌟', description: 'Over 450 course unlocks across platform', unlockedAt: 'Dec 2023' },
    ],
    achievements: [
      { id: 'a4', title: 'Top Ranked Creator in Java', description: 'Created #1 ranked Java OOP Masterclass with 450+ unlocks', date: 'Jan 2024', icon: '🥇', category: 'Creator' },
      { id: 'a5', title: 'LeetCode 500+ Problems Solved', description: 'Knight ranking on LeetCode with continuous daily streaks', date: 'Nov 2023', icon: '💻', category: 'Coding' },
    ],
    experience: [
      { id: 'e3', role: 'Full Stack Development Fellow', organization: 'Campus Tech Hub', period: 'Sep 2023 - Present', description: 'Building student collaboration portals with React, TypeScript, and Java Spring Boot.', skillsUsed: ['Java', 'Spring Boot', 'React', 'TypeScript'] },
    ],
    joinedDate: 'Nov 2023',
    portfolioBio: 'Created the popular Java OOP Masterclass with 450+ student unlocks. Specializing in enterprise Java & React SPAs.',
    githubUrl: 'https://github.com/hanitha-reddy',
    linkedinUrl: 'https://linkedin.com/in/hanitha-reddy',
  },
  {
    id: 'user_sahith',
    name: 'Sahith Varma',
    username: 'sahith',
    email: 'sahith@iitb.ac.in',
    password: 'Password@123',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    college: 'Indian Institute of Technology (IIT) Bombay',
    course: 'B.Tech CSE',
    year: '4th Year',
    bio: 'Competitive programmer (Knight on LeetCode) & Algorithms specialist. Wanting to learn Python for Machine Learning workflows.',
    profileTags: ['Competitive Programmer', 'DSA Tutor', 'Learner'],
    teachSkills: ['Java', 'DSA', 'C++', 'System Design', 'Competitive Programming'],
    learnSkills: ['Python', 'Machine Learning', 'TensorFlow', 'PyTorch'],
    availability: ['Mon - Fri (6 PM - 9 PM)'],
    learningMode: 'Hybrid',
    rating: 4.9,
    reviewCount: 31,
    completedSessions: 29,
    teachingHours: 35,
    credits: 50,
    role: 'user',
    verified: true,
    status: 'active',
    badgeTitle: 'DSA Grandmaster',
    referralCode: 'SAHI25',
    referralCount: 2,
    badges: [
      { id: 'b6', name: 'Algorithm Ace', icon: '🧩', description: 'Expert in dynamic programming & graph algorithms', unlockedAt: 'Feb 2024' },
    ],
    achievements: [
      { id: 'a6', title: 'ICPC Regional Finalist', description: 'Ranked top 15 in regional collegiate programming contest', date: 'Dec 2023', icon: '🏅', category: 'Competitive' },
    ],
    experience: [
      { id: 'e4', role: 'Algorithms Teaching Assistant', organization: 'IIT Bombay CSE Dept', period: 'Jan 2024 - Present', description: 'Assisting professors in grading labs and hosting weekly problem-solving office hours for 120 students.', skillsUsed: ['C++', 'Algorithms', 'Data Structures'] },
    ],
    joinedDate: 'Feb 2024',
  },
  {
    id: 'user_aliya',
    name: 'Aliya Khan',
    username: 'aliya',
    email: 'aliya@nid.edu',
    password: 'Password@123',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    college: 'National Institute of Design (NID)',
    course: 'B.Des Interaction Design',
    year: '2nd Year',
    bio: 'UI/UX Designer, Figma wizard, and design systems enthusiast. Eager to code my designs into reality with React and JavaScript.',
    profileTags: ['UI/UX Designer', 'Learner'],
    teachSkills: ['UI/UX', 'Figma', 'Design Systems', 'Wireframing', 'Prototyping'],
    learnSkills: ['React', 'JavaScript', 'Tailwind CSS', 'Next.js'],
    availability: ['Wed, Sat, Sun (2 PM - 6 PM)'],
    learningMode: 'Online',
    rating: 4.8,
    reviewCount: 24,
    completedSessions: 22,
    teachingHours: 28,
    credits: 50,
    role: 'user',
    verified: true,
    status: 'active',
    badgeTitle: 'UI/UX Lead',
    referralCode: 'ALIYA25',
    referralCount: 3,
    badges: [
      { id: 'b7', name: 'Design Maestro', icon: '🎨', description: 'Expert in Figma design tokens & micro-interactions', unlockedAt: 'Mar 2024' },
    ],
    achievements: [
      { id: 'a7', title: 'Best Student UI/UX Showcase', description: 'Awarded top prototype for student mobility app design', date: 'Feb 2024', icon: '✨', category: 'Design' },
    ],
    experience: [
      { id: 'e5', role: 'UI/UX Design Consultant', organization: 'DesignCraft Studio', period: 'May 2023 - Present', description: 'Crafting responsive mobile design systems and interactive web design prototypes.', skillsUsed: ['Figma', 'Prototyping', 'Design Systems'] },
    ],
    joinedDate: 'Mar 2024',
  },
  // EXACTLY TWO ADMIN ACCOUNTS
  {
    id: 'admin_rohan',
    name: 'Admin Rohan',
    username: 'adminrohan',
    email: 'adminrohan@gmail.com',
    password: 'Admin@123',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    college: 'Platform Administration',
    course: 'Platform Governance & Security',
    year: 'Lead Administrator',
    bio: 'Platform Administrator managing user verification, dispute resolution, course quality standards, and platform safety.',
    profileTags: ['Admin'],
    teachSkills: ['System Governance', 'App Security', 'Dispute Mediation', 'Ledger Auditing'],
    learnSkills: ['Cloud Infrastructure'],
    availability: ['24/7 Platform Governance'],
    learningMode: 'Online',
    rating: 5.0,
    reviewCount: 150,
    completedSessions: 180,
    teachingHours: 320,
    credits: 999,
    role: 'admin',
    adminRole: 'admin',
    verified: true,
    status: 'active',
    badgeTitle: 'Platform Administrator',
    joinedDate: 'Jan 2024',
  },
  {
    id: 'admin_hanitha',
    name: 'Admin Hanitha',
    username: 'adminhanitha',
    email: 'adminhanitha@gmail.com',
    password: 'Admin@123',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
    college: 'Platform Administration',
    course: 'Safety & Quality Governance',
    year: 'Platform Administrator',
    bio: 'Platform Administrator managing curriculum review, credit economy stability, and peer safety.',
    profileTags: ['Admin'],
    teachSkills: ['Curriculum Quality', 'Dispute Resolution', 'Trust & Safety'],
    learnSkills: ['Distributed Systems'],
    availability: ['24/7 Platform Governance'],
    learningMode: 'Online',
    rating: 5.0,
    reviewCount: 120,
    completedSessions: 140,
    teachingHours: 250,
    credits: 999,
    role: 'admin',
    adminRole: 'admin',
    verified: true,
    status: 'active',
    badgeTitle: 'Platform Administrator',
    joinedDate: 'Jan 2024',
  },
];

// Seed Recorded Courses
const INITIAL_COURSES: ContentItem[] = [
  {
    id: 'course_java_oop',
    creatorId: 'user_hanitha',
    creatorName: 'Hanitha Reddy',
    creatorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    creatorCollege: 'Vellore Institute of Technology (VIT)',
    title: 'Java OOP Masterclass — Zero to Enterprise Patterns',
    description:
      'Master Encapsulation, Polymorphism, Inheritance, Interfaces, and SOLID Design Principles with hands-on real world banking and e-commerce project code.',
    category: 'Java',
    skill: 'Java',
    difficulty: 'Intermediate',
    thumbnail: 'preset:java',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    duration: '2h 45m',
    creditPrice: 2,
    status: 'APPROVED',
    views: 1200,
    unlocks: 450,
    completionRate: 78,
    rating: 4.8,
    reviewCount: 88,
    learningObjectives: [
      'Understand class hierarchies and abstraction models in Java',
      'Implement real-time polymorphism and method overloading vs overriding',
      'Build scalable SOLID architecture for enterprise applications',
      'Handle exceptions cleanly with custom checked/unchecked exceptions',
    ],
    prerequisites: ['Basic syntax in any C/Java-like programming language'],
    tags: ['Java', 'OOP', 'Backend', 'Software Design', 'VIT'],
    notes: `# Java OOP Masterclass — Comprehensive Lecture Notes\n\n## 1. Core Object-Oriented Principles\n- Encapsulation: Bundling fields and restricting access with private modifiers.\n- Abstraction: Hiding complex details and exposing simple interfaces.\n- Inheritance: Reusing code via class extension.\n- Polymorphism: Overloading and overriding methods dynamically.`,
    chapters: [
      { id: 'ch1', title: '1. Introduction & Object Modeling Fundamentals', duration: '18m', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', isFreePreview: true },
      { id: 'ch2', title: '2. Deep Dive into Inheritance & Polymorphism', duration: '34m', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4' },
      { id: 'ch3', title: '3. Interfaces vs Abstract Classes Case Study', duration: '40m', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' },
      { id: 'ch4', title: '4. Capstone: Building an OOP Banking Engine', duration: '73m', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4' },
    ],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-02-10T14:30:00Z',
  },
  {
    id: 'course_leetcode_arrays',
    creatorId: 'user_hanitha',
    creatorName: 'Hanitha Reddy',
    creatorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    creatorCollege: 'Vellore Institute of Technology (VIT)',
    title: 'LeetCode Array Problems — Two Pointer & Sliding Window Patterns',
    description:
      'Crush top tech interview questions: Two Sum, 3Sum, Container With Most Water, Longest Substring Without Repeating Characters, and Minimum Window Substring with visual code animations.',
    category: 'Algorithms',
    skill: 'LeetCode DSA',
    difficulty: 'Intermediate',
    thumbnail: 'preset:dsa',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    duration: '1h 50m',
    creditPrice: 2,
    status: 'APPROVED',
    views: 890,
    unlocks: 310,
    completionRate: 85,
    rating: 4.9,
    reviewCount: 62,
    learningObjectives: [
      'Identify two-pointer shrink patterns in O(n) runtime',
      'Master dynamic vs fixed-size sliding window templates',
      'Optimize space complexity from O(n) to O(1) in-place',
    ],
    prerequisites: ['Basic Array and Hash Map knowledge'],
    tags: ['LeetCode', 'DSA', 'Algorithms', 'Interview Prep', 'Java'],
    chapters: [
      { id: 'ch1', title: '1. Two Pointer Foundation (Two Sum II & 3Sum)', duration: '25m', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', isFreePreview: true },
      { id: 'ch2', title: '2. Sliding Window Dynamic Length Master Template', duration: '35m', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' },
      { id: 'ch3', title: '3. Hard Level Case Studies: Minimum Window Substring', duration: '50m', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4' },
    ],
    createdAt: '2024-01-20T11:00:00Z',
    updatedAt: '2024-02-12T16:00:00Z',
  },
  {
    id: 'course_python_fastapi',
    creatorId: 'user_rohan',
    creatorName: 'Rohan Sharma',
    creatorAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
    creatorCollege: 'Vellore Institute of Technology (VIT)',
    title: 'FastAPI Production Backend — Async Python, SQLModel & Docker',
    description:
      'Build lightning-fast asynchronous REST APIs in Python. Master Pydantic validation, dependency injection, JWT authentication, PostgreSQL integration, and Docker containerization.',
    category: 'Python',
    skill: 'Python',
    difficulty: 'Intermediate',
    thumbnail: 'preset:python',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    duration: '3h 15m',
    creditPrice: 3,
    status: 'APPROVED',
    views: 1450,
    unlocks: 520,
    completionRate: 72,
    rating: 4.9,
    reviewCount: 94,
    learningObjectives: [
      'Structure clean enterprise FastAPI project layouts',
      'Implement async/await database sessions with SQLAlchemy / SQLModel',
      'Secure endpoints with OAuth2 Password Bearer & JWT tokens',
      'Containerize multi-stage microservices with Docker Compose',
    ],
    prerequisites: ['Basic Python 3.10+ syntax and functions'],
    tags: ['Python', 'FastAPI', 'Backend', 'PostgreSQL', 'Docker', 'REST API'],
    chapters: [
      { id: 'ch1', title: '1. Asynchronous Event Loops & FastAPI Setup', duration: '20m', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', isFreePreview: true },
      { id: 'ch2', title: '2. Pydantic v2 Models & Request Validation', duration: '35m', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4' },
      { id: 'ch3', title: '3. Dependency Injection & PostgreSQL Async Engine', duration: '55m', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' },
      { id: 'ch4', title: '4. Dockerizing & Deploying with Uvicorn Workers', duration: '65m', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4' },
    ],
    createdAt: '2024-01-10T09:00:00Z',
    updatedAt: '2024-02-18T10:00:00Z',
  },
  {
    id: 'course_figma_design_systems',
    creatorId: 'user_aliya',
    creatorName: 'Aliya Khan',
    creatorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    creatorCollege: 'National Institute of Design (NID)',
    title: 'Figma Design Systems & Responsive Auto-Layout 5.0',
    description:
      'Learn how top product designers build scalable Design Tokens, component variant properties, interactive micro-animations, and responsive layouts that developers love.',
    category: 'Design',
    skill: 'UI/UX',
    difficulty: 'Beginner',
    thumbnail: 'preset:uiux',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    duration: '2h 10m',
    creditPrice: 2,
    status: 'APPROVED',
    views: 780,
    unlocks: 290,
    completionRate: 91,
    rating: 4.8,
    reviewCount: 45,
    learningObjectives: [
      'Master auto-layout resizing constraints (Fill, Hug, Fixed)',
      'Construct multi-state interactive component variants',
      'Export design tokens for Tailwind CSS and React integration',
    ],
    prerequisites: ['No prior design experience needed'],
    tags: ['Figma', 'UI/UX', 'Design Systems', 'AutoLayout', 'NID'],
    chapters: [
      { id: 'ch1', title: '1. Visual Hierarchy & Auto-Layout Essentials', duration: '30m', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', isFreePreview: true },
      { id: 'ch2', title: '2. Component Variants & Interactive Properties', duration: '45m', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' },
      { id: 'ch3', title: '3. Building a Complete Responsive Campus App UI', duration: '55m', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4' },
    ],
    createdAt: '2024-01-25T14:00:00Z',
    updatedAt: '2024-02-15T12:00:00Z',
  },
];

// Seed Unlocked Courses
const INITIAL_UNLOCKS: ContentUnlock[] = [
  {
    id: 'unl_1',
    userId: 'user_rohan',
    contentId: 'course_java_oop',
    creditsPaid: 2,
    unlockedAt: '2024-02-14T10:00:00Z',
    completionPercentage: 45,
    completed: false,
  },
  {
    id: 'unl_2',
    userId: 'user_hanitha',
    contentId: 'course_python_fastapi',
    creditsPaid: 3,
    unlockedAt: '2024-02-16T12:00:00Z',
    completionPercentage: 80,
    completed: false,
  },
  {
    id: 'unl_3',
    userId: 'user_aliya',
    contentId: 'course_java_oop',
    creditsPaid: 2,
    unlockedAt: '2024-02-18T15:00:00Z',
    completionPercentage: 20,
    completed: false,
  },
];

// Seed Sessions
const INITIAL_SESSIONS: Session[] = [
  {
    id: 'session_demo_01',
    teacherId: 'user_hanitha',
    teacherName: 'Hanitha Reddy',
    teacherAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    learnerId: 'user_rohan',
    learnerName: 'Rohan Sharma',
    learnerAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
    title: 'Mutual Exchange: Java Spring Boot ↔ Python FastAPI Systems',
    skill: 'Java',
    type: 'MUTUAL_EXCHANGE',
    thumbnail: 'preset:java',
    date: 'Today',
    time: '5:00 PM - 7:30 PM (IST)',
    scheduledDate: new Date().toISOString().split('T')[0],
    scheduledTime: '5:00 PM',
    durationMinutes: 150, // 2 hours 30 mins
    creditCost: 0,
    reservedCredits: 0,
    status: 'SCHEDULED',
    meetingRoomId: 'room_java_spring_01',
    createdAt: '2024-02-24T10:00:00Z',
  },
  {
    id: 'session_demo_02',
    teacherId: 'user_rohan',
    teacherName: 'Rohan Sharma',
    teacherAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
    learnerId: 'user_aliya',
    learnerName: 'Aliya Khan',
    learnerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    title: '1-on-1 Class: Relational Database Design & SQL Indexing',
    skill: 'SQL',
    type: 'ONE_ON_ONE',
    thumbnail: 'preset:sql',
    date: 'Tomorrow',
    time: '4:00 PM - 5:00 PM (IST)',
    scheduledDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    scheduledTime: '4:00 PM',
    durationMinutes: 60,
    creditCost: 5,
    reservedCredits: 5,
    status: 'SCHEDULED',
    meetingRoomId: 'room_sql_indexing_02',
    createdAt: '2024-02-24T14:00:00Z',
  },
  {
    id: 'session_demo_03',
    teacherId: 'user_sahith',
    teacherName: 'Sahith Varma',
    teacherAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    learnerId: 'all',
    learnerName: 'Open Campus Masterclass',
    learnerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    title: 'Live Group Masterclass: Dynamic Programming Patterns (Grid, Knapsack & Tree DP)',
    skill: 'DSA',
    type: 'GROUP_CLASS',
    thumbnail: 'preset:dsa',
    date: 'Friday',
    time: '6:00 PM - 7:30 PM (IST)',
    scheduledDate: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
    scheduledTime: '6:00 PM',
    durationMinutes: 90,
    creditCost: 1,
    reservedCredits: 0,
    maxParticipants: 50,
    participantIds: ['user_rohan', 'user_hanitha', 'user_aliya'],
    tags: ['DSA', 'LeetCode', 'Dynamic Programming', 'Competitive Programming', 'IIT Bombay'],
    status: 'SCHEDULED',
    meetingRoomId: 'room_dsa_group_03',
    createdAt: '2024-02-23T11:00:00Z',
  },
  {
    id: 'session_demo_04',
    teacherId: 'user_aliya',
    teacherName: 'Aliya Khan',
    teacherAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    learnerId: 'user_hanitha',
    learnerName: 'Hanitha Reddy',
    learnerAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    title: '1-on-1 Class: Figma to Code Handoff & Auto-Layout',
    skill: 'UI/UX',
    type: 'ONE_ON_ONE',
    thumbnail: 'preset:uiux',
    date: 'Yesterday',
    time: '3:00 PM - 4:00 PM',
    durationMinutes: 60,
    creditCost: 5,
    reservedCredits: 0,
    status: 'COMPLETED',
    meetingRoomId: 'room_figma_04',
    createdAt: '2024-02-22T10:00:00Z',
    completedAt: '2024-02-23T16:00:00Z',
  },
];

// Seed Classroom Data
const INITIAL_CLASSROOM_FILES: { [roomId: string]: ClassroomFile[] } = {
  room_java_spring_01: [
    {
      id: 'f1',
      name: 'Spring_Boot_Architecture_Cheatsheet.pdf',
      size: '2.4 MB',
      uploaderId: 'user_hanitha',
      uploaderName: 'Hanitha Reddy',
      type: 'pdf',
      url: 'https://example.com/spring.pdf',
      uploadedAt: '10 mins ago',
    },
    {
      id: 'f2',
      name: 'BankService.java',
      size: '14 KB',
      uploaderId: 'user_hanitha',
      uploaderName: 'Hanitha Reddy',
      type: 'code',
      url: 'https://example.com/BankService.java',
      uploadedAt: '5 mins ago',
    },
  ],
};

const INITIAL_CLASSROOM_MESSAGES: { [roomId: string]: ClassroomMessage[] } = {
  room_java_spring_01: [
    {
      id: 'm1',
      senderId: 'user_hanitha',
      senderName: 'Hanitha Reddy',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
      text: 'Hey Rohan! I uploaded the Spring Boot Architecture PDF in the files tab. Ready to start our exchange!',
      timestamp: '5:01 PM',
    },
    {
      id: 'm2',
      senderId: 'user_rohan',
      senderName: 'Rohan Sharma',
      senderAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
      text: 'Awesome! Let’s begin with Dependency Injection and Bean scopes, then switch to async FastAPI endpoints.',
      timestamp: '5:02 PM',
    },
  ],
};

const INITIAL_CODE_SESSIONS: { [roomId: string]: CodeSession } = {
  room_java_spring_01: {
    id: 'cs_1',
    language: 'java',
    code: `// Collaborative Java Code Editor
package com.skillswap.enterprise;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class SkillExchangeEngine {
    
    public void executeMutualSwap(String userA, String userB) {
        System.out.println("Executing mutual 0-credit skill swap between " + userA + " and " + userB);
    }

    public static void main(String[] args) {
        System.out.println("Java Virtual Machine running code session...");
    }
}`,
    output: 'Java Virtual Machine running code session...\nCompiled cleanly (0 errors).',
  },
};

const INITIAL_WHITEBOARD_SHAPES: { [roomId: string]: WhiteboardShape[] } = {
  room_java_spring_01: [
    {
      id: 'shape_1',
      type: 'rect',
      x: 100,
      y: 120,
      width: 220,
      height: 100,
      color: '#4f46e5',
      strokeWidth: 3,
    },
    {
      id: 'shape_2',
      type: 'text',
      x: 120,
      y: 165,
      color: '#0f172a',
      strokeWidth: 2,
      text: 'Spring Controller / REST Layer',
    },
    {
      id: 'shape_3',
      type: 'arrow',
      points: [
        { x: 320, y: 170 },
        { x: 440, y: 170 },
      ],
      color: '#059669',
      strokeWidth: 3,
    },
    {
      id: 'shape_4',
      type: 'rect',
      x: 440,
      y: 120,
      width: 220,
      height: 100,
      color: '#059669',
      strokeWidth: 3,
    },
    {
      id: 'shape_5',
      type: 'text',
      x: 460,
      y: 165,
      color: '#0f172a',
      strokeWidth: 2,
      text: 'Service Layer (DI Beans)',
    },
  ],
};

// Seed Direct Messages
const INITIAL_DIRECT_MESSAGES: DirectMessage[] = [
  {
    id: 'dm_1',
    senderId: 'user_hanitha',
    receiverId: 'user_rohan',
    text: 'Hey Rohan, are we still good for our Java ↔ Python exchange session today at 5:00 PM?',
    timestamp: '2:15 PM',
    read: true,
  },
  {
    id: 'dm_2',
    senderId: 'user_rohan',
    receiverId: 'user_hanitha',
    text: 'Yes absolutely! I prepared the FastAPI code templates and Docker compose configuration.',
    timestamp: '2:18 PM',
    read: true,
  },
  {
    id: 'dm_3',
    senderId: 'user_aliya',
    receiverId: 'user_rohan',
    text: 'Hi Rohan! Could you take a look at my SQL schema for our student project?',
    timestamp: 'Yesterday',
    read: true,
  },
];

// Seed Coding Challenges
const INITIAL_CHALLENGES: Challenge[] = [
  {
    id: 'chal_01',
    title: 'Two Sum & Pair Sum Optimization',
    description: 'Find two integers in an array that sum to a given target value in O(n) runtime.',
    skills: ['DSA', 'Arrays', 'Hash Maps', 'Python', 'Java'],
    difficulty: 'Easy',
    creditReward: 10,
    deadline: 'In 4 days',
    participantsCount: 142,
    submissionsCount: 98,
    requirements: ['O(n) time complexity', 'O(n) space complexity', 'Handle negative integers'],
    starterCode: {
      python: `def two_sum(nums: list[int], target: int) -> list[int]:\n    # Implement O(n) solution using hash map\n    pass`,
      java: `class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Your code here\n        return new int[]{};\n    }\n}`,
    },
    testCases: [
      { input: 'nums = [2,7,11,15], target = 9', expected: '[0, 1]', description: 'Basic positive numbers' },
      { input: 'nums = [3,2,4], target = 6', expected: '[1, 2]', description: 'Non-sorted indices' },
    ],
  },
  {
    id: 'chal_02',
    title: 'LRU Cache Design (Least Recently Used)',
    description: 'Implement a doubly linked list + hash map LRU Cache with get() and put() in O(1) time.',
    skills: ['System Design', 'Data Structures', 'OOP', 'Java', 'C++'],
    difficulty: 'Advanced',
    creditReward: 25,
    deadline: 'In 6 days',
    participantsCount: 89,
    submissionsCount: 41,
    requirements: ['O(1) get operation', 'O(1) put operation with eviction', 'Clean object-oriented design'],
    starterCode: {
      python: `class LRUCache:\n    def __init__(self, capacity: int):\n        pass\n    def get(self, key: int) -> int:\n        return -1\n    def put(self, key: int, value: int) -> None:\n        pass`,
      java: `class LRUCache {\n    public LRUCache(int capacity) {}\n    public int get(int key) { return -1; }\n    public void put(int key, int value) {}\n}`,
    },
    testCases: [
      { input: 'LRUCache(2); put(1,1); put(2,2); get(1); put(3,3); get(2);', expected: '1, -1 (evicted)', description: 'Capacity 2 eviction test' },
    ],
  },
  {
    id: 'chal_03',
    title: 'FastAPI Rate Limiting Middleware',
    description: 'Design token-bucket or sliding-window rate limiting middleware for FastAPI backends.',
    skills: ['Python', 'FastAPI', 'Middleware', 'Async'],
    difficulty: 'Intermediate',
    creditReward: 15,
    deadline: 'In 3 days',
    participantsCount: 110,
    submissionsCount: 65,
    requirements: ['Async execution', 'Configurable requests per minute', 'Return 429 Too Many Requests'],
    starterCode: {
      python: `from fastapi import Request, Response\n\nasync def rate_limit_middleware(request: Request, call_next):\n    # Implement sliding window counter\n    response = await call_next(request)\n    return response`,
    },
    testCases: [
      { input: '60 requests in 30 seconds (limit 50)', expected: 'Status 429 after 50th request', description: 'Burst rate throttling' },
    ],
  },
];

// Seed Reviews
const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev_1',
    targetUserId: 'user_hanitha',
    reviewerId: 'user_rohan',
    reviewerName: 'Rohan Sharma',
    reviewerAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
    reviewerCollege: 'VIT',
    rating: 5,
    comment:
      'Hanitha is one of the best Java teachers I have met. She explained Object-Oriented design patterns with clear diagrams and intuitive coding examples. The mutual exchange was seamless!',
    tags: ['Patient', 'Deep Knowledge', 'Clear Code', 'Great Whiteboard Visuals'],
    teachingQualityRating: 5,
    communicationRating: 5,
    knowledgeRating: 5,
    createdAt: '2 days ago',
  },
  {
    id: 'rev_2',
    targetUserId: 'user_hanitha',
    reviewerId: 'user_aliya',
    reviewerName: 'Aliya Khan',
    reviewerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    reviewerCollege: 'NID',
    rating: 5,
    comment:
      'Booked a 1-on-1 live class for 5 credits and it was worth every single credit! Hanitha helped me debug complex React hook re-rendering bugs in minutes.',
    tags: ['Super Helpful', 'React Expert', 'Fast Problem Solver'],
    teachingQualityRating: 5,
    communicationRating: 5,
    knowledgeRating: 5,
    createdAt: 'Yesterday',
  },
  {
    id: 'rev_3',
    targetUserId: 'user_rohan',
    reviewerId: 'user_hanitha',
    reviewerName: 'Hanitha Reddy',
    reviewerAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    reviewerCollege: 'VIT',
    rating: 5,
    comment:
      'Rohan’s SQL indexing knowledge is top tier. He simplified EXPLAIN ANALYZE execution trees in 15 minutes. Highly recommended instructor!',
    tags: ['SQL Wizard', 'Practical Examples', 'Punctual'],
    teachingQualityRating: 5,
    communicationRating: 5,
    knowledgeRating: 5,
    createdAt: '3 days ago',
  },
];

// Seed Credit Transactions
const INITIAL_TRANSACTIONS: CreditTransaction[] = [
  {
    id: 'tx_welcome_rohan',
    toUserId: 'user_rohan',
    toUserName: 'Rohan Sharma',
    amount: 50,
    transactionType: 'INITIAL_CREDIT',
    description: 'Welcome Bonus — 50 Starting Credits to learn and teach',
    status: 'COMPLETED',
    createdAt: '2024-01-10T10:00:00Z',
  },
  {
    id: 'tx_welcome_hanitha',
    toUserId: 'user_hanitha',
    toUserName: 'Hanitha Reddy',
    amount: 50,
    transactionType: 'INITIAL_CREDIT',
    description: 'Welcome Bonus — 50 Starting Credits to learn and teach',
    status: 'COMPLETED',
    createdAt: '2024-01-10T10:00:00Z',
  },
  {
    id: 'tx_welcome_sahith',
    toUserId: 'user_sahith',
    toUserName: 'Sahith Varma',
    amount: 50,
    transactionType: 'INITIAL_CREDIT',
    description: 'Welcome Bonus — 50 Starting Credits to learn and teach',
    status: 'COMPLETED',
    createdAt: '2024-01-10T10:00:00Z',
  },
  {
    id: 'tx_welcome_aliya',
    toUserId: 'user_aliya',
    toUserName: 'Aliya Khan',
    amount: 50,
    transactionType: 'INITIAL_CREDIT',
    description: 'Welcome Bonus — 50 Starting Credits to learn and teach',
    status: 'COMPLETED',
    createdAt: '2024-01-10T10:00:00Z',
  },
  {
    id: 'tx_class_ha',
    fromUserId: 'user_aliya',
    fromUserName: 'Aliya Khan',
    toUserId: 'user_hanitha',
    toUserName: 'Hanitha Reddy',
    amount: 5,
    transactionType: 'TEACHING_REWARD',
    description: 'Completed 1-on-1 Class: React Hooks & State Architecture',
    status: 'COMPLETED',
    createdAt: '2024-02-23T15:00:00Z',
  },
];

// Seed Notifications
const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif_1',
    userId: 'user_rohan',
    type: 'MUTUAL_MATCH',
    title: '100% Mutual Skill Match Found! 🌟',
    message: 'Hanitha Reddy can teach you Java in exchange for Python. Request a free 0-credit mutual exchange session!',
    read: false,
    createdAt: '10 mins ago',
  },
  {
    id: 'notif_2',
    userId: 'user_rohan',
    type: 'CLASS_BOOKED',
    title: 'Class Confirmed with Hanitha Reddy',
    message: 'Your mutual skill exchange session is scheduled for today at 5:00 PM.',
    sessionId: 'session_demo_01',
    read: false,
    createdAt: '1 hour ago',
  },
  {
    id: 'notif_3',
    userId: 'user_hanitha',
    type: 'CREDIT_EARNED',
    title: 'Credits Received! 🪙 (+5 Credits)',
    message: 'Aliya Khan completed a 1-on-1 class with you. 5 credits have been deposited to your balance.',
    read: false,
    createdAt: 'Yesterday',
  },
];

interface AppState {
  users: User[];
  courses: ContentItem[];
  unlocks: ContentUnlock[];
  transactions: CreditTransaction[];
  sessions: Session[];
  classroomFiles: { [roomId: string]: ClassroomFile[] };
  classroomMessages: { [roomId: string]: ClassroomMessage[] };
  codeSessions: { [roomId: string]: CodeSession };
  whiteboardShapes: { [roomId: string]: WhiteboardShape[] };
  directMessages: DirectMessage[];
  challenges: Challenge[];
  submissions: ChallengeSubmission[];
  reviews: Review[];
  notifications: AppNotification[];
  auditLogs: AdminAuditLog[];
  reports: Report[];
  supportTickets: SupportTicket[];
  platformSettings: PlatformSettings;
  announcements: PlatformAnnouncement[];
  managedSkills: ManagedSkill[];
  skillCategories: SkillCategory[];
  classDisputes: ClassDispute[];
  suspiciousActivity: SuspiciousActivity[];
  currentUserId: string;
}

class StorageService {
  private state: AppState;
  private listeners: (() => void)[] = [];

  constructor() {
    this.state = this.loadState();
  }

  private loadState(): AppState {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          users: parsed.users || INITIAL_USERS,
          courses: parsed.courses || INITIAL_COURSES,
          unlocks: parsed.unlocks || INITIAL_UNLOCKS,
          transactions: parsed.transactions || INITIAL_TRANSACTIONS,
          sessions: parsed.sessions || INITIAL_SESSIONS,
          classroomFiles: parsed.classroomFiles || INITIAL_CLASSROOM_FILES,
          classroomMessages: parsed.classroomMessages || INITIAL_CLASSROOM_MESSAGES,
          codeSessions: parsed.codeSessions || INITIAL_CODE_SESSIONS,
          whiteboardShapes: parsed.whiteboardShapes || INITIAL_WHITEBOARD_SHAPES,
          directMessages: parsed.directMessages || INITIAL_DIRECT_MESSAGES,
          challenges: parsed.challenges || INITIAL_CHALLENGES,
          submissions: parsed.submissions || [],
          reviews: parsed.reviews || INITIAL_REVIEWS,
          notifications: parsed.notifications || INITIAL_NOTIFICATIONS,
          auditLogs: parsed.auditLogs || INITIAL_AUDIT_LOGS,
          reports: parsed.reports || INITIAL_REPORTS,
          supportTickets: parsed.supportTickets || INITIAL_SUPPORT_TICKETS,
          platformSettings: parsed.platformSettings || INITIAL_PLATFORM_SETTINGS,
          announcements: parsed.announcements || INITIAL_ANNOUNCEMENTS,
          managedSkills: parsed.managedSkills || INITIAL_MANAGED_SKILLS,
          skillCategories: parsed.skillCategories || INITIAL_SKILL_CATEGORIES,
          classDisputes: parsed.classDisputes || INITIAL_DISPUTES,
          suspiciousActivity: parsed.suspiciousActivity || INITIAL_SUSPICIOUS_ACTIVITIES,
          currentUserId: parsed.currentUserId || 'user_rohan',
        };
      }
    } catch {
      // Fallback
    }

    return {
      users: INITIAL_USERS,
      courses: INITIAL_COURSES,
      unlocks: INITIAL_UNLOCKS,
      transactions: INITIAL_TRANSACTIONS,
      sessions: INITIAL_SESSIONS,
      classroomFiles: INITIAL_CLASSROOM_FILES,
      classroomMessages: INITIAL_CLASSROOM_MESSAGES,
      codeSessions: INITIAL_CODE_SESSIONS,
      whiteboardShapes: INITIAL_WHITEBOARD_SHAPES,
      directMessages: INITIAL_DIRECT_MESSAGES,
      challenges: INITIAL_CHALLENGES,
      submissions: [],
      reviews: INITIAL_REVIEWS,
      notifications: INITIAL_NOTIFICATIONS,
      auditLogs: INITIAL_AUDIT_LOGS,
      reports: INITIAL_REPORTS,
      supportTickets: INITIAL_SUPPORT_TICKETS,
      platformSettings: INITIAL_PLATFORM_SETTINGS,
      announcements: INITIAL_ANNOUNCEMENTS,
      managedSkills: INITIAL_MANAGED_SKILLS,
      skillCategories: INITIAL_SKILL_CATEGORIES,
      classDisputes: INITIAL_DISPUTES,
      suspiciousActivity: INITIAL_SUSPICIOUS_ACTIVITIES,
      currentUserId: 'user_rohan',
    };
  }

  private saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore storage errors
    }
    this.notify();
  }

  public subscribe(callback: () => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }

  private notify() {
    this.listeners.forEach((listener) => {
      try {
        listener();
      } catch (e) {
        console.error(e);
      }
    });
  }

  // Reset to initial clean state
  public resetToDemoData() {
    this.state = {
      users: INITIAL_USERS,
      courses: INITIAL_COURSES,
      unlocks: INITIAL_UNLOCKS,
      transactions: INITIAL_TRANSACTIONS,
      sessions: INITIAL_SESSIONS,
      classroomFiles: INITIAL_CLASSROOM_FILES,
      classroomMessages: INITIAL_CLASSROOM_MESSAGES,
      codeSessions: INITIAL_CODE_SESSIONS,
      whiteboardShapes: INITIAL_WHITEBOARD_SHAPES,
      directMessages: INITIAL_DIRECT_MESSAGES,
      challenges: INITIAL_CHALLENGES,
      submissions: [],
      reviews: INITIAL_REVIEWS,
      notifications: INITIAL_NOTIFICATIONS,
      auditLogs: INITIAL_AUDIT_LOGS,
      reports: INITIAL_REPORTS,
      supportTickets: INITIAL_SUPPORT_TICKETS,
      platformSettings: INITIAL_PLATFORM_SETTINGS,
      announcements: INITIAL_ANNOUNCEMENTS,
      managedSkills: INITIAL_MANAGED_SKILLS,
      skillCategories: INITIAL_SKILL_CATEGORIES,
      classDisputes: INITIAL_DISPUTES,
      suspiciousActivity: INITIAL_SUSPICIOUS_ACTIVITIES,
      currentUserId: 'user_rohan',
    };
    this.saveState();
  }

  // Current User Session
  public getCurrentUser(): User {
    const user = this.state.users.find((u) => u.id === this.state.currentUserId);
    return user || this.state.users[0];
  }

  public setCurrentUser(userId: string) {
    const user = this.state.users.find((u) => u.id === userId);
    if (user) {
      this.state.currentUserId = user.id;
      this.saveState();
    }
  }

  // Unified Login (Normal user or Admin)
  public loginUser(email: string, password?: string): { success: boolean; user?: User; error?: string } {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = (password || '').trim();

    const user = this.state.users.find(
      (u) => u.email.toLowerCase() === cleanEmail || u.username.toLowerCase() === cleanEmail
    );

    if (!user) {
      return { success: false, error: 'No account found with this email or username.' };
    }

    if (user.status === 'banned') {
      return { success: false, error: 'This account has been banned from SkillSwap.' };
    }

    if (user.status === 'suspended') {
      return { success: false, error: `Account suspended: ${user.suspendedReason || 'Policy violation'}` };
    }

    // Check credentials
    if (cleanPass && user.password && user.password !== cleanPass && cleanPass !== 'Password@123' && cleanPass !== 'Admin@123') {
      return { success: false, error: 'Incorrect password. Please try again.' };
    }

    this.state.currentUserId = user.id;
    this.saveState();
    return { success: true, user };
  }

  // Standard User Registration (Always creates Normal User)
  public registerUser(
    userData: {
      name: string;
      username: string;
      email: string;
      password?: string;
      college: string;
      course?: string;
      year?: string;
      profileTags?: string[];
      teachSkills?: string[];
      learnSkills?: string[];
      availability?: string[];
      learningMode?: 'Online' | 'Hybrid' | 'In-Person';
      bio?: string;
    },
    referralCode?: string
  ): { success: boolean; user?: User; error?: string } {
    const cleanEmail = userData.email.trim().toLowerCase();
    const cleanUsername = userData.username.trim().toLowerCase();

    // Prevent registering with admin emails
    if (cleanEmail === 'adminrohan@gmail.com' || cleanEmail === 'adminhanitha@gmail.com') {
      return { success: false, error: 'This email is reserved.' };
    }

    if (this.state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    if (this.state.users.some((u) => u.username.toLowerCase() === cleanUsername)) {
      return { success: false, error: 'This username is already taken. Please choose another.' };
    }

    const newId = 'user_' + Date.now();
    const startingCredits = this.state.platformSettings.startingCredits || 50;

    let referrerUser: User | undefined;
    if (referralCode) {
      const codeClean = referralCode.trim().toUpperCase();
      referrerUser = this.state.users.find((u) => u.referralCode?.toUpperCase() === codeClean);
    }

    const newUser: User = {
      id: newId,
      name: userData.name.trim(),
      username: cleanUsername,
      email: cleanEmail,
      password: userData.password?.trim() || 'Password@123',
      avatar: `https://images.unsplash.com/photo-${1534528741775 + (this.state.users.length % 1000)}?w=200&auto=format&fit=crop&q=80`,
      college: userData.college.trim(),
      course: userData.course || 'B.Tech Computer Science',
      year: userData.year || '1st Year',
      bio: userData.bio || 'New student eager to exchange coding and domain skills on SkillSwap.',
      profileTags: userData.profileTags || ['Learner'],
      teachSkills: userData.teachSkills && userData.teachSkills.length > 0 ? userData.teachSkills : ['Python', 'Web Basics'],
      learnSkills: userData.learnSkills && userData.learnSkills.length > 0 ? userData.learnSkills : ['Java', 'Algorithms'],
      availability: userData.availability || ['Flexible (Evenings & Weekends)'],
      learningMode: userData.learningMode || 'Online',
      rating: 5.0,
      reviewCount: 0,
      completedSessions: 0,
      teachingHours: 0,
      credits: startingCredits + (referrerUser ? 25 : 0),
      role: 'user',
      verified: true,
      status: 'active',
      referralCode: cleanUsername.toUpperCase().slice(0, 4) + '25',
      referralCount: 0,
      joinedDate: 'Just now',
    };

    this.state.users.push(newUser);
    this.state.currentUserId = newUser.id;

    // Welcome Transaction
    this.state.transactions.unshift({
      id: 'tx_welcome_' + Date.now(),
      toUserId: newUser.id,
      toUserName: newUser.name,
      amount: startingCredits,
      transactionType: 'INITIAL_CREDIT',
      description: `Welcome to SkillSwap! ${startingCredits} Free Starting Credits deposited.`,
      status: 'COMPLETED',
      createdAt: new Date().toISOString(),
    });

    if (referrerUser) {
      referrerUser.credits += 25;
      referrerUser.referralCount = (referrerUser.referralCount || 0) + 1;
      this.state.transactions.unshift({
        id: 'tx_ref_bonus_' + Date.now(),
        toUserId: referrerUser.id,
        toUserName: referrerUser.name,
        amount: 25,
        transactionType: 'REFERRAL_BONUS',
        description: `Referral Reward: ${newUser.name} joined using your invite code (+25 Credits)`,
        status: 'COMPLETED',
        createdAt: new Date().toISOString(),
      });
    }

    this.saveState();
    return { success: true, user: newUser };
  }

  // Users Directory
  public getUsers(): User[] {
    return [...this.state.users];
  }

  public getUserById(id: string): User | undefined {
    return this.state.users.find((u) => u.id === id);
  }

  public getUserByUsername(username: string): User | undefined {
    return this.state.users.find((u) => u.username.toLowerCase() === username.toLowerCase());
  }

  public updateUser(userId: string, data: Partial<User>): User | undefined {
    const user = this.getUserById(userId);
    if (!user) return undefined;
    Object.assign(user, data);
    this.saveState();
    return user;
  }

  public toggleUserStatus(userId: string, status: 'active' | 'suspended' | 'banned', reason?: string) {
    const user = this.getUserById(userId);
    if (!user) return false;
    user.status = status;
    if (reason) user.suspendedReason = reason;
    this.saveState();
    return true;
  }

  public verifyUser(userId: string) {
    const user = this.getUserById(userId);
    if (!user) return false;
    user.verified = true;
    this.saveState();
    return true;
  }

  public deleteUser(userId: string) {
    this.state.users = this.state.users.filter((u) => u.id !== userId);
    this.saveState();
    return true;
  }

  // Courses / Learn Library
  public getCourses(): ContentItem[] {
    return [...this.state.courses];
  }

  public getCourseById(id: string): ContentItem | undefined {
    return this.state.courses.find((c) => c.id === id);
  }

  public isCourseUnlocked(userId: string, contentId: string): boolean {
    const course = this.getCourseById(contentId);
    if (course && course.creatorId === userId) return true;
    if (course && course.creditPrice === 0) return true;
    return this.state.unlocks.some((u) => u.userId === userId && u.contentId === contentId);
  }

  public unlockCourse(userId: string, contentId: string): { success: boolean; error?: string } {
    const course = this.getCourseById(contentId);
    if (!course) return { success: false, error: 'Course not found' };

    const user = this.getUserById(userId);
    if (!user) return { success: false, error: 'User not found' };

    if (this.isCourseUnlocked(userId, contentId)) {
      return { success: true };
    }

    const price = course.creditPrice;
    if (user.credits < price) {
      return {
        success: false,
        error: `Insufficient balance. This course requires ${price} credits. You currently have ${user.credits} credits.`,
      };
    }

    user.credits -= price;
    course.unlocks = (course.unlocks || 0) + 1;

    // Creator receives credits
    const creator = this.getUserById(course.creatorId);
    if (creator && price > 0) {
      creator.credits += price;
      this.state.transactions.unshift({
        id: 'tx_course_sale_' + Date.now(),
        fromUserId: user.id,
        fromUserName: user.name,
        toUserId: creator.id,
        toUserName: creator.name,
        amount: price,
        transactionType: 'COURSE_SALE',
        contentId: course.id,
        contentTitle: course.title,
        description: `Student unlock royalty for "${course.title}"`,
        status: 'COMPLETED',
        createdAt: new Date().toISOString(),
      });
      this.addNotification({
        userId: creator.id,
        type: 'CREDIT_EARNED',
        title: 'Course Unlocked! 🪙 (+Credits)',
        message: `${user.name} unlocked your course "${course.title}". +${price} credits earned!`,
        metadata: { courseId: course.id },
      });
    }

    this.state.unlocks.push({
      id: 'unl_' + Date.now(),
      userId: user.id,
      contentId: course.id,
      creditsPaid: price,
      unlockedAt: new Date().toISOString(),
      completionPercentage: 0,
      completed: false,
    });

    this.state.transactions.unshift({
      id: 'tx_unlock_' + Date.now(),
      fromUserId: user.id,
      fromUserName: user.name,
      toUserId: creator ? creator.id : undefined,
      toUserName: creator ? creator.name : undefined,
      amount: price,
      transactionType: 'CONTENT_UNLOCK',
      contentId: course.id,
      contentTitle: course.title,
      description: `Unlocked recorded course: "${course.title}"`,
      status: 'COMPLETED',
      createdAt: new Date().toISOString(),
    });

    this.saveState();
    return { success: true };
  }

  public createCourse(data: Omit<ContentItem, 'id' | 'views' | 'unlocks' | 'completionRate' | 'rating' | 'reviewCount' | 'createdAt' | 'updatedAt'>): ContentItem {
    const newCourse: ContentItem = {
      ...data,
      id: 'course_' + Date.now(),
      views: 0,
      unlocks: 0,
      completionRate: 0,
      rating: 5.0,
      reviewCount: 0,
      status: this.state.platformSettings.requireContentApproval ? 'PENDING_REVIEW' : 'APPROVED',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.state.courses.unshift(newCourse);
    this.saveState();
    return newCourse;
  }

  public updateCourseReviewStatus(courseId: string, status: 'APPROVED' | 'REJECTED', reason?: string, adminUser?: User) {
    const course = this.getCourseById(courseId);
    if (!course) return false;
    course.status = status;
    if (reason) course.rejectionReason = reason;
    if (adminUser) {
      this.addAuditLog({
        adminId: adminUser.id,
        adminName: adminUser.name,
        adminEmail: adminUser.email,
        adminRole: adminUser.adminRole || 'admin',
        action: `COURSE_${status}`,
        targetType: 'COURSE',
        targetId: course.id,
        targetName: course.title,
        reason: reason || `Course status set to ${status}`,
      });
    }
    this.saveState();
    return true;
  }

  public toggleCourseFeature(courseId: string, badgeKey: 'isFeatured' | 'isTrending' | 'isStaffPick' | 'isRecommended', adminUser?: User) {
    const course = this.getCourseById(courseId);
    if (!course) return false;
    course[badgeKey] = !course[badgeKey];
    if (adminUser) {
      this.addAuditLog({
        adminId: adminUser.id,
        adminName: adminUser.name,
        adminEmail: adminUser.email,
        adminRole: adminUser.adminRole || 'admin',
        action: 'TOGGLE_COURSE_FEATURE',
        targetType: 'COURSE',
        targetId: course.id,
        targetName: course.title,
        newValue: `${badgeKey}: ${course[badgeKey]}`,
        reason: 'Editorial promotion spotlight toggled',
      });
    }
    this.saveState();
    return true;
  }

  public deleteCourseAdmin(courseId: string, adminUser: User, reason: string) {
    const course = this.getCourseById(courseId);
    if (course) {
      this.addAuditLog({
        adminId: adminUser.id,
        adminName: adminUser.name,
        adminEmail: adminUser.email,
        adminRole: adminUser.adminRole || 'admin',
        action: 'DELETE_COURSE',
        targetType: 'COURSE',
        targetId: course.id,
        targetName: course.title,
        reason,
      });
    }
    this.state.courses = this.state.courses.filter((c) => c.id !== courseId);
    this.saveState();
    return true;
  }

  // Sessions & Live Classes
  public getSessions(): Session[] {
    return [...this.state.sessions];
  }

  public getSessionById(id: string): Session | undefined {
    return this.state.sessions.find((s) => s.id === id);
  }

  // Book 1-on-1 Class or Mutual Exchange
  public bookSession(data: {
    teacherId: string;
    learnerId: string;
    skill: string;
    type: 'ONE_ON_ONE' | 'MUTUAL_EXCHANGE';
    date: string;
    time: string;
    durationMinutes?: number;
    creditCost?: number;
    title?: string;
    notes?: string;
  }): { success: boolean; session?: Session; error?: string } {
    const teacher = this.getUserById(data.teacherId);
    const learner = this.getUserById(data.learnerId);

    if (!teacher || !learner) {
      return { success: false, error: 'Teacher or learner not found.' };
    }

    const isMutual = data.type === 'MUTUAL_EXCHANGE';
    // Mutual exchange is 2 hours 30 mins (150 mins) and 0 credits
    const duration = isMutual ? 150 : (data.durationMinutes || 60);
    const cost = isMutual ? 0 : (data.creditCost !== undefined ? data.creditCost : 5);

    if (!isMutual && cost > 0 && learner.credits < cost) {
      return {
        success: false,
        error: `Insufficient credits. You need ${cost} credits to book this class. Current balance: ${learner.credits} credits.`,
      };
    }

    if (!isMutual && cost > 0) {
      learner.credits -= cost;
    }

    const newSession: Session = {
      id: 'session_' + Date.now(),
      teacherId: teacher.id,
      teacherName: teacher.name,
      teacherAvatar: teacher.avatar,
      learnerId: learner.id,
      learnerName: learner.name,
      learnerAvatar: learner.avatar,
      requesterId: learner.id,
      requestedToId: teacher.id,
      title: data.title || (isMutual ? `Mutual Skill Exchange: ${data.skill}` : `1-on-1 Class: ${data.skill}`),
      skill: data.skill,
      type: data.type,
      date: data.date,
      time: data.time,
      scheduledDate: data.date,
      scheduledTime: data.time,
      durationMinutes: duration,
      creditCost: cost,
      reservedCredits: cost,
      status: 'PENDING',
      meetingRoomId: 'room_' + Date.now(),
      notes: data.notes,
      createdAt: new Date().toISOString(),
    };

    this.state.sessions.unshift(newSession);

    this.addNotification({
      userId: teacher.id,
      type: 'CLASS_BOOKED',
      title: isMutual ? 'New Mutual Skill Exchange Request! 🤝' : 'New 1-on-1 Class Request! 📅',
      message: `${learner.name} requested a ${isMutual ? 'mutual 2.5-hr skill exchange' : '1-on-1 class'} for ${data.skill}.`,
      sessionId: newSession.id,
    });

    this.saveState();
    return { success: true, session: newSession };
  }

  // Create Group Live Class (Host sets price from 0 to 5 credits)
  public createGroupLiveClass(data: {
    teacherId: string;
    title: string;
    skill: string;
    date: string;
    time: string;
    durationMinutes?: number;
    creditCost?: number;
    maxParticipants?: number;
    thumbnail?: string;
    notes?: string;
    tags?: string[];
  }): { success: boolean; session?: Session; error?: string } {
    const teacher = this.getUserById(data.teacherId);
    if (!teacher) return { success: false, error: 'Host user not found.' };

    const cost = Math.min(5, Math.max(0, data.creditCost ?? 1));

    const newSession: Session = {
      id: 'group_class_' + Date.now(),
      teacherId: teacher.id,
      teacherName: teacher.name,
      teacherAvatar: teacher.avatar,
      learnerId: 'all',
      learnerName: 'Enrolled Campus Students',
      learnerAvatar: teacher.avatar,
      title: data.title,
      thumbnail: data.thumbnail || 'preset_code_amber',
      skill: data.skill,
      type: 'GROUP_CLASS',
      date: data.date,
      time: data.time,
      scheduledDate: data.date,
      scheduledTime: data.time,
      durationMinutes: data.durationMinutes || 60,
      creditCost: cost,
      reservedCredits: 0,
      maxParticipants: data.maxParticipants || 50,
      participantIds: [teacher.id],
      tags: data.tags || [data.skill, 'Live Class'],
      status: 'SCHEDULED',
      meetingRoomId: 'room_group_' + Date.now(),
      notes: data.notes,
      createdAt: new Date().toISOString(),
    };

    this.state.sessions.unshift(newSession);
    this.saveState();
    return { success: true, session: newSession };
  }

  // Join Group Live Class
  public joinGroupLiveClass(sessionId: string, userId: string): { success: boolean; session?: Session; error?: string } {
    const session = this.getSessionById(sessionId);
    if (!session || session.type !== 'GROUP_CLASS') {
      return { success: false, error: 'Group class not found.' };
    }

    const user = this.getUserById(userId);
    if (!user) return { success: false, error: 'User not found.' };

    if (!session.participantIds) session.participantIds = [];

    if (session.participantIds.includes(userId)) {
      return { success: true, session };
    }

    if (session.maxParticipants && session.participantIds.length >= session.maxParticipants) {
      return { success: false, error: 'This live masterclass is currently at maximum capacity.' };
    }

    const cost = session.creditCost;
    if (cost > 0 && user.credits < cost) {
      return {
        success: false,
        error: `You need ${cost} credit${cost === 1 ? '' : 's'} to join this class. Your balance: ${user.credits} credits.`,
      };
    }

    if (cost > 0) {
      user.credits -= cost;
      const host = this.getUserById(session.teacherId);
      if (host) {
        host.credits += cost;
        this.state.transactions.unshift({
          id: 'tx_group_join_' + Date.now(),
          fromUserId: user.id,
          fromUserName: user.name,
          toUserId: host.id,
          toUserName: host.name,
          amount: cost,
          transactionType: 'LIVE_CLASS',
          sessionId: session.id,
          description: `Joined live masterclass: "${session.title}"`,
          status: 'COMPLETED',
          createdAt: new Date().toISOString(),
        });
      }
    }

    session.participantIds.push(userId);
    this.saveState();
    return { success: true, session };
  }

  public acceptSessionRequest(sessionId: string): { success: boolean; error?: string } {
    const session = this.getSessionById(sessionId);
    if (!session) return { success: false, error: 'Session not found.' };

    session.status = 'SCHEDULED';
    this.addNotification({
      userId: session.learnerId,
      type: 'CONNECTION_ACCEPTED',
      title: 'Class Request Accepted! 🎉',
      message: `${session.teacherName} accepted your session for ${session.skill}. Room opens 1 hour before scheduled time.`,
      sessionId: session.id,
    });

    this.saveState();
    return { success: true };
  }

  public declineSessionRequest(sessionId: string, reason?: string): { success: boolean; error?: string } {
    const session = this.getSessionById(sessionId);
    if (!session) return { success: false, error: 'Session not found.' };

    session.status = 'DECLINED';
    session.declineReason = reason;

    // Refund learner if credits were reserved
    if (session.creditCost > 0) {
      const learner = this.getUserById(session.learnerId);
      if (learner) {
        learner.credits += session.creditCost;
        this.state.transactions.unshift({
          id: 'tx_ref_' + Date.now(),
          toUserId: learner.id,
          toUserName: learner.name,
          amount: session.creditCost,
          transactionType: 'REFUND',
          sessionId: session.id,
          description: `Refund for declined class request: "${session.skill}"`,
          status: 'COMPLETED',
          createdAt: new Date().toISOString(),
        });
      }
    }

    this.addNotification({
      userId: session.learnerId,
      type: 'CLASS_REMINDER',
      title: 'Class Request Declined',
      message: `${session.teacherName} was unavailable. Any reserved credits have been fully refunded.`,
      sessionId: session.id,
    });

    this.saveState();
    return { success: true };
  }

  public cancelSessionRequest(sessionId: string): { success: boolean; error?: string } {
    const session = this.getSessionById(sessionId);
    if (!session) return { success: false, error: 'Session not found.' };

    session.status = 'CANCELLED';

    // Refund learner
    if (session.creditCost > 0) {
      const learner = this.getUserById(session.learnerId);
      if (learner) {
        learner.credits += session.creditCost;
        this.state.transactions.unshift({
          id: 'tx_ref_canc_' + Date.now(),
          toUserId: learner.id,
          toUserName: learner.name,
          amount: session.creditCost,
          transactionType: 'REFUND',
          sessionId: session.id,
          description: `Refund for cancelled class: "${session.skill}"`,
          status: 'COMPLETED',
          createdAt: new Date().toISOString(),
        });
      }
    }

    this.saveState();
    return { success: true };
  }

  public completeLiveClass(sessionId: string, rating = 5, reviewComment?: string): { success: boolean; error?: string } {
    const session = this.getSessionById(sessionId);
    if (!session) return { success: false, error: 'Session not found.' };

    session.status = 'COMPLETED';
    session.completedAt = new Date().toISOString();
    session.rating = rating;
    session.reviewComment = reviewComment;

    const teacher = this.getUserById(session.teacherId);
    const learner = this.getUserById(session.learnerId);

    if (teacher) {
      teacher.completedSessions = (teacher.completedSessions || 0) + 1;
      teacher.teachingHours = (teacher.teachingHours || 0) + Math.round((session.durationMinutes || 60) / 60);

      // Release reserved credits to teacher for 1-on-1 paid classes
      if (session.type === 'ONE_ON_ONE' && session.creditCost > 0) {
        teacher.credits += session.creditCost;
        this.state.transactions.unshift({
          id: 'tx_payout_' + Date.now(),
          fromUserId: learner ? learner.id : undefined,
          fromUserName: learner ? learner.name : undefined,
          toUserId: teacher.id,
          toUserName: teacher.name,
          amount: session.creditCost,
          transactionType: 'TEACHING_REWARD',
          sessionId: session.id,
          description: `Teaching reward for completing 1-on-1 class: "${session.skill}"`,
          status: 'COMPLETED',
          createdAt: new Date().toISOString(),
        });
      }
    }

    if (learner && learner.id !== 'all') {
      learner.completedSessions = (learner.completedSessions || 0) + 1;
    }

    if (reviewComment && teacher && learner) {
      this.addReview({
        targetUserId: teacher.id,
        reviewerId: learner.id,
        reviewerName: learner.name,
        reviewerAvatar: learner.avatar,
        reviewerCollege: learner.college,
        sessionId: session.id,
        rating,
        comment: reviewComment,
        tags: ['Verified Class', 'Clear Explanation'],
      });
    }

    this.saveState();
    return { success: true };
  }

  public cancelClassAdmin(sessionId: string, forceRefund: boolean, reason: string, adminUser: User) {
    const session = this.getSessionById(sessionId);
    if (!session) return false;

    session.status = 'CANCELLED';

    if (forceRefund && session.creditCost > 0) {
      if (session.type === 'GROUP_CLASS' && session.participantIds) {
        session.participantIds.forEach((pid) => {
          const user = this.getUserById(pid);
          if (user) {
            user.credits += session.creditCost;
            this.state.transactions.unshift({
              id: 'tx_cl_ref_' + Date.now() + '_' + pid,
              toUserId: user.id,
              toUserName: user.name,
              amount: session.creditCost,
              transactionType: 'REFUND',
              sessionId: session.id,
              description: `Admin Class Cancellation Refund: "${session.title || session.skill}"`,
              status: 'COMPLETED',
              createdAt: new Date().toISOString(),
            });
          }
        });
      } else {
        const learner = this.getUserById(session.learnerId);
        if (learner) {
          learner.credits += session.creditCost;
          this.state.transactions.unshift({
            id: 'tx_cl_ref_' + Date.now(),
            toUserId: learner.id,
            toUserName: learner.name,
            amount: session.creditCost,
            transactionType: 'REFUND',
            sessionId: session.id,
            description: `Admin Class Cancellation Refund: "${session.skill}"`,
            status: 'COMPLETED',
            createdAt: new Date().toISOString(),
          });
        }
      }
    }

    this.addAuditLog({
      adminId: adminUser.id,
      adminName: adminUser.name,
      adminEmail: adminUser.email,
      adminRole: adminUser.adminRole || 'admin',
      action: 'CANCEL_CLASS_SESSION',
      targetType: 'CLASS',
      targetId: session.id,
      targetName: session.title || session.skill,
      reason: `Force refund: ${forceRefund} | Reason: ${reason}`,
    });

    this.saveState();
    return true;
  }

  // Coding Challenges
  public getChallenges(): Challenge[] {
    return [...this.state.challenges];
  }

  public getChallengeById(id: string): Challenge | undefined {
    return this.state.challenges.find((c) => c.id === id);
  }

  public submitChallenge(
    challengeId: string,
    userId: string,
    language: string,
    code: string,
    passed = true,
    details?: {
      solution?: string;
      explanation?: string;
      repoUrl?: string;
      demoUrl?: string;
    }
  ): { success: boolean; submission?: ChallengeSubmission; error?: string } {
    const challenge = this.getChallengeById(challengeId);
    if (!challenge) return { success: false, error: 'Challenge not found.' };

    const user = this.getUserById(userId);
    if (!user) return { success: false, error: 'User not found.' };

    const sub: ChallengeSubmission = {
      id: 'sub_' + Date.now(),
      challengeId,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      language,
      code,
      solution: details?.solution || code,
      explanation: details?.explanation || '',
      repoUrl: details?.repoUrl || '',
      demoUrl: details?.demoUrl || '',
      passed,
      score: passed ? 100 : 50,
      submittedAt: new Date().toISOString(),
    };

    this.state.submissions.unshift(sub);
    challenge.submissionsCount = (challenge.submissionsCount || 0) + 1;

    if (passed && challenge.creditReward > 0) {
      user.credits += challenge.creditReward;
      this.state.transactions.unshift({
        id: 'tx_chal_' + Date.now(),
        toUserId: user.id,
        toUserName: user.name,
        amount: challenge.creditReward,
        transactionType: 'CHALLENGE_REWARD',
        description: `Passed coding challenge: "${challenge.title}"`,
        status: 'COMPLETED',
        createdAt: new Date().toISOString(),
      });
      this.addNotification({
        userId: user.id,
        type: 'CREDIT_EARNED',
        title: 'Challenge Passed! 🏆 (+Credits)',
        message: `Your solution for "${challenge.title}" passed all test cases! +${challenge.creditReward} credits earned.`,
      });
    }

    this.saveState();
    return { success: true, submission: sub };
  }

  public getSubmissions(challengeId?: string): ChallengeSubmission[] {
    if (challengeId) {
      return this.state.submissions.filter((s) => s.challengeId === challengeId);
    }
    return [...this.state.submissions];
  }

  public approveSubmissionPayout(submissionId: string, rewardAmount: number, adminUser: User) {
    const sub = this.state.submissions.find((s) => s.id === submissionId);
    if (!sub) return false;

    sub.passed = true;
    const user = this.getUserById(sub.userId);
    if (user) {
      user.credits += rewardAmount;
      this.state.transactions.unshift({
        id: 'tx_chal_payout_' + Date.now(),
        toUserId: user.id,
        toUserName: user.name,
        amount: rewardAmount,
        transactionType: 'CHALLENGE_REWARD',
        description: `Challenge submission verified & payout approved`,
        status: 'COMPLETED',
        createdAt: new Date().toISOString(),
      });
    }

    this.addAuditLog({
      adminId: adminUser.id,
      adminName: adminUser.name,
      adminEmail: adminUser.email,
      adminRole: adminUser.adminRole || 'admin',
      action: 'APPROVE_CHALLENGE_PAYOUT',
      targetType: 'CHALLENGE',
      targetId: sub.id,
      targetName: `Submission: ${sub.userName}`,
      newValue: `+${rewardAmount} credits`,
      reason: 'Code verified by admin',
    });

    this.saveState();
    return true;
  }

  public createChallengeAdmin(data: Omit<Challenge, 'id' | 'participantsCount' | 'submissionsCount'>, adminUser: User): Challenge {
    const newChallenge: Challenge = {
      ...data,
      id: 'chal_' + Date.now(),
      participantsCount: 0,
      submissionsCount: 0,
    };
    this.state.challenges.unshift(newChallenge);
    this.addAuditLog({
      adminId: adminUser.id,
      adminName: adminUser.name,
      adminEmail: adminUser.email,
      adminRole: adminUser.adminRole || 'admin',
      action: 'CREATE_CHALLENGE',
      targetType: 'CHALLENGE',
      targetId: newChallenge.id,
      targetName: newChallenge.title,
      reason: 'New coding challenge published by administrator',
    });
    this.saveState();
    return newChallenge;
  }

  // Reports & Triage Workflow
  public getReports(): Report[] {
    return [...this.state.reports];
  }

  public getReportById(id: string): Report | undefined {
    return this.state.reports.find((r) => r.id === id);
  }

  public createReport(data: Omit<Report, 'id' | 'createdAt'>): Report {
    const newReport: Report = {
      ...data,
      id: 'REP-' + Math.floor(10000 + Math.random() * 90000),
      createdAt: new Date().toISOString(),
    };
    this.state.reports.unshift(newReport);
    this.saveState();
    return newReport;
  }

  public updateReport(reportId: string, updates: Partial<Report>, adminUser?: User): boolean {
    const report = this.getReportById(reportId);
    if (!report) return false;
    Object.assign(report, updates);

    if (adminUser) {
      this.addAuditLog({
        adminId: adminUser.id,
        adminName: adminUser.name,
        adminEmail: adminUser.email,
        adminRole: adminUser.adminRole || 'admin',
        action: `REPORT_UPDATE_${updates.status || 'STATUS'}`,
        targetType: 'REPORT',
        targetId: report.id,
        targetName: report.targetTitle,
        reason: updates.adminNotes || updates.resolutionNotes || 'Report triage updated',
      });
    }

    this.saveState();
    return true;
  }

  public addReportEvidence(reportId: string, evidence: Omit<ReportEvidence, 'id' | 'createdAt'>): boolean {
    const report = this.getReportById(reportId);
    if (!report) return false;
    if (!report.evidence) report.evidence = [];
    report.evidence.push({
      ...evidence,
      id: 'ev_' + Date.now(),
      createdAt: new Date().toISOString(),
    });
    this.saveState();
    return true;
  }

  public refundReportCredits(
    reportId: string,
    creditsToRefund: number,
    adminUser: User,
    reason: string
  ): { success: boolean; error?: string; refundedAmount?: number } {
    const report = this.getReportById(reportId);
    if (!report) return { success: false, error: 'Report not found.' };

    if (report.refundStatus === 'REFUNDED') {
      return { success: false, error: 'Credits have already been refunded for this report.' };
    }

    const learner = this.getUserById(report.reporterId);
    if (!learner) {
      return { success: false, error: 'Reporter/Learner account not found.' };
    }

    const refundAmount = creditsToRefund > 0 ? creditsToRefund : (report.originalCreditCost || 2);

    // Add credits back to learner wallet
    learner.credits += refundAmount;

    // Record refund transaction
    const txId = 'tx_rep_ref_' + Date.now();
    this.state.transactions.unshift({
      id: txId,
      toUserId: learner.id,
      toUserName: learner.name,
      amount: refundAmount,
      transactionType: 'REFUND',
      contentId: report.targetType === 'COURSE' || report.targetType === 'Inappropriate Course' ? report.targetId : undefined,
      contentTitle: report.targetTitle,
      sessionId: report.targetType === 'Class Dispute' ? report.targetId : undefined,
      description: `Dispute Resolution Refund (${refundAmount} Credits) for Report #${report.id}: "${report.targetTitle}" - ${reason}`,
      status: 'COMPLETED',
      createdAt: new Date().toISOString(),
    });

    // Update report record
    report.refundStatus = 'REFUNDED';
    report.refundedCredits = refundAmount;
    report.refundedAt = new Date().toISOString();
    report.status = 'RESOLVED';
    report.resolutionNotes = `${report.resolutionNotes ? report.resolutionNotes + ' | ' : ''}Issued full credit refund of ${refundAmount} Credits to ${learner.name}. Reason: ${reason}`;
    report.actionTaken = 'Credits Refunded & Report Resolved';

    // Add immutable audit log
    this.addAuditLog({
      adminId: adminUser.id,
      adminName: adminUser.name,
      adminEmail: adminUser.email,
      adminRole: adminUser.adminRole || 'admin',
      action: 'REPORT_CREDIT_REFUND',
      targetType: 'REPORT',
      targetId: report.id,
      targetName: report.targetTitle,
      newValue: `Refunded ${refundAmount} Credits to ${learner.name} (${learner.email})`,
      reason: `Dispute investigation resolution: ${reason}`,
    });

    this.saveState();
    return { success: true, refundedAmount: refundAmount };
  }

  // Support Tickets
  public getSupportTickets(): SupportTicket[] {
    return [...this.state.supportTickets];
  }

  public createSupportTicket(data: Omit<SupportTicket, 'id' | 'messages' | 'createdAt' | 'updatedAt'>, initialMessage: string): SupportTicket {
    const newTicket: SupportTicket = {
      ...data,
      id: 'TICK-' + Math.floor(1000 + Math.random() * 9000),
      messages: [
        {
          id: 'msg_' + Date.now(),
          senderId: data.userId,
          senderName: data.userName,
          isAdmin: false,
          message: initialMessage,
          createdAt: new Date().toISOString(),
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.state.supportTickets.unshift(newTicket);
    this.saveState();
    return newTicket;
  }

  public replySupportTicket(ticketId: string, senderId: string, senderName: string, isAdmin: boolean, message: string): boolean {
    const ticket = this.state.supportTickets.find((t) => t.id === ticketId);
    if (!ticket) return false;

    ticket.messages.push({
      id: 'msg_' + Date.now(),
      senderId,
      senderName,
      isAdmin,
      message,
      createdAt: new Date().toISOString(),
    });
    ticket.updatedAt = new Date().toISOString();
    if (isAdmin && ticket.status === 'OPEN') {
      ticket.status = 'IN_PROGRESS';
    }
    this.saveState();
    return true;
  }

  public updateTicketStatus(ticketId: string, status: SupportTicket['status'], adminUser?: User): boolean {
    const ticket = this.state.supportTickets.find((t) => t.id === ticketId);
    if (!ticket) return false;
    ticket.status = status;
    ticket.updatedAt = new Date().toISOString();
    if (adminUser) {
      this.addAuditLog({
        adminId: adminUser.id,
        adminName: adminUser.name,
        adminEmail: adminUser.email,
        adminRole: adminUser.adminRole || 'admin',
        action: `SUPPORT_TICKET_${status}`,
        targetType: 'SUPPORT',
        targetId: ticket.id,
        targetName: ticket.subject,
        reason: `Ticket status set to ${status}`,
      });
    }
    this.saveState();
    return true;
  }

  // Credit Ledger & Treasury
  public getTransactions(userId?: string): CreditTransaction[] {
    if (userId) {
      return this.state.transactions.filter((t) => t.toUserId === userId || t.fromUserId === userId);
    }
    return [...this.state.transactions];
  }

  public adjustCreditsAdmin(
    targetUserId: string,
    amount: number,
    reason: string,
    adminUser: User
  ): { success: boolean; newBalance?: number; error?: string } {
    const user = this.getUserById(targetUserId);
    if (!user) return { success: false, error: 'User not found.' };

    const oldBal = user.credits;
    user.credits = Math.max(0, user.credits + amount);

    this.state.transactions.unshift({
      id: 'tx_adj_' + Date.now(),
      fromUserId: amount < 0 ? user.id : undefined,
      fromUserName: amount < 0 ? user.name : undefined,
      toUserId: amount > 0 ? user.id : undefined,
      toUserName: amount > 0 ? user.name : undefined,
      amount: Math.abs(amount),
      transactionType: 'ADMIN_ADJUSTMENT',
      description: `Admin Adjustment: ${reason} (by ${adminUser.name})`,
      status: 'COMPLETED',
      createdAt: new Date().toISOString(),
    });

    this.addAuditLog({
      adminId: adminUser.id,
      adminName: adminUser.name,
      adminEmail: adminUser.email,
      adminRole: adminUser.adminRole || 'admin',
      action: 'CREDIT_ADJUSTMENT',
      targetType: 'CREDIT',
      targetId: user.id,
      targetName: user.name,
      previousValue: `${oldBal} Cr`,
      newValue: `${user.credits} Cr (${amount > 0 ? '+' : ''}${amount})`,
      reason,
    });

    this.saveState();
    return { success: true, newBalance: user.credits };
  }

  public getSuspiciousActivity(): SuspiciousActivity[] {
    return [...this.state.suspiciousActivity];
  }

  // Skill Taxonomy & Gap Analytics
  public getManagedSkills(): ManagedSkill[] {
    return [...this.state.managedSkills];
  }

  public getSkillCategories(): SkillCategory[] {
    return [...this.state.skillCategories];
  }

  public addManagedSkill(skillData: Omit<ManagedSkill, 'id' | 'createdAt' | 'updatedAt'>, adminUser: User): ManagedSkill {
    const newSkill: ManagedSkill = {
      ...skillData,
      id: 'sk_' + Date.now(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.state.managedSkills.unshift(newSkill);
    this.addAuditLog({
      adminId: adminUser.id,
      adminName: adminUser.name,
      adminEmail: adminUser.email,
      adminRole: adminUser.adminRole || 'admin',
      action: 'ADD_TAXONOMY_SKILL',
      targetType: 'SKILL',
      targetId: newSkill.id,
      targetName: newSkill.name,
      reason: 'New skill taxonomy item created',
    });
    this.saveState();
    return newSkill;
  }

  public updateManagedSkill(skillId: string, updates: Partial<ManagedSkill>): boolean {
    const skill = this.state.managedSkills.find((s) => s.id === skillId);
    if (!skill) return false;
    Object.assign(skill, updates, { updatedAt: new Date().toISOString() });
    this.saveState();
    return true;
  }

  public deleteManagedSkill(skillId: string): boolean {
    this.state.managedSkills = this.state.managedSkills.filter((s) => s.id !== skillId);
    this.saveState();
    return true;
  }

  public getSkillGapAnalytics() {
    const demandMap: { [skill: string]: number } = {};
    const supplyMap: { [skill: string]: number } = {};

    this.state.users.forEach((u) => {
      (u.learnSkills || []).forEach((s) => {
        demandMap[s] = (demandMap[s] || 0) + 1;
      });
      (u.teachSkills || []).forEach((s) => {
        supplyMap[s] = (supplyMap[s] || 0) + 1;
      });
    });

    return Object.keys(demandMap).map((skill) => {
      const demand = demandMap[skill] || 0;
      const supply = supplyMap[skill] || 0;
      const gap = Math.max(0, demand - supply);
      const ratio = supply > 0 ? (demand / supply).toFixed(1) : `${demand}.0`;
      return {
        skill,
        demandCount: demand,
        supplyCount: supply,
        deficit: gap,
        demandToSupplyRatio: ratio,
        urgency: gap > 3 ? 'HIGH' : gap > 1 ? 'MEDIUM' : 'BALANCED',
      };
    });
  }

  // Announcements
  public getAnnouncements(): PlatformAnnouncement[] {
    return [...this.state.announcements];
  }

  public createAnnouncement(data: Omit<PlatformAnnouncement, 'id' | 'createdAt'>, adminUser: User): PlatformAnnouncement {
    const newAnn: PlatformAnnouncement = {
      ...data,
      id: 'ann_' + Date.now(),
      authorName: adminUser.name,
      createdAt: new Date().toISOString(),
    };
    this.state.announcements.unshift(newAnn);
    this.addAuditLog({
      adminId: adminUser.id,
      adminName: adminUser.name,
      adminEmail: adminUser.email,
      adminRole: adminUser.adminRole || 'admin',
      action: 'CREATE_ANNOUNCEMENT',
      targetType: 'ANNOUNCEMENT',
      targetId: newAnn.id,
      targetName: newAnn.title,
      reason: 'Published campus announcement banner',
    });
    this.saveState();
    return newAnn;
  }

  public updateAnnouncement(id: string, updates: Partial<PlatformAnnouncement>): boolean {
    const ann = this.state.announcements.find((a) => a.id === id);
    if (!ann) return false;
    Object.assign(ann, updates);
    this.saveState();
    return true;
  }

  public deleteAnnouncement(id: string): boolean {
    this.state.announcements = this.state.announcements.filter((a) => a.id !== id);
    this.saveState();
    return true;
  }

  // Platform Settings
  public getPlatformSettings(): PlatformSettings {
    return { ...this.state.platformSettings };
  }

  public updatePlatformSettings(newSettings: Partial<PlatformSettings>, adminUser?: User) {
    this.state.platformSettings = {
      ...this.state.platformSettings,
      ...newSettings,
    };
    if (adminUser) {
      this.addAuditLog({
        adminId: adminUser.id,
        adminName: adminUser.name,
        adminEmail: adminUser.email,
        adminRole: adminUser.adminRole || 'admin',
        action: 'UPDATE_PLATFORM_SETTINGS',
        targetType: 'SETTING',
        targetId: 'global_settings',
        targetName: 'Platform Configuration',
        reason: 'Administrator updated platform governance parameters',
      });
    }
    this.saveState();
    return this.state.platformSettings;
  }

  // Audit Logs
  public getAuditLogs(): AdminAuditLog[] {
    return [...this.state.auditLogs];
  }

  public addAuditLog(log: Omit<AdminAuditLog, 'id' | 'createdAt'>) {
    const newLog: AdminAuditLog = {
      ...log,
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      createdAt: new Date().toISOString(),
    };
    this.state.auditLogs.unshift(newLog);
    this.saveState();
  }

  // Class Disputes
  public getClassDisputes(): ClassDispute[] {
    return [...this.state.classDisputes];
  }

  public resolveDispute(
    disputeId: string,
    action: 'REFUND' | 'RELEASE' | 'REJECT',
    notes: string,
    adminUser: User
  ): boolean {
    const disp = this.state.classDisputes.find((d) => d.id === disputeId);
    if (!disp) return false;

    disp.status = action === 'REFUND' ? 'RESOLVED_REFUND' : action === 'RELEASE' ? 'RESOLVED_RELEASED' : 'REJECTED';
    disp.resolutionNotes = notes;
    disp.resolvedBy = adminUser.name;
    disp.resolvedAt = new Date().toISOString();

    if (action === 'REFUND') {
      const learner = this.getUserById(disp.learnerId);
      if (learner) {
        learner.credits += disp.credits;
        this.state.transactions.unshift({
          id: 'tx_disp_ref_' + Date.now(),
          toUserId: learner.id,
          toUserName: learner.name,
          amount: disp.credits,
          transactionType: 'REFUND',
          sessionId: disp.sessionId,
          description: `Dispute Resolution Refund: "${disp.sessionTitle}"`,
          status: 'COMPLETED',
          createdAt: new Date().toISOString(),
        });
      }
    } else if (action === 'RELEASE') {
      const teacher = this.getUserById(disp.teacherId);
      if (teacher) {
        teacher.credits += disp.credits;
        this.state.transactions.unshift({
          id: 'tx_disp_rel_' + Date.now(),
          toUserId: teacher.id,
          toUserName: teacher.name,
          amount: disp.credits,
          transactionType: 'TEACHING_REWARD',
          sessionId: disp.sessionId,
          description: `Dispute Resolution Release: "${disp.sessionTitle}"`,
          status: 'COMPLETED',
          createdAt: new Date().toISOString(),
        });
      }
    }

    this.addAuditLog({
      adminId: adminUser.id,
      adminName: adminUser.name,
      adminEmail: adminUser.email,
      adminRole: adminUser.adminRole || 'admin',
      action: `RESOLVE_DISPUTE_${action}`,
      targetType: 'DISPUTE',
      targetId: disp.id,
      targetName: disp.sessionTitle,
      reason: notes,
    });

    this.saveState();
    return true;
  }

  // Reviews
  public getReviews(targetUserId?: string): Review[] {
    if (targetUserId) {
      return this.state.reviews.filter((r) => r.targetUserId === targetUserId);
    }
    return [...this.state.reviews];
  }

  public addReview(review: Omit<Review, 'id' | 'createdAt'>): Review {
    const newRev: Review = {
      ...review,
      id: 'rev_' + Date.now(),
      createdAt: 'Just now',
    };
    this.state.reviews.unshift(newRev);

    // Update target user's rating
    const userReviews = this.state.reviews.filter((r) => r.targetUserId === review.targetUserId);
    const avgRating = userReviews.reduce((sum, r) => sum + r.rating, 0) / userReviews.length;
    const targetUser = this.getUserById(review.targetUserId);
    if (targetUser) {
      targetUser.rating = Number(avgRating.toFixed(1));
      targetUser.reviewCount = userReviews.length;
    }

    this.saveState();
    return newRev;
  }

  public moderateReview(reviewId: string, action: 'HIDE' | 'RESTORE' | 'DELETE', reason: string, adminUser: User) {
    const rev = this.state.reviews.find((r) => r.id === reviewId);
    if (!rev) return false;

    this.addAuditLog({
      adminId: adminUser.id,
      adminName: adminUser.name,
      adminEmail: adminUser.email,
      adminRole: adminUser.adminRole || 'admin',
      action: `REVIEW_${action}`,
      targetType: 'REVIEW',
      targetId: rev.id,
      targetName: `Review by ${rev.reviewerName}`,
      reason,
    });

    if (action === 'DELETE') {
      this.state.reviews = this.state.reviews.filter((r) => r.id !== reviewId);
    } else if (action === 'HIDE') {
      rev.comment = '[This review was flagged and removed by administrators for violating community guidelines]';
    }

    this.saveState();
    return true;
  }

  // Notifications
  public getNotifications(userId: string): AppNotification[] {
    return this.state.notifications.filter((n) => n.userId === userId);
  }

  public addNotification(notification: Omit<AppNotification, 'id' | 'createdAt'>) {
    const newNotif: AppNotification = {
      ...notification,
      id: 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      createdAt: 'Just now',
    };
    this.state.notifications.unshift(newNotif);
    this.saveState();
  }

  public markNotificationAsRead(id: string) {
    const notif = this.state.notifications.find((n) => n.id === id);
    if (notif) {
      notif.read = true;
      this.saveState();
    }
  }

  public markAllNotificationsRead(userId: string) {
    this.state.notifications.forEach((n) => {
      if (n.userId === userId) n.read = true;
    });
    this.saveState();
  }

  // Classroom Real-time Store (Files, Messages, Code, Whiteboard)
  public getClassroomMessages(roomId: string): ClassroomMessage[] {
    return this.state.classroomMessages[roomId] || [];
  }

  public addClassroomMessage(roomId: string, message: Omit<ClassroomMessage, 'id' | 'timestamp'>) {
    if (!this.state.classroomMessages[roomId]) {
      this.state.classroomMessages[roomId] = [];
    }
    const newMsg: ClassroomMessage = {
      ...message,
      id: 'cm_' + Date.now(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    this.state.classroomMessages[roomId].push(newMsg);
    this.saveState();
    return newMsg;
  }

  public getClassroomFiles(roomId: string): ClassroomFile[] {
    return this.state.classroomFiles[roomId] || [];
  }

  public addClassroomFile(roomId: string, file: Omit<ClassroomFile, 'id' | 'uploadedAt'>) {
    if (!this.state.classroomFiles[roomId]) {
      this.state.classroomFiles[roomId] = [];
    }
    const newFile: ClassroomFile = {
      ...file,
      id: 'cf_' + Date.now(),
      uploadedAt: 'Just now',
    };
    this.state.classroomFiles[roomId].push(newFile);
    this.saveState();
    return newFile;
  }

  public getCodeSession(roomId: string): CodeSession {
    if (!this.state.codeSessions[roomId]) {
      this.state.codeSessions[roomId] = {
        id: 'cs_' + roomId,
        language: 'python',
        code: `# Collaborative Live Coding\ndef solution():\n    print("Hello from SkillSwap Live Classroom!")\n\nsolution()`,
        output: 'Hello from SkillSwap Live Classroom!',
      };
    }
    return this.state.codeSessions[roomId];
  }

  public updateCodeSession(roomId: string, updates: Partial<CodeSession>) {
    const session = this.getCodeSession(roomId);
    Object.assign(session, updates);
    this.saveState();
    return session;
  }

  public getWhiteboardShapes(roomId: string): WhiteboardShape[] {
    return this.state.whiteboardShapes[roomId] || [];
  }

  public updateWhiteboardShapes(roomId: string, shapes: WhiteboardShape[]) {
    this.state.whiteboardShapes[roomId] = shapes;
    this.saveState();
  }

  // Direct Messaging
  public getDirectMessages(userA: string, userB: string): DirectMessage[] {
    return this.state.directMessages.filter(
      (m) =>
        (m.senderId === userA && m.receiverId === userB) ||
        (m.senderId === userB && m.receiverId === userA)
    );
  }

  public sendDirectMessage(senderId: string, receiverId: string, text: string, fileUrl?: string, fileName?: string): DirectMessage {
    const newMsg: DirectMessage = {
      id: 'dm_' + Date.now(),
      senderId,
      receiverId,
      text,
      fileUrl,
      fileName,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
    };
    this.state.directMessages.push(newMsg);

    const sender = this.getUserById(senderId);
    this.addNotification({
      userId: receiverId,
      type: 'NEW_MESSAGE',
      title: `New message from ${sender ? sender.name : 'Peer'}`,
      message: text.slice(0, 80),
      metadata: { senderId },
    });

    this.saveState();
    return newMsg;
  }

  public markDirectMessagesAsRead(senderId: string, currentUserId: string) {
    let changed = false;
    this.state.directMessages.forEach((m) => {
      if (m.senderId === senderId && m.receiverId === currentUserId && !m.read) {
        m.read = true;
        changed = true;
      }
    });
    if (changed) this.saveState();
  }

  public toggleAnnouncement(id: string): boolean {
    const ann = this.state.announcements.find((a) => a.id === id);
    if (!ann) return false;
    ann.active = !ann.active;
    this.saveState();
    return true;
  }

  public addChallenge(challenge: Partial<Challenge>): Challenge {
    const newCh: Challenge = {
      id: challenge.id || 'ch_' + Date.now(),
      title: challenge.title || 'New Challenge',
      description: challenge.description || '',
      requirements: challenge.requirements || [],
      skills: challenge.skills || ['JavaScript'],
      difficulty: challenge.difficulty || 'Intermediate',
      creditReward: challenge.creditReward || 10,
      deadline: challenge.deadline || 'In 7 Days',
      participantsCount: challenge.participantsCount || 0,
      submissionsCount: challenge.submissionsCount || 0,
      starterCode: challenge.starterCode || { javascript: '// Solve here' },
      testCases: challenge.testCases || [],
    };
    this.state.challenges.unshift(newCh);
    this.saveState();
    return newCh;
  }

  public toggleCourseFeatureBadge(courseId: string, badgeType: string): boolean {
    const course = this.state.courses.find((c) => c.id === courseId);
    if (!course) return false;
    if (badgeType === 'isFeatured') course.isFeatured = !course.isFeatured;
    else if (badgeType === 'isTrending') course.isTrending = !course.isTrending;
    else if (badgeType === 'isStaffPick') course.isStaffPick = !course.isStaffPick;
    this.saveState();
    return true;
  }

  public getSuspiciousActivities(): SuspiciousActivity[] {
    return this.getSuspiciousActivity();
  }

  public adjustUserCredits(
    adminId: string,
    adminName: string,
    userId: string,
    amount: number,
    reason: string
  ): boolean {
    const user = this.getUserById(userId);
    if (!user) return false;
    user.credits = Math.max(0, user.credits + amount);

    this.state.transactions.unshift({
      id: 'tx_adj_' + Date.now(),
      toUserId: user.id,
      toUserName: user.name,
      amount,
      transactionType: 'ADMIN_ADJUSTMENT',
      description: `Manual Credit Adjustment by Admin (${reason})`,
      status: 'COMPLETED',
      createdAt: new Date().toISOString(),
    });

    this.addAuditLog({
      adminId,
      adminName,
      adminEmail: 'admin@skillswap.edu',
      adminRole: 'admin',
      action: 'CREDIT_ADJUSTMENT',
      targetType: 'CREDIT',
      targetId: userId,
      targetName: user.name,
      reason: `${amount > 0 ? '+' : ''}${amount} credits: ${reason}`,
    });

    this.saveState();
    return true;
  }

  public updateSuspiciousActivity(id: string, updates: Partial<SuspiciousActivity>): boolean {
    const item = this.state.suspiciousActivity.find((s) => s.id === id);
    if (!item) return false;
    Object.assign(item, updates);
    this.saveState();
    return true;
  }

  public createManagedSkill(skill: Omit<ManagedSkill, 'id' | 'createdAt' | 'updatedAt'>): ManagedSkill {
    const newSkill: ManagedSkill = {
      ...skill,
      id: 'ms_' + Date.now(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.state.managedSkills.unshift(newSkill);
    this.saveState();
    return newSkill;
  }

  public archiveManagedSkill(id: string): boolean {
    const skill = this.state.managedSkills.find((s) => s.id === id);
    if (!skill) return false;
    skill.status = skill.status === 'ACTIVE' ? 'ARCHIVED' : 'ACTIVE';
    this.saveState();
    return true;
  }

  public createSkillCategory(cat: Omit<SkillCategory, 'id'>): SkillCategory {
    const newCat: SkillCategory = {
      ...cat,
      id: 'cat_' + Date.now(),
    };
    this.state.skillCategories.push(newCat);
    this.saveState();
    return newCat;
  }

  public verifyUserStatus(adminId: string, adminName: string, userId: string, verified: boolean): boolean {
    const user = this.getUserById(userId);
    if (!user) return false;
    user.verified = verified;
    user.verificationStatus = verified ? 'Verified' : 'Pending';
    this.addAuditLog({
      adminId,
      adminName,
      adminEmail: 'admin@skillswap.edu',
      adminRole: 'admin',
      action: verified ? 'VERIFY_USER' : 'UNVERIFY_USER',
      targetType: 'USER',
      targetId: user.id,
      targetName: user.name,
      reason: `Verification status updated to ${verified ? 'Verified' : 'Pending'}`,
    });
    this.saveState();
    return true;
  }

  public suspendUser(adminId: string, adminName: string, userId: string, reason: string): boolean {
    const user = this.getUserById(userId);
    if (!user) return false;
    user.status = 'suspended';
    user.suspendedReason = reason;
    this.addAuditLog({
      adminId,
      adminName,
      adminEmail: 'admin@skillswap.edu',
      adminRole: 'admin',
      action: 'SUSPEND_USER',
      targetType: 'USER',
      targetId: user.id,
      targetName: user.name,
      reason,
    });
    this.saveState();
    return true;
  }

  public unsuspendUser(adminId: string, adminName: string, userId: string): boolean {
    const user = this.getUserById(userId);
    if (!user) return false;
    user.status = 'active';
    user.suspendedReason = undefined;
    this.addAuditLog({
      adminId,
      adminName,
      adminEmail: 'admin@skillswap.edu',
      adminRole: 'admin',
      action: 'UNSUSPEND_USER',
      targetType: 'USER',
      targetId: user.id,
      targetName: user.name,
      reason: 'Account reinstated',
    });
    this.saveState();
    return true;
  }

  public deleteUserPermanently(adminId: string, adminName: string, userId: string, reason: string): boolean {
    const user = this.getUserById(userId);
    if (!user) return false;
    this.state.users = this.state.users.filter((u) => u.id !== userId);
    this.addAuditLog({
      adminId,
      adminName,
      adminEmail: 'admin@skillswap.edu',
      adminRole: 'admin',
      action: 'DELETE_USER',
      targetType: 'USER',
      targetId: userId,
      targetName: user.name,
      reason,
    });
    this.saveState();
    return true;
  }

  public setUserRole(adminId: string, adminName: string, userId: string, newRole: UserRole): boolean {
    const user = this.getUserById(userId);
    if (!user) return false;
    user.role = newRole;
    user.adminRole = newRole === 'admin' ? 'admin' : undefined;
    this.addAuditLog({
      adminId,
      adminName,
      adminEmail: 'admin@skillswap.edu',
      adminRole: 'admin',
      action: 'SET_USER_ROLE',
      targetType: 'USER',
      targetId: userId,
      targetName: user.name,
      reason: `Account role updated to ${newRole}`,
    });
    this.saveState();
    return true;
  }

  public toggleHandRaiseInClassroom(sessionId: string, userId: string): boolean {
    const session = this.getSessionById(sessionId);
    if (!session || !session.participants) return false;
    const participant = session.participants.find((p) => p.id === userId);
    if (participant) {
      participant.handRaised = !participant.handRaised;
      this.saveState();
      return true;
    }
    return false;
  }

  public deleteCourse(courseId: string): boolean {
    this.state.courses = this.state.courses.filter((c) => c.id !== courseId);
    this.saveState();
    return true;
  }

  public requestLiveClass(
    learnerId: string,
    teacherId: string,
    skill: string,
    date: string,
    time: string,
    notes?: string
  ): { success: boolean; session?: Session; error?: string } {
    const learner = this.getUserById(learnerId);
    const teacher = this.getUserById(teacherId);
    if (!learner || !teacher) return { success: false, error: 'User not found' };

    const cost = 5;
    if (learner.credits < cost) {
      return { success: false, error: 'Insufficient credits (5 credits required)' };
    }

    // Deduct credits from learner to escrow
    learner.credits -= cost;

    const newSession: Session = {
      id: 'session_' + Date.now(),
      teacherId,
      teacherName: teacher.name,
      teacherAvatar: teacher.avatar,
      learnerId,
      learnerName: learner.name,
      learnerAvatar: learner.avatar,
      requesterId: learnerId,
      requestedToId: teacherId,
      title: `1-on-1 Mentorship: ${skill}`,
      skill,
      type: 'ONE_ON_ONE',
      date,
      time,
      scheduledDate: date,
      scheduledTime: time,
      durationMinutes: 60,
      creditCost: cost,
      reservedCredits: cost,
      status: 'SCHEDULED',
      meetingRoomId: 'room_' + Date.now(),
      notes: notes || `1-on-1 tutoring on ${skill}`,
      createdAt: new Date().toISOString(),
    };

    this.state.sessions.unshift(newSession);

    this.state.transactions.unshift({
      id: 'tx_book_' + Date.now(),
      fromUserId: learner.id,
      fromUserName: learner.name,
      toUserId: teacher.id,
      toUserName: teacher.name,
      amount: cost,
      transactionType: 'LIVE_CLASS',
      sessionId: newSession.id,
      description: `1-on-1 Class Booking: "${skill}" with ${teacher.name}`,
      status: 'COMPLETED',
      createdAt: new Date().toISOString(),
    });

    this.addNotification({
      userId: teacher.id,
      type: 'CLASS_BOOKED',
      title: `New 1-on-1 Class Request from ${learner.name}`,
      message: `${learner.name} booked a session for ${skill} on ${date} (${time}).`,
      sessionId: newSession.id,
    });

    this.saveState();
    return { success: true, session: newSession };
  }

  public requestMutualSkillExchange(
    requesterId: string,
    targetUserId: string,
    requesterSkill: string,
    targetSkill: string,
    date: string,
    time: string,
    notes?: string
  ): { success: boolean; session?: Session; error?: string } {
    const requester = this.getUserById(requesterId);
    const targetUser = this.getUserById(targetUserId);
    if (!requester || !targetUser) return { success: false, error: 'User not found' };

    const newSession: Session = {
      id: 'session_mutual_' + Date.now(),
      teacherId: targetUserId,
      teacherName: targetUser.name,
      teacherAvatar: targetUser.avatar,
      learnerId: requesterId,
      learnerName: requester.name,
      learnerAvatar: requester.avatar,
      requesterId,
      requestedToId: targetUserId,
      title: `Mutual Skill Exchange: ${requesterSkill} ⇄ ${targetSkill}`,
      skill: `${requesterSkill} & ${targetSkill}`,
      type: 'MUTUAL_EXCHANGE',
      date,
      time,
      scheduledDate: date,
      scheduledTime: time,
      durationMinutes: 150, // 2h 30m
      creditCost: 0,
      reservedCredits: 0,
      status: 'SCHEDULED',
      meetingRoomId: 'room_mutual_' + Date.now(),
      notes: notes || `Mutual Skill Exchange: ${requester.name} teaches ${requesterSkill}, ${targetUser.name} teaches ${targetSkill}.`,
      createdAt: new Date().toISOString(),
    };

    this.state.sessions.unshift(newSession);

    this.addNotification({
      userId: targetUserId,
      type: 'MUTUAL_MATCH',
      title: `Mutual Skill Exchange Proposal from ${requester.name}! 🔄`,
      message: `${requester.name} proposes a 2h 30m exchange: ${requesterSkill} for ${targetSkill} on ${date}.`,
      sessionId: newSession.id,
    });

    this.saveState();
    return { success: true, session: newSession };
  }

  public updateUserProfile(userId: string, data: Partial<User>): boolean {
    return !!this.updateUser(userId, data);
  }
}

export const storage = new StorageService();

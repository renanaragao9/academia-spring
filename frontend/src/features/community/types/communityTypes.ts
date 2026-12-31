export interface CommunityAuthor {
  studentId: number | null;
  name: string | null;
  imagePath: string | null;
  staff: boolean;
}

export interface CommunityPost {
  id: number;
  content: string;
  imagePath: string | null;
  createdAt: string;
  author: CommunityAuthor;
  likes: number;
  comments: number;
  liked: boolean;
  mine: boolean;
}

export interface CommunityFeedPage {
  posts: CommunityPost[];
  nextBefore: number | null;
}

export interface CommunityComment {
  id: number;
  content: string;
  createdAt: string;
  author: CommunityAuthor;
  mine: boolean;
}

export interface CommunityPerson {
  student: CommunityAuthor;
  date: string;
}

export interface CommunityNotice {
  id: number;
  content: string;
  imagePath: string | null;
  createdAt: string;
}

export interface CommunityHighlights {
  birthdays: CommunityPerson[];
  veterans: CommunityPerson[];
  newcomers: CommunityPerson[];
  notices: CommunityNotice[];
}

export interface CommunityCompany {
  name: string;
  imagePath: string | null;
}

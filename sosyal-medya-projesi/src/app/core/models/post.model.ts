export interface Comment {
  id: string;
  authorUsername: string;
  authorProfileImage?: string; // Avatar URL
  authorFullName?: string;
  content: string;
  date: Date;
  likes: string[]; // Beğenenler
  isEdited?: boolean;
  editedDate?: Date;
}

export interface Post {
  id: string;
  authorUsername: string;
  authorProfileImage?: string; // Avatar URL
  authorFullName?: string;
  content: string;
  imageUrl?: string; // Resim opsiyonel
  isEdited?: boolean;
  editedDate?: Date;
  likes: string[];   // Beğenenlerin username listesi
  comments: Comment[];
  creationDate: Date;
}

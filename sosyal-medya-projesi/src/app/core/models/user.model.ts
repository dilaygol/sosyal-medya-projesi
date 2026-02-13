import { core } from "@angular/compiler";

export interface User {
  id: string;
  username: string;
  email: string;
  password: string; // Gerçek dünyada asla plain-text saklanmaz ama bu proje için ok.
  bio?: string;
  profilePhotoUrl?: string;
  creationDate: Date;
  fullName?: string;
  profileImage?: string; // Avatar URL
  bannerImage?: string;  // Arka plan banner URL
  followers: string[];   // Beni takip edenlerin username listesi
  following: string[];   // Benim takip ettiklerim username listesi
}
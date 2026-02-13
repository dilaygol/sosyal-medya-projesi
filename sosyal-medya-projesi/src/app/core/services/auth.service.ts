import { Injectable } from '@angular/core';
import { User } from '../models/user.model';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private usersKey = 'nexus_users';
  private currentUserKey = 'nexus_current_user';

  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser$: Observable<User | null>;

  constructor(private router: Router) {
    this.currentUserSubject = new BehaviorSubject<User | null>(this.getCurrentUser());
    this.currentUser$ = this.currentUserSubject.asObservable();
  }
  // Kullanıcıyı Username ile Bul (Profil sayfası için)
  getUserByUsername(username: string): User | undefined {
    const users = this.getUsers();
    return users.find(u => u.username === username);
  }

  // Takip Et / Takipten Çık
  toggleFollow(targetUsername: string): void {
    const currentUser = this.getCurrentUser();
    if (!currentUser || currentUser.username === targetUsername) return;

    const users = this.getUsers();

    // 1. İşlem yapan kullanıcıyı bul ve güncelle
    const senderIdx = users.findIndex(u => u.username === currentUser.username);
    // 2. Takip edilecek kullanıcıyı bul ve güncelle
    const targetIdx = users.findIndex(u => u.username === targetUsername);

    if (senderIdx !== -1 && targetIdx !== -1) {
      const sender = users[senderIdx];
      const target = users[targetIdx];

      // Array'leri başlat (eğer undefined ise)
      if (!sender.following) sender.following = [];
      if (!target.followers) target.followers = [];

      const isFollowing = sender.following.includes(targetUsername);

      if (isFollowing) {
        // Takipten Çık (Unfollow)
        sender.following = sender.following.filter(u => u !== targetUsername);
        target.followers = target.followers.filter(u => u !== currentUser.username);
      } else {
        // Takip Et (Follow)
        sender.following.push(targetUsername);
        target.followers.push(currentUser.username);
      }

      // Güncellenmiş listeyi kaydet
      users[senderIdx] = sender;
      users[targetIdx] = target;
      localStorage.setItem('nexus_users', JSON.stringify(users));

      // Session'daki aktif kullanıcıyı da güncelle
      localStorage.setItem('nexus_current_user', JSON.stringify(sender));
      this.currentUserSubject.next(sender);
    }
  }

  // Profil bilgilerini güncelle (Bio, Fotoğraf vb.)
  updateProfile(updatedUser: User): void {
    const users = this.getUsers();
    const index = users.findIndex(u => u.username === updatedUser.username);
    if (index !== -1) {
      users[index] = updatedUser;
      localStorage.setItem('nexus_users', JSON.stringify(users));
      localStorage.setItem('nexus_current_user', JSON.stringify(updatedUser));
      this.currentUserSubject.next(updatedUser);
    }
  }
  // Tüm kullanıcıları getir
  getUsers(): User[] {
    const users = localStorage.getItem(this.usersKey);
    return users ? JSON.parse(users) : [];
  }

  // Kullanıcı Kaydı
  register(user: User): boolean {
    const users = this.getUsers();

    // Username veya Email kontrolü
    const isExists = users.some(u => u.username === user.username || u.email === user.email);
    if (isExists) return false;

    users.push(user);
    localStorage.setItem(this.usersKey, JSON.stringify(users));
    return true;
  }

  // Giriş Yapma
  login(username: string, password: string): boolean {
    const users = this.getUsers();
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
      localStorage.setItem(this.currentUserKey, JSON.stringify(user));
      this.currentUserSubject.next(user);
      return true;
    }
    return false;
  }

  // Oturum Kontrolü
  isLoggedIn(): boolean {
    return !!localStorage.getItem(this.currentUserKey);
  }

  logout() {
    localStorage.removeItem(this.currentUserKey);
    this.currentUserSubject.next(null);
    this.router.navigate(['/auth/login']);
  }

  getCurrentUser(): any {
    const userJson = localStorage.getItem(this.currentUserKey);
    return userJson ? JSON.parse(userJson) : null;
  }
}
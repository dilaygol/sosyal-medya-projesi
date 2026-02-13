import { Injectable } from '@angular/core';
import { Post, Comment } from '../models/post.model';
import { BehaviorSubject, Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class PostService {
  private postsKey = 'nexus_posts';
  private postsSubject = new BehaviorSubject<Post[]>([]);
  public posts$ = this.postsSubject.asObservable();

  constructor(private authService: AuthService) {
    this.loadInitialPosts();
  }

  private loadInitialPosts() {
    const postsJson = localStorage.getItem(this.postsKey);
    const posts = postsJson ? JSON.parse(postsJson) : [];
    const users = this.authService.getUsers();

    const parsedPosts = posts.map((p: any) => {
      const author = users.find(u => u.username === p.authorUsername);
      return {
        ...p,
        authorProfileImage: author?.profilePhotoUrl || author?.profileImage,
        authorFullName: author?.fullName,
        creationDate: new Date(p.creationDate),
        comments: p.comments.map((c: any) => {
          const commentAuthor = users.find((u: any) => u.username === c.authorUsername);
          return {
            ...c,
            authorProfileImage: commentAuthor?.profilePhotoUrl || commentAuthor?.profileImage,
            authorFullName: commentAuthor?.fullName,
            date: new Date(c.date)
          };
        })
      };
    }).sort((a: any, b: any) => b.creationDate.getTime() - a.creationDate.getTime());

    this.postsSubject.next(parsedPosts);
  }

  // Get current value synchronously
  getPosts(): Post[] {
    return this.postsSubject.value;
  }

  // Postları Kaydet ve Subject'i Güncelle
  savePosts(posts: Post[]) {
    localStorage.setItem(this.postsKey, JSON.stringify(posts));
    this.postsSubject.next(posts);
  }

  // Yeni Post Ekle
  addPost(post: Post): void {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      post.authorProfileImage = currentUser.profilePhotoUrl || currentUser.profileImage;
      post.authorFullName = currentUser.fullName;
    }
    const posts = this.getPosts();
    posts.unshift(post);
    this.savePosts(posts);
  }

  // Beğeni İşlemi
  toggleLike(postId: string, username: string): void {
    const posts = this.getPosts();
    const post = posts.find(p => p.id === postId);

    if (post) {
      const index = post.likes.indexOf(username);
      if (index === -1) {
        post.likes.push(username);
      } else {
        post.likes.splice(index, 1);
      }
      this.savePosts(posts);
    }
  }

  // Yorum Beğeni İşlemi
  toggleCommentLike(postId: string, commentId: string, username: string): void {
    const posts = this.getPosts();
    const post = posts.find(p => p.id === postId);
    if (post) {
      const comment = post.comments.find((c: any) => c.id === commentId);
      if (comment) {
        if (!comment.likes) comment.likes = [];
        const index = comment.likes.indexOf(username);
        if (index === -1) {
          comment.likes.push(username);
        } else {
          comment.likes.splice(index, 1);
        }
        this.savePosts(posts);
      }
    }
  }

  // Yorum Silme
  deleteComment(postId: string, commentId: string): void {
    const posts = this.getPosts();
    const post = posts.find(p => p.id === postId);
    if (post) {
      post.comments = post.comments.filter(c => c.id !== commentId);
      this.savePosts(posts);
    }
  }

  // Yorum Ekleme
  addComment(postId: string, comment: Comment): void {
    const posts = this.getPosts();
    const post = posts.find(p => p.id === postId);
    if (post) {
      const currentUser = this.authService.getCurrentUser();
      if (currentUser) {
        comment.authorProfileImage = currentUser.profilePhotoUrl || currentUser.profileImage;
        comment.authorFullName = currentUser.fullName;
      }
      post.comments.push(comment);
      this.savePosts(posts);
    }
  }

  deletePost(postId: string) {
    let posts = this.getPosts();
    posts = posts.filter(p => p.id !== postId); // ID'si eşleşmeyeni tut (eşleşeni sil)
    this.savePosts(posts);
  }

  // Post Güncelleme (İçerik ve Görsel)
  updatePost(postId: string, newContent: string, newImageUrl?: string) {
    const posts = this.getPosts();
    const post = posts.find(p => p.id === postId);
    if (post) {
      post.content = newContent;
      if (newImageUrl !== undefined) {
        post.imageUrl = newImageUrl;
      }
      post.isEdited = true;
      post.editedDate = new Date();
      this.savePosts(posts);
    }
  }

  // Yorum Güncelleme
  updateComment(postId: string, commentId: string, newContent: string) {
    const posts = this.getPosts();
    const post = posts.find(p => p.id === postId);
    if (post) {
      const comment = post.comments.find((c: any) => c.id === commentId);
      if (comment) {
        comment.content = newContent;
        comment.isEdited = true;
        comment.editedDate = new Date();
        this.savePosts(posts);
      }
    }
  }

  // Kullanıcının beğendiği postları getir
  getPostsLikedByUser(username: string): Post[] {
    const posts = this.getPosts();
    return posts.filter(post => post.likes && post.likes.includes(username));
  }
}
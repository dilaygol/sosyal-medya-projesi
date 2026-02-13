import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';
import { ConfirmationModalComponent } from '../../shared/components/confirmation-modal/confirmation-modal.component';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { PostDetailComponent } from '../../shared/components/post-detail/post-detail.component';
import { CreatePostComponent } from '../../shared/components/create-post/create-post.component';
import { UserSearchComponent } from '../../shared/components/user-search/user-search.component';
import { PostService } from '../../core/services/post.service';
import { AuthService } from '../../core/services/auth.service';
import { Post, Comment } from '../../core/models/post.model';

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [CommonModule, NavbarComponent, SidebarComponent, PostDetailComponent, ConfirmationModalComponent, CreatePostComponent, UserSearchComponent, ReactiveFormsModule, FormsModule, DatePipe, RouterModule, TimeAgoPipe],
  templateUrl: './feed.component.html',
  styleUrl: './feed.component.scss'
})
export class FeedComponent implements OnInit {
  postService = inject(PostService);
  authService = inject(AuthService);
  fb = inject(FormBuilder);

  posts: Post[] = [];
  allPosts: Post[] = [];
  displayedPosts: Post[] = [];
  activeTab: 'foryou' | 'following' = 'foryou';

  // Pagination
  pageSize = 5;
  currentPage = 1;

  // Post Detay Modal Durumu
  selectedPost: Post | null = null;

  currentUser = this.authService.getCurrentUser();
  activeCommentPostId: string | null = null;
  openMenuId: string | null = null;
  editingPostId: string | null = null;
  editContent: string = '';
  deletePostId: string | null = null;

  commentForm: FormGroup = this.fb.group({
    text: ['', Validators.required]
  });

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });

    // Reactive Post Update
    this.postService.posts$.subscribe(posts => {
      this.allPosts = posts;
      this.currentPage = 1; // Reset to first page when posts change
      this.filterPosts();
    });
  }

  // Not needed anymore, handled by subscription
  // loadPosts() { ... }

  setActiveTab(tab: 'foryou' | 'following') {
    this.activeTab = tab;
    this.currentPage = 1; // Reset pagination when switching tabs
    this.filterPosts();
  }

  filterPosts() {
    if (this.activeTab === 'foryou') {
      this.posts = [...this.allPosts];
    } else {
      const following = this.currentUser?.following || [];
      this.posts = this.allPosts
        .filter(p => following.includes(p.authorUsername));
    }
    this.updateDisplayedPosts();
  }

  updateDisplayedPosts() {
    const endIndex = this.currentPage * this.pageSize;
    this.displayedPosts = this.posts.slice(0, endIndex);
  }

  loadMore() {
    this.currentPage++;
    this.updateDisplayedPosts();
  }

  hasMorePosts(): boolean {
    return this.displayedPosts.length < this.posts.length;
  }

  // MODAL LOGIC
  openPostDetail(post: Post) {
    this.selectedPost = post;
  }

  closePostDetail() {
    this.selectedPost = null;
    this.currentUser = this.authService.getCurrentUser(); // Refresh user state from storage
    // No need to call loadPosts, subscription handles it
  }

  onLike(postId: string) {
    if (this.currentUser) {
      this.postService.toggleLike(postId, this.currentUser.username);
    }
  }

  toggleCommentSection(postId: string) {
    if (this.activeCommentPostId === postId) {
      this.activeCommentPostId = null;
    } else {
      this.activeCommentPostId = postId;
      this.commentForm.reset();
    }
  }

  onSubmitComment(postId: string) {
    if (this.commentForm.valid && this.currentUser) {
      const newComment: Comment = {
        id: crypto.randomUUID(),
        authorUsername: this.currentUser.username,
        content: this.commentForm.value.text,
        date: new Date(),
        likes: []
      };
      this.postService.addComment(postId, newComment);
      this.commentForm.reset();
    }
  }

  isLikedByMe(post: Post): boolean {
    return this.currentUser ? post.likes.includes(this.currentUser.username) : false;
  }

  isFollowing(username: string): boolean {
    return this.currentUser?.following?.includes(username) || false;
  }

  onToggleFollow(username: string, event: Event) {
    event.stopPropagation();
    if (this.currentUser) {
      this.authService.toggleFollow(username);
      this.currentUser = this.authService.getCurrentUser();
      if (this.activeTab === 'following') {
        // Filter will be re-run on next post update, or we can manually trigger if needed immediately
        // But authService doesn't trigger postService update directly.
        // We might want to just re-filter posts here to be safe visually
        this.filterPosts();
      }
    }
  }

  toggleMenu(postId: string, event: Event) {
    event.stopPropagation();
    if (this.openMenuId === postId) {
      this.openMenuId = null;
    } else {
      this.openMenuId = postId;
    }
  }

  requestDeletePost(postId: string) {
    this.deletePostId = postId;
    this.openMenuId = null;
  }

  confirmDelete() {
    if (this.deletePostId) {
      this.postService.deletePost(this.deletePostId);
      this.deletePostId = null;
    }
  }

  cancelDelete() {
    this.deletePostId = null;
  }

  editImageUrl: string | null = null;

  onStartEdit(post: any) {
    this.editingPostId = post.id;
    this.editContent = post.content;
    this.editImageUrl = post.imageUrl || '';
    this.openMenuId = null;
  }

  onSaveEdit() {
    if (this.editingPostId && this.editContent.trim()) {
      this.postService.updatePost(this.editingPostId, this.editContent, this.editImageUrl || '');
      this.editingPostId = null;
      this.editImageUrl = null;
    }
  }

  onCancelEdit() {
    this.editingPostId = null;
    this.editImageUrl = null;
  }

  removeEditImage() {
    this.editImageUrl = '';
  }

  closeMenu() {
    this.openMenuId = null;
  }
}

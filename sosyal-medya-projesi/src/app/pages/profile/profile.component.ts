import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router'; // Router eklendi
import { FormBuilder, FormGroup, ReactiveFormsModule, FormsModule, Validators } from '@angular/forms';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { PostDetailComponent } from '../../shared/components/post-detail/post-detail.component'; // Detay modalı için
import { ConfirmationModalComponent } from '../../shared/components/confirmation-modal/confirmation-modal.component';
import { UserSearchComponent } from '../../shared/components/user-search/user-search.component';
import { FollowersListComponent } from '../../shared/components/followers-list/followers-list.component';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';
import { AuthService } from '../../core/services/auth.service';
import { PostService } from '../../core/services/post.service';
import { User } from '../../core/models/user.model';
import { Post } from '../../core/models/post.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, NavbarComponent, SidebarComponent, RouterModule, ReactiveFormsModule, FormsModule, PostDetailComponent, ConfirmationModalComponent, UserSearchComponent, TimeAgoPipe, FollowersListComponent],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit {
  route = inject(ActivatedRoute);
  router = inject(Router);
  authService = inject(AuthService);
  postService = inject(PostService);
  fb = inject(FormBuilder);

  profileUser: User | undefined;
  currentUser = this.authService.getCurrentUser();

  userPosts: Post[] = [];
  likedPosts: Post[] = [];
  displayedUserPosts: Post[] = [];
  displayedLikedPosts: Post[] = [];

  activeTab: 'posts' | 'likes' | 'media' = 'posts';

  // Pagination
  pageSize = 5;
  postsCurrentPage = 1;
  likesCurrentPage = 1;
  isOwnProfile: boolean = false;
  isFollowing: boolean = false;

  // Edit Profile Modal
  editProfileModalOpen: boolean = false;
  editProfileForm: FormGroup = this.fb.group({
    fullName: ['', [Validators.required, Validators.maxLength(25)]],
    bio: [''],
    profilePhotoUrl: [''],
    bannerImage: ['']
  });

  // Post Detail Modal
  selectedPost: Post | null = null; // Detay için seçilen post

  // Menu State
  openMenuId: string | null = null;
  deletePostId: string | null = null;

  // Edit State
  editingPostId: string | null = null;
  editContent: string = '';
  editImageUrl: string | null = null;

  // Followers/Following Modal
  showFollowersList: boolean = false;
  followersListType: 'followers' | 'following' = 'followers';

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const username = params.get('username');
      if (username) {
        this.loadProfile(username);
      }
    });
  }

  loadProfile(username: string) {
    this.profileUser = this.authService.getUserByUsername(username);
    this.currentUser = this.authService.getCurrentUser();

    if (this.profileUser) {
      this.isOwnProfile = this.currentUser?.username === this.profileUser.username;
      this.isFollowing = this.currentUser?.following?.includes(this.profileUser.username) || false;

      this.loadUserPosts(username);
      this.likedPosts = this.postService.getPostsLikedByUser(username);
      this.likesCurrentPage = 1;
      this.updateDisplayedPosts();
    }
  }

  loadUserPosts(username: string) {
    const allPosts = this.postService.getPosts();
    this.userPosts = allPosts.filter(p => p.authorUsername === username);
    this.postsCurrentPage = 1;
    this.updateDisplayedPosts();
  }


  setActiveTab(tab: 'posts' | 'likes' | 'media') {
    this.activeTab = tab;
    // Reset pagination when switching tabs
    this.postsCurrentPage = 1;
    this.likesCurrentPage = 1;
    this.updateDisplayedPosts();
  }

  get displayedPosts(): Post[] {
    if (this.activeTab === 'posts') return this.displayedUserPosts;
    if (this.activeTab === 'likes') return this.displayedLikedPosts;
    return []; // Media tabı şimdilik boş veya userPosts içindeki resimliler filtrelenebilir
  }

  updateDisplayedPosts() {
    const postsEndIndex = this.postsCurrentPage * this.pageSize;
    this.displayedUserPosts = this.userPosts.slice(0, postsEndIndex);

    const likesEndIndex = this.likesCurrentPage * this.pageSize;
    this.displayedLikedPosts = this.likedPosts.slice(0, likesEndIndex);
  }

  loadMore() {
    if (this.activeTab === 'posts') {
      this.postsCurrentPage++;
    } else if (this.activeTab === 'likes') {
      this.likesCurrentPage++;
    }
    this.updateDisplayedPosts();
  }

  hasMorePosts(): boolean {
    if (this.activeTab === 'posts') {
      return this.displayedUserPosts.length < this.userPosts.length;
    } else if (this.activeTab === 'likes') {
      return this.displayedLikedPosts.length < this.likedPosts.length;
    }
    return false;
  }

  onFollowToggle() {
    if (this.profileUser && this.currentUser) {
      this.authService.toggleFollow(this.profileUser.username);
      this.loadProfile(this.profileUser.username);
    } else {
      this.router.navigate(['/auth/login']);
    }
  }

  // Edit Profile Methods
  openEditModal() {
    if (this.profileUser) {
      this.editProfileForm.patchValue({
        fullName: this.profileUser.fullName || this.profileUser.username,
        bio: this.profileUser.bio || '',
        profilePhotoUrl: this.profileUser.profilePhotoUrl || '',
        bannerImage: this.profileUser.bannerImage || ''
      });
      this.editProfileModalOpen = true;
    }
  }

  closeEditModal() {
    this.editProfileModalOpen = false;
  }

  saveProfile() {
    if (this.editProfileForm.valid && this.profileUser) {
      const updatedUser: User = {
        ...this.profileUser,
        fullName: this.editProfileForm.value.fullName,
        bio: this.editProfileForm.value.bio,
        profilePhotoUrl: this.editProfileForm.value.profilePhotoUrl,
        bannerImage: this.editProfileForm.value.bannerImage
      };

      this.authService.updateProfile(updatedUser);
      this.loadProfile(updatedUser.username); // UI'ı güncelle
      this.closeEditModal();
    }
  }

  removeProfilePhoto() {
    this.editProfileForm.get('profilePhotoUrl')?.setValue('');
  }

  removeBannerImage() {
    this.editProfileForm.get('bannerImage')?.setValue('');
  }

  isLikedByMe(post: Post): boolean {
    return this.currentUser ? post.likes.includes(this.currentUser.username) : false;
  }

  onLike(postId: string) {
    if (this.currentUser) {
      this.postService.toggleLike(postId, this.currentUser.username);
      this.updateLocalPostLike(postId);
    }
  }

  isFollowingUser(username: string): boolean {
    return this.currentUser?.following?.includes(username) || false;
  }

  onToggleFollow(username: string, event: Event) {
    event.stopPropagation();
    if (this.currentUser) {
      this.authService.toggleFollow(username);
      this.currentUser = this.authService.getCurrentUser();
      // If we are on the profile of the user we just followed/unfollowed, update the UI
      if (this.profileUser && this.profileUser.username === username) {
        this.loadProfile(username);
      }
    }
  }

  updateLocalPostLike(postId: string) {
    // Hem userPosts hem likedPosts içinde güncelle
    const toggle = (list: Post[]) => {
      const post = list.find(p => p.id === postId);
      if (post && this.currentUser) {
        const idx = post.likes.indexOf(this.currentUser.username);
        if (idx > -1) post.likes.splice(idx, 1);
        else post.likes.push(this.currentUser.username);
      }
    };
    toggle(this.userPosts);
    toggle(this.likedPosts);
  }

  // Detay Modalı
  openPostDetail(post: Post) {
    this.selectedPost = post;
  }

  closePostDetail() {
    this.selectedPost = null;
    this.currentUser = this.authService.getCurrentUser(); // Refresh user state to update follow status
    // Modal kapanınca verileri tazele (yorum/like yapılmış olabilir)
    if (this.profileUser) this.loadProfile(this.profileUser.username);
  }

  // --- MENU ACTIONS (Edit/Delete) ---

  toggleMenu(postId: string, event: Event) {
    event.stopPropagation();
    if (this.openMenuId === postId) {
      this.openMenuId = null;
    } else {
      this.openMenuId = postId;
    }
  }

  closeMenu() {
    this.openMenuId = null;
  }

  // DELETE
  requestDeletePost(postId: string) {
    this.deletePostId = postId;
    this.openMenuId = null;
  }

  confirmDelete() {
    if (this.deletePostId) {
      this.postService.deletePost(this.deletePostId);
      if (this.profileUser) {
        this.loadProfile(this.profileUser.username);
      }
      this.deletePostId = null;
    }
  }

  cancelDelete() {
    this.deletePostId = null;
  }

  // EDIT
  onStartEdit(post: Post) {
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
      if (this.profileUser) {
        this.loadProfile(this.profileUser.username);
      }
    }
  }

  onCancelEdit() {
    this.editingPostId = null;
    this.editImageUrl = null;
  }

  removeEditImage() {
    this.editImageUrl = '';
  }

  // Followers/Following Modal Methods
  openFollowersList(type: 'followers' | 'following') {
    this.followersListType = type;
    this.showFollowersList = true;
  }

  closeFollowersList() {
    this.showFollowersList = false;
    // Refresh profile data when modal closes to reflect any follow/unfollow changes
    if (this.profileUser) {
      this.loadProfile(this.profileUser.username);
    }
  }
}
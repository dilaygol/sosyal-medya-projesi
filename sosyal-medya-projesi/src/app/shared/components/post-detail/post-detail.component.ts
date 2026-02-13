
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { TimeAgoPipe } from '../../pipes/time-ago.pipe';
import { Post, Comment } from '../../../core/models/post.model';
import { User } from '../../../core/models/user.model';
import { PostService } from '../../../core/services/post.service';
import { AuthService } from '../../../core/services/auth.service';
import { ConfirmationModalComponent } from '../confirmation-modal/confirmation-modal.component'; // Assuming this path

@Component({
    selector: 'app-post-detail',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, FormsModule, DatePipe, RouterModule, TimeAgoPipe, ConfirmationModalComponent],
    templateUrl: './post-detail.component.html',
    styleUrl: './post-detail.component.scss'
})
export class PostDetailComponent {
    @Input() post!: Post;
    @Output() close = new EventEmitter<void>();

    postService = inject(PostService);
    authService = inject(AuthService);
    fb = inject(FormBuilder);

    currentUser = this.authService.getCurrentUser();

    // Comment Pagination
    commentsPageSize = 10;
    currentCommentsPage = 1;

    ngOnInit() {
        console.log('Current User:', this.currentUser);
        console.log('Post Comments:', this.post.comments);
        this.currentCommentsPage = 1; // Reset pagination when post opens
    }

    commentForm: FormGroup = this.fb.group({
        text: ['', Validators.required]
    });

    isFollowing(username: string): boolean {
        return this.currentUser?.following?.includes(username) || false;
    }

    onToggleFollow(username: string) {
        if (this.currentUser) {
            this.authService.toggleFollow(username);
            this.currentUser = this.authService.getCurrentUser();
        }
    }

    get displayedComments(): Comment[] {
        const endIndex = this.currentCommentsPage * this.commentsPageSize;
        return this.post.comments.slice(0, endIndex);
    }

    loadMoreComments() {
        this.currentCommentsPage++;
    }

    hasMoreComments(): boolean {
        return this.displayedComments.length < this.post.comments.length;
    }

    onClose(event: Event) {
        // Overlay tıklanınca kapat, içerik tıklanınca kapatma
        if ((event.target as HTMLElement).classList.contains('overlay')) {
            this.close.emit();
        }
    }

    isLikedByMe(): boolean {
        return this.currentUser ? this.post.likes.includes(this.currentUser.username) : false;
    }

    onLike() {
        if (this.currentUser) {
            // Toggle like in service - it will update the post object directly
            this.postService.toggleLike(this.post.id, this.currentUser.username);
            // No need for manual update - service modifies the post object by reference
        }
    }

    onSubmitComment() {
        if (this.commentForm.valid && this.currentUser) {
            const newComment: Comment = {
                id: crypto.randomUUID(),
                authorUsername: this.currentUser.username,
                content: this.commentForm.value.text,
                date: new Date(),
                likes: []
            };
            // Add comment via service (service updates the post object by reference)
            this.postService.addComment(this.post.id, newComment);

            this.commentForm.reset();
        }
    }

    isCommentLikedByMe(comment: Comment): boolean {
        return this.currentUser ? (comment.likes || []).includes(this.currentUser.username) : false;
    }

    toggleCommentLike(comment: Comment) {
        if (this.currentUser) {
            // Toggle in service - it will update the comment object directly
            this.postService.toggleCommentLike(this.post.id, comment.id, this.currentUser.username);
            // No need for manual update - service modifies the comment by reference
        }
    }

    editingCommentId: string | null = null;
    editCommentContent: string = '';
    commentToDelete: any | null = null;
    openCommentMenuId: string | null = null; // Track which comment menu is open

    toggleCommentMenu(commentId: string, event: Event) {
        event.stopPropagation();
        if (this.openCommentMenuId === commentId) {
            this.openCommentMenuId = null;
        } else {
            this.openCommentMenuId = commentId;
        }
    }

    onDeleteComment(comment: Comment) {
        this.commentToDelete = comment;
        this.openCommentMenuId = null; // Close menu
    }

    confirmDeleteComment() {
        if (!this.commentToDelete) return;

        this.postService.deleteComment(this.post.id, this.commentToDelete.id);
        // Update local post object to reflect changes immediately
        this.post.comments = this.post.comments.filter((c: any) => c.id !== this.commentToDelete.id);
        this.commentToDelete = null;
    }

    cancelDeleteComment() {
        this.commentToDelete = null;
    }

    onStartEditComment(comment: Comment) {
        this.editingCommentId = comment.id;
        this.editCommentContent = comment.content;
        this.openCommentMenuId = null; // Close menu
    }

    onSaveEditComment(comment: Comment) {
        if (this.editCommentContent.trim()) {
            this.postService.updateComment(this.post.id, comment.id, this.editCommentContent);
            comment.content = this.editCommentContent;
            this.editingCommentId = null;
        }
    }

    onCancelEditComment() {
        this.editingCommentId = null;
    }
}

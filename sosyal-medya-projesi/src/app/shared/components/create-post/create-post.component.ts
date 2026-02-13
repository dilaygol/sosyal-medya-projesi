import { Component, EventEmitter, inject, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PostService } from '../../../core/services/post.service';
import { AuthService } from '../../../core/services/auth.service';
import { Post } from '../../../core/models/post.model';

@Component({
    selector: 'app-create-post',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './create-post.component.html',
    styleUrl: './create-post.component.scss'
})
export class CreatePostComponent {
    postService = inject(PostService);
    authService = inject(AuthService);
    fb = inject(FormBuilder);

    @Output() postCreated = new EventEmitter<void>();

    currentUser = this.authService.getCurrentUser();
    showImageUrlInput = false;

    postForm: FormGroup = this.fb.group({
        content: ['', [Validators.required, Validators.minLength(1)]],
        imageUrl: ['']
    });

    toggleImageInput() {
        this.showImageUrlInput = !this.showImageUrlInput;
    }

    removeImage() {
        this.postForm.get('imageUrl')?.setValue('');
        this.showImageUrlInput = false;
    }

    onSubmitPost() {
        // Refresh current user to ensure we have value
        this.currentUser = this.authService.getCurrentUser();

        if (this.postForm.valid && this.currentUser) {
            const newPost: Post = {
                id: crypto.randomUUID(),
                authorUsername: this.currentUser.username,
                content: this.postForm.value.content,
                imageUrl: this.postForm.value.imageUrl,
                likes: [],
                comments: [],
                creationDate: new Date()
            };
            this.postService.addPost(newPost);
            this.postForm.reset();
            this.showImageUrlInput = false;
            this.postCreated.emit();
        }
    }
}

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CreatePostComponent } from '../create-post/create-post.component';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [CommonModule, RouterModule, CreatePostComponent],
    templateUrl: './sidebar.component.html',
    styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
    currentUser = JSON.parse(localStorage.getItem('nexus_current_user') || 'null');
    isPostModalOpen = false;

    openPostModal() {
        this.isPostModalOpen = true;
    }

    closePostModal() {
        this.isPostModalOpen = false;
    }
}

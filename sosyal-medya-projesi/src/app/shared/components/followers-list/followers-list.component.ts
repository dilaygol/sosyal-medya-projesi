import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { User } from '../../../core/models/user.model';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';

@Component({
    selector: 'app-followers-list',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './followers-list.component.html',
    styleUrls: ['./followers-list.component.scss']
})
export class FollowersListComponent implements OnInit {
    @Input() userList: string[] = []; // Array of usernames
    @Input() listType: 'followers' | 'following' = 'followers';
    @Input() currentUser: User | null = null;
    @Output() close = new EventEmitter<void>();

    users: User[] = [];
    filteredUsers: User[] = [];
    displayedUsers: User[] = [];
    searchQuery: string = '';

    pageSize = 3;
    currentPage = 1;

    constructor(
        private authService: AuthService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.loadUsers();
    }

    loadUsers(): void {
        // Get full user details for each username
        this.users = this.userList
            .map(username => this.authService.getUserByUsername(username))
            .filter(user => user !== undefined) as User[];

        this.filteredUsers = [...this.users];
        this.updateDisplayedUsers();
    }

    onSearch(): void {
        const query = this.searchQuery.toLowerCase().trim();
        if (!query) {
            this.filteredUsers = [...this.users];
        } else {
            this.filteredUsers = this.users.filter(user =>
                user.username.toLowerCase().includes(query) ||
                user.fullName?.toLowerCase().includes(query)
            );
        }
        this.currentPage = 1;
        this.updateDisplayedUsers();
    }

    updateDisplayedUsers(): void {
        const endIndex = this.currentPage * this.pageSize;
        this.displayedUsers = this.filteredUsers.slice(0, endIndex);
    }

    loadMore(): void {
        this.currentPage++;
        this.updateDisplayedUsers();
    }

    hasMoreUsers(): boolean {
        return this.displayedUsers.length < this.filteredUsers.length;
    }

    getModalTitle(): string {
        return this.listType === 'followers' ? 'Followers' : 'Following';
    }

    isFollowingUser(username: string): boolean {
        if (!this.currentUser) return false;
        return this.currentUser.following?.includes(username) || false;
    }

    onToggleFollow(username: string, event: Event): void {
        event.stopPropagation();

        if (!this.currentUser || username === this.currentUser.username) return;

        this.authService.toggleFollow(username);

        // Update current user reference
        this.currentUser = this.authService.getCurrentUser();

        // Reload the user list to reflect changes
        this.loadUsers();
    }

    onUserClick(username: string): void {
        this.close.emit();
        this.router.navigate(['/profile', username]);
    }

    onClose(): void {
        this.close.emit();
    }

    onOverlayClick(event: Event): void {
        if (event.target === event.currentTarget) {
            this.onClose();
        }
    }
}

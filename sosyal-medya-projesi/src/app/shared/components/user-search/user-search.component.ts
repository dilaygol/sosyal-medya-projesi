import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../core/models/user.model';

@Component({
    selector: 'app-user-search',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './user-search.component.html',
    styleUrl: './user-search.component.scss'
})
export class UserSearchComponent {
    authService = inject(AuthService);

    searchQuery: string = '';
    allUsers: User[] = [];
    filteredUsers: User[] = [];
    displayedUsers: User[] = [];
    currentUser = this.authService.getCurrentUser();

    displayLimit = 5;
    showAll = false;

    ngOnInit() {
        this.allUsers = this.authService.getUsers();
    }

    onSearchChange() {
        const query = this.searchQuery.toLowerCase().trim();

        if (!query) {
            this.filteredUsers = [];
            this.displayedUsers = [];
            this.showAll = false;
            return;
        }

        this.filteredUsers = this.allUsers.filter(user =>
            user.username !== this.currentUser?.username && // Exclude current user
            (user.username.toLowerCase().includes(query) ||
                user.fullName?.toLowerCase().includes(query))
        );

        this.updateDisplayedUsers();
    }

    updateDisplayedUsers() {
        if (this.showAll) {
            this.displayedUsers = this.filteredUsers;
        } else {
            this.displayedUsers = this.filteredUsers.slice(0, this.displayLimit);
        }
    }

    toggleShowAll() {
        this.showAll = !this.showAll;
        this.updateDisplayedUsers();
    }

    hasMoreUsers(): boolean {
        return this.filteredUsers.length > this.displayLimit && !this.showAll;
    }
}

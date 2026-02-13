import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class DataInitService {
    private usersKey = 'nexus_users';
    private postsKey = 'nexus_posts';

    constructor() { }

    // LocalStorage boşsa test verileri ile doldur
    initializeTestData(): void {
        const usersExist = localStorage.getItem(this.usersKey);
        const postsExist = localStorage.getItem(this.postsKey);

        // Eğer veriler yoksa test verilerini ekle
        if (!usersExist || JSON.parse(usersExist).length === 0) {
            this.createTestUsers();
        }

        if (!postsExist || JSON.parse(postsExist).length === 0) {
            this.createTestPosts();
        }
    }

    private createTestUsers(): void {
        const testUsers = [
            {
                id: '1',
                username: 'alex_tech',
                email: 'alex@example.com',
                password: '123456',
                fullName: 'Alex Thompson',
                bio: 'Software developer | Tech enthusiast | Coffee lover ☕',
                profilePhotoUrl: 'https://i.pravatar.cc/150?img=12',
                bannerImage: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=800',
                creationDate: new Date('2024-01-15'),
                followers: ['sarah_designer', 'mike_dev'],
                following: ['sarah_designer', 'emily_writes']
            },
            {
                id: '2',
                username: 'sarah_designer',
                email: 'sarah@example.com',
                password: '123456',
                fullName: 'Sarah Johnson',
                bio: 'UI/UX Designer | Creating beautiful experiences 🎨',
                profilePhotoUrl: 'https://i.pravatar.cc/150?img=47',
                bannerImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800',
                creationDate: new Date('2024-02-01'),
                followers: ['alex_tech', 'emily_writes', 'mike_dev'],
                following: ['alex_tech', 'mike_dev']
            },
            {
                id: '3',
                username: 'mike_dev',
                email: 'mike@example.com',
                password: '123456',
                fullName: 'Mike Rodriguez',
                bio: 'Full Stack Developer | Open Source Contributor 💻',
                profilePhotoUrl: 'https://i.pravatar.cc/150?img=33',
                bannerImage: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800',
                creationDate: new Date('2024-01-20'),
                followers: ['alex_tech', 'sarah_designer'],
                following: ['alex_tech', 'sarah_designer', 'emily_writes']
            },
            {
                id: '4',
                username: 'emily_writes',
                email: 'emily@example.com',
                password: '123456',
                fullName: 'Emily Chen',
                bio: 'Technical Writer | Documentation enthusiast 📝',
                profilePhotoUrl: 'https://i.pravatar.cc/150?img=45',
                bannerImage: 'https://images.unsplash.com/photo-1557683304-673a23048d34?w=800',
                creationDate: new Date('2024-02-10'),
                followers: ['alex_tech', 'mike_dev', 'sarah_designer'],
                following: ['sarah_designer']
            },
            {
                id: '5',
                username: 'david_data',
                email: 'david@example.com',
                password: '123456',
                fullName: 'David Park',
                bio: 'Data Scientist | ML Engineer | AI Researcher 🤖',
                profilePhotoUrl: 'https://i.pravatar.cc/150?img=15',
                bannerImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800',
                creationDate: new Date('2024-01-25'),
                followers: [],
                following: ['alex_tech', 'mike_dev']
            }
        ];

        localStorage.setItem(this.usersKey, JSON.stringify(testUsers));
        console.log('✅ Test kullanıcıları oluşturuldu:', testUsers.length);
    }

    private createTestPosts(): void {
        const now = new Date();
        const testPosts = [
            {
                id: '1',
                authorUsername: 'alex_tech',
                content: 'Just finished building my first Angular application! The learning curve was steep but totally worth it. 🚀',
                imageUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600',
                creationDate: new Date(now.getTime() - 2 * 60 * 60 * 1000), // 2 saat önce
                likes: ['sarah_designer', 'mike_dev', 'emily_writes'],
                comments: [
                    {
                        id: 'c1',
                        authorUsername: 'sarah_designer',
                        content: 'Congrats! Your UI looks amazing! 🎉',
                        date: new Date(now.getTime() - 1 * 60 * 60 * 1000),
                        likes: ['alex_tech', 'mike_dev']
                    },
                    {
                        id: 'c2',
                        authorUsername: 'mike_dev',
                        content: 'Welcome to the Angular world! ',
                        date: new Date(now.getTime() - 30 * 60 * 1000),
                        likes: ['alex_tech']
                    }
                ]
            },
            {
                id: '2',
                authorUsername: 'sarah_designer',
                content: 'New design system coming soon! Been working on this for weeks. What do you think? 🎨',
                imageUrl: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=600',
                creationDate: new Date(now.getTime() - 5 * 60 * 60 * 1000), // 5 saat önce
                likes: ['alex_tech', 'emily_writes'],
                comments: [
                    {
                        id: 'c3',
                        authorUsername: 'alex_tech',
                        content: 'The color palette is absolutely stunning!',
                        date: new Date(now.getTime() - 4 * 60 * 60 * 1000),
                        likes: ['sarah_designer']
                    }
                ]
            },
            {
                id: '3',
                authorUsername: 'mike_dev',
                content: 'Pro tip: Always write clean, maintainable code. Your future self will thank you! 💡',
                creationDate: new Date(now.getTime() - 8 * 60 * 60 * 1000), // 8 saat önce
                likes: ['alex_tech', 'sarah_designer', 'david_data'],
                comments: []
            },
            {
                id: '4',
                authorUsername: 'emily_writes',
                content: 'Just published a comprehensive guide on API documentation best practices. Check it out! 📚',
                imageUrl: 'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=600',
                creationDate: new Date(now.getTime() - 12 * 60 * 60 * 1000), // 12 saat önce
                likes: ['mike_dev', 'david_data'],
                comments: [
                    {
                        id: 'c4',
                        authorUsername: 'mike_dev',
                        content: 'This is gold! Sharing with my team.',
                        date: new Date(now.getTime() - 10 * 60 * 60 * 1000),
                        likes: ['emily_writes']
                    }
                ]
            },
            {
                id: '5',
                authorUsername: 'david_data',
                content: 'Excited to share my latest ML model achieving 95% accuracy! Data science is amazing 🤖',
                imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600',
                creationDate: new Date(now.getTime() - 24 * 60 * 60 * 1000), // 1 gün önce
                likes: ['alex_tech'],
                comments: []
            },
            {
                id: '6',
                authorUsername: 'alex_tech',
                content: 'Coffee + Code = Perfect Morning ☕💻',
                creationDate: new Date(now.getTime() - 36 * 60 * 60 * 1000), // 1.5 gün önce
                likes: ['sarah_designer', 'mike_dev', 'emily_writes', 'david_data'],
                comments: [
                    {
                        id: 'c5',
                        authorUsername: 'sarah_designer',
                        content: 'Same here! Can\'t start without coffee ☕',
                        date: new Date(now.getTime() - 35 * 60 * 60 * 1000),
                        likes: ['alex_tech', 'mike_dev']
                    }
                ]
            },
            {
                id: '7',
                authorUsername: 'sarah_designer',
                content: 'Minimalism is not about having less. It\'s about making room for what matters. ✨',
                imageUrl: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=600',
                creationDate: new Date(now.getTime() - 48 * 60 * 60 * 1000), // 2 gün önce
                likes: ['alex_tech', 'emily_writes'],
                comments: []
            }
        ];

        localStorage.setItem(this.postsKey, JSON.stringify(testPosts));
        console.log('✅ Test gönderileri oluşturuldu:', testPosts.length);
    }
}

import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {
  fb = inject(FormBuilder);
  authService = inject(AuthService);
  router = inject(Router);

  showPassword = false; // Görünürlük durumu

  registerForm: FormGroup = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3), this.validateUsername.bind(this)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8), this.passwordStrengthValidator.bind(this)]]
  });

  validateUsername(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    const user = this.authService.getUserByUsername(control.value);
    return user ? { usernameTaken: true } : null;
  }

  passwordStrengthValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    const p = control.value;

    // Tüm 4 kriteri kontrol et
    const hasMinLength = p.length >= 8;
    const hasUpperAndLower = /[A-Z]/.test(p) && /[a-z]/.test(p);
    const hasNumber = /\d/.test(p);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(p);

    // Tüm kriterler sağlanmalı
    if (hasMinLength && hasUpperAndLower && hasNumber && hasSpecialChar) {
      return null; // Geçerli
    }

    return { passwordStrengthWeak: true }; // Tüm barlar dolmadı
  }

  errorMessage: string = '';
  successMessage: string = '';

  // Yeni Güç Skoru Hesaplama (0 ile 4 arası puan döner)
  get passwordStrengthScore(): number {
    const p = this.registerForm.get('password')?.value || '';
    let score = 0;

    if (!p) return 0;

    // 1. Kriter: En az 8 karakter
    if (p.length >= 8) score++;
    // 2. Kriter: Büyük VE Küçük harf
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) score++;
    // 3. Kriter: Rakam
    if (/\d/.test(p)) score++;
    // 4. Kriter: Özel Karakter
    if (/[!@#$%^&*(),.?":{}|<>]/.test(p)) score++;

    return score;
  }

  onSubmit() {
    // ... (Eski kodlar aynı kalacak)
    if (this.registerForm.valid) {
      // ...
      const { username, email, password } = this.registerForm.value;
      const newUser = {
        id: crypto.randomUUID(),
        username,
        email,
        password,
        creationDate: new Date(),
        followers: [], // Takipçi listesi boş başlar
        following: [], // Takip edilen listesi boş başlar
        bio: '',       // Biyografi boş başlar
        profileImage: '',
        bannerImage: ''
      };
      const isRegistered = this.authService.register(newUser);
      if (isRegistered) {
        this.successMessage = 'Hesap başarıyla oluşturuldu! Yönlendiriliyorsunuz...';
        setTimeout(() => this.router.navigate(['/login']), 2000);
      } else {
        this.errorMessage = 'Bu kullanıcı adı veya e-posta zaten kullanılıyor.';
      }
    } else {
      this.registerForm.markAllAsTouched();
    }
  }
}
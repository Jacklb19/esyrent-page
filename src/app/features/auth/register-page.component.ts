import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthStateService } from '../../core/auth/auth-state.service';
import { UserRole } from '../../core/models/user-role.model';

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;
  return password && confirmPassword && password !== confirmPassword ? { passwordMismatch: true } : null;
}

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register-page.component.html',
  styleUrl: './register-page.component.scss'
})
export class RegisterPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authState = inject(AuthStateService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly roles = [UserRole.Owner, UserRole.Tenant];
  protected readonly isSubmitting = signal(false);
  protected readonly successMessage = signal('');
  protected readonly errorMessage = signal('');

  protected readonly form = this.fb.group(
    {
      fullName: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(5)]),
      email: this.fb.nonNullable.control('', [Validators.required, Validators.email]),
      phone: this.fb.nonNullable.control('', [
        Validators.required,
        Validators.pattern(/^[0-9+\-\s]{7,20}$/)
      ]),
      role: this.fb.nonNullable.control<UserRole.Owner | UserRole.Tenant>(UserRole.Tenant, Validators.required),
      password: this.fb.nonNullable.control('', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)
      ]),
      confirmPassword: this.fb.nonNullable.control('', [Validators.required])
    },
    { validators: passwordsMatch }
  );

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { confirmPassword, ...payload } = this.form.getRawValue();
    void confirmPassword;
    this.errorMessage.set('');
    this.successMessage.set('');
    this.isSubmitting.set(true);

    this.authState
      .register(payload)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSubmitting.set(false))
      )
      .subscribe({
        next: () => {
          this.successMessage.set('Cuenta creada con exito. Ahora puedes iniciar sesion.');
          this.form.reset({
            fullName: '',
            email: '',
            phone: '',
            role: UserRole.Tenant,
            password: '',
            confirmPassword: ''
          });
          setTimeout(() => void this.router.navigate(['/login']), 900);
        },
        error: () => this.errorMessage.set('No fue posible crear la cuenta. Revisa los datos ingresados.')
      });
  }
}

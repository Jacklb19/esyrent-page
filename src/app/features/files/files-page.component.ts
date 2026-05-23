import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { FileItem } from '../../core/models/file.model';
import { FilesApiService } from '../../core/services/files-api.service';

@Component({
  selector: 'app-files-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './files-page.component.html',
  styleUrl: './files-page.component.scss'
})
export class FilesPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly filesApi = inject(FilesApiService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly files = signal<FileItem[]>([]);
  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly form = this.fb.nonNullable.group({
    propertyId: [0, [Validators.required, Validators.min(1)]]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage.set('');
    this.isLoading.set(true);

    this.filesApi
      .getFilesForProperty(this.form.getRawValue().propertyId)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({
        next: (items) => this.files.set(items),
        error: () => this.errorMessage.set('No fue posible consultar los archivos para esa propiedad.')
      });
  }
}

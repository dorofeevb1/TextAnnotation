import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { take } from 'rxjs';
import { ArticleService } from '../../services/article.service';

@Component({
  selector: 'app-article-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './article-form.component.html',
  styleUrl: './article-form.component.scss',
})
export class ArticleFormComponent implements OnInit {
  private destroyRef = inject(DestroyRef);

  form!: FormGroup;
  editingArticleId: string | null = null;

  constructor(
    private fb: FormBuilder,
    private articleService: ArticleService,
    private route: ActivatedRoute,
    private router: Router,
  ) {
    this.form = this.fb.nonNullable.group({
      title: ['', Validators.required],
      content: ['', Validators.required],
    });
  }

  get isEditMode(): boolean {
    return this.editingArticleId !== null;
  }

  ngOnInit(): void {
    this.editingArticleId = this.route.snapshot.paramMap.get('id');

    if (this.editingArticleId) {
      this.articleService
        .getById$(this.editingArticleId)
        .pipe(take(1), takeUntilDestroyed(this.destroyRef))
        .subscribe((article) => {
          if (article) {
            this.form.patchValue({ title: article.title, content: article.content });
          } else {
            this.router.navigate(['/']);
          }
        });
    }
  }

  save(): void {
    if (this.form.invalid) return;

    const { title, content } = this.form.getRawValue();

    if (this.editingArticleId) {
      this.articleService.update(this.editingArticleId, { title, content });
      this.router.navigate(['/', this.editingArticleId]);
    } else {
      const created = this.articleService.create({ title, content });
      this.router.navigate(['/', created.id]);
    }
  }

  goBack(): void {
    this.router.navigate(this.editingArticleId ? ['/', this.editingArticleId] : ['/']);
  }
}

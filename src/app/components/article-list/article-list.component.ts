import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AsyncPipe, DatePipe, SlicePipe } from '@angular/common';
import { ArticleService } from '../../services/article.service';
import { AnnotationService } from '../../services/annotation.service';

@Component({
  selector: 'app-article-list',
  standalone: true,
  imports: [RouterLink, AsyncPipe, DatePipe, SlicePipe],
  templateUrl: './article-list.component.html',
  styleUrl: './article-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleListComponent {
  private articleService = inject(ArticleService);
  private annotationService = inject(AnnotationService);

  articles$ = this.articleService.all$;

  deleteArticle(event: Event, articleId: string): void {
    event.stopPropagation();
    if (!confirm('Удалить статью?')) return;
    this.annotationService.removeAllForArticle(articleId);
    this.articleService.delete(articleId);
  }
}

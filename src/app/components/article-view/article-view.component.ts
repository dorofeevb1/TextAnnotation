import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SlicePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { ArticleService } from '../../services/article.service';
import { AnnotationService } from '../../services/annotation.service';
import { SelectionService } from '../../core/selection.service';
import { splitIntoSegments, TextSegment } from '../../core/text-segmenter';
import { Article } from '../../models/article.model';
import { Annotation } from '../../models/annotation.model';

@Component({
  selector: 'app-article-view',
  standalone: true,
  imports: [RouterLink, FormsModule, SlicePipe],
  templateUrl: './article-view.component.html',
  styleUrl: './article-view.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleViewComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private articleService = inject(ArticleService);
  private annotationService = inject(AnnotationService);
  private selectionService = inject(SelectionService);

  @ViewChild('textContainer') textContainer!: ElementRef<HTMLDivElement>;

  readonly colors = ['#f6c944', '#69b7f0', '#7ec88b', '#e57373', '#ba68c8', '#ff8a65'];

  article = signal<Article | null>(null);
  annotations = signal<Annotation[]>([]);
  segments = signal<TextSegment[]>([]);
  tooltipAnnotations = signal<Annotation[]>([]);

  tooltipX = 0;
  tooltipY = 0;

  selectedColor = this.colors[0];
  annotationNote = '';
  currentSelection: { start: number; end: number; selectedText: string } | null = null;

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => this.articleService.getById$(params.get('id')!)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((found) => {
        if (!found) {
          this.router.navigate(['/']);
          return;
        }
        this.article.set(found);
        this.loadAnnotations(found.id);
      });
  }

  handleTextSelection(): void {
    const result = this.selectionService.extractFrom(this.textContainer.nativeElement);
    if (!result) {
      this.resetAnnotationForm();
      return;
    }

    this.currentSelection = result;
    this.annotationNote = '';
  }

  addAnnotation(): void {
    const art = this.article();
    if (!art || !this.currentSelection || !this.annotationNote.trim()) return;

    this.annotationService.add({
      articleId: art.id,
      startOffset: this.currentSelection.start,
      endOffset: this.currentSelection.end,
      color: this.selectedColor,
      note: this.annotationNote.trim(),
    });

    this.selectionService.clearSelection();
    this.resetAnnotationForm();
  }

  resetAnnotationForm(): void {
    this.currentSelection = null;
    this.annotationNote = '';
  }

  deleteAnnotation(annotationId: string): void {
    this.annotationService.remove(annotationId);
  }

  showTooltip(event: MouseEvent, segment: TextSegment): void {
    if (!segment.annotations.length) return;
    this.tooltipAnnotations.set(segment.annotations);
    this.updateTooltipPosition(event);
  }

  moveTooltip(event: MouseEvent): void {
    if (!this.tooltipAnnotations().length) return;
    this.updateTooltipPosition(event);
  }

  hideTooltip(): void {
    this.tooltipAnnotations.set([]);
  }

  getSegmentStyles(segment: TextSegment): Record<string, string> {
    if (!segment.annotations.length) return {};
    const color = segment.annotations[segment.annotations.length - 1].color;
    return {
      'border-bottom': `2px solid ${color}`,
      'background-color': color + '33',
      cursor: 'help',
    };
  }

  private loadAnnotations(articleId: string): void {
    this.annotationService
      .getByArticleId$(articleId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((list) => {
        this.annotations.set(list);
        this.segments.set(splitIntoSegments(this.article()!.content, list));
      });
  }

  private updateTooltipPosition(event: MouseEvent): void {
    this.tooltipX = event.clientX + 14;
    this.tooltipY = event.clientY + 14;
  }
}

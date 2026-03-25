import { Injectable } from '@angular/core';
import { BehaviorSubject, map, Observable } from 'rxjs';
import { Annotation } from '../models/annotation.model';

const KEY = 'ta_annotations';

@Injectable({ providedIn: 'root' })
export class AnnotationService {
  private annotationsSubject = new BehaviorSubject<Annotation[]>(
    this.read(),
  );

  getByArticleId$(articleId: string): Observable<Annotation[]> {
    return this.annotationsSubject.pipe(
      map((all) => all.filter((a) => a.articleId === articleId)),
    );
  }

  add(data: Omit<Annotation, 'id'>): Annotation {
    const annotation: Annotation = { id: crypto.randomUUID(), ...data };
    this.flush([...this.annotationsSubject.value, annotation]);
    return annotation;
  }

  remove(id: string): void {
    this.flush(this.annotationsSubject.value.filter((a) => a.id !== id));
  }

  removeAllForArticle(articleId: string): void {
    this.flush(this.annotationsSubject.value.filter((a) => a.articleId !== articleId));
  }

  private flush(annotations: Annotation[]): void {
    localStorage.setItem(KEY, JSON.stringify(annotations));
    this.annotationsSubject.next(annotations);
  }

  private read(): Annotation[] {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '[]');
    } catch {
      return [];
    }
  }
}

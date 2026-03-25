import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { Article, ArticleDraft } from '../models/article.model';

const STORAGE_KEY = 'ta_articles';

@Injectable({ providedIn: 'root' })
export class ArticleService {
  private articles$ = new BehaviorSubject<Article[]>(this.loadFromStorage());

  readonly all$ = this.articles$.asObservable();

  getById$(id: string): Observable<Article | undefined> {
    return this.articles$.pipe(
      map((list) => list.find((a) => a.id === id)),
    );
  }

  create(draft: ArticleDraft): Article {
    const now = new Date().toISOString();
    const article: Article = {
      id: crypto.randomUUID(),
      ...draft,
      createdAt: now,
      updatedAt: now,
    };
    this.persist([...this.articles$.value, article]);
    return article;
  }

  update(id: string, changes: Partial<ArticleDraft>): void {
    const updated = this.articles$.value.map((a) =>
      a.id === id ? { ...a, ...changes, updatedAt: new Date().toISOString() } : a,
    );
    this.persist(updated);
  }

  delete(id: string): void {
    this.persist(this.articles$.value.filter((a) => a.id !== id));
  }

  private persist(articles: Article[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
    this.articles$.next(articles);
  }

  private loadFromStorage(): Article[] {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }
}

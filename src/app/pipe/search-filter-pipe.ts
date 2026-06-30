import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'searchFilter',
  standalone: true
})
export class SearchFilterPipe implements PipeTransform {
  transform(items: any[] | null, searchQuery: string): any[] {
    if (!items) return [];
    if (!searchQuery || searchQuery.trim() === '') return items;

    const query = searchQuery.toLowerCase().trim();

    return items.filter(item =>
      item.name?.toLowerCase().includes(query) ||
      item.brand?.toLowerCase().includes(query)
    );
  }
}
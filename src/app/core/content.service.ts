import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';

interface RenderedText {
  rendered: string;
}
interface FeaturedMedia {
  source_url: string;
}
export interface WpContent {
  id: number;
  slug: string;
  date: string;
  link: string;
  title: RenderedText;
  excerpt: RenderedText;
  content: RenderedText;
  _embedded?: { 'wp:featuredmedia'?: FeaturedMedia[] };
  image?: string;
}

export interface EpkasaProperty {
  _id: string;
  adTitle: string;
  urlTitle?: string;
  images?: Array<{ original?: string; thumbnail?: string; primary?: boolean }>;
  salePrice?: { currency?: string; price?: number };
  rentalPrice?: { currency?: string; price?: number };
  from?: { currency?: string; price?: number };
  stateOrProvince?: string;
  cityOrDelegation?: string;
  sectorOrNeighborhood?: string;
  generalDescription?: string;
  shortDescription?: string;
  rooms?: string;
  bathrooms?: string;
  parkingSlots?: string;
  category?: string;
  internalCode?: string;
}

export interface EpkasaNews {
  _id: string;
  title: string;
  description: string;
  img?: string;
  urlvideo?: string;
  creation_date: number;
}

@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly http = inject(HttpClient);
  private readonly api = 'https://eddypena.com.do/wp-json/wp/v2';
  private readonly epkasaApi = 'https://apirest.epkasa.com';
  private readonly epkasaImages =
    'https://allbuckets-1758819906869.sfo3.digitaloceanspaces.com/epkasa';

  opportunities() {
    return this.http
      .get<EpkasaProperty[]>(`${this.epkasaApi}/api/properties/recents`)
      .pipe(map((items) => items.slice(0, 8)));
  }

  propertyImage(property: EpkasaProperty) {
    const images = property.images || [];
    const image = images.find((item) => item.primary) || images[0];
    const path = image?.thumbnail || image?.original || '';
    const filename = path.split('?')[0].split('/').filter(Boolean).pop();
    return filename ? `${this.epkasaImages}/${filename}` : 'assets/hero-property.webp';
  }

  propertyUrl(property: EpkasaProperty) {
    const slug = property.urlTitle ? `${property.urlTitle}_ID.` : 'propiedad_ID.';
    return `https://epkasa.com/propiedad/${slug}${property._id}`;
  }

  propertyPrice(property: EpkasaProperty) {
    const value = property.from?.price
      ? { label: 'Desde', ...property.from }
      : property.salePrice?.price
        ? { label: 'Venta', ...property.salePrice }
        : property.rentalPrice?.price
          ? { label: 'Alquiler', ...property.rentalPrice }
          : undefined;
    if (!value?.price) return 'Consultar precio';
    return `${value.label}: ${value.currency || ''} ${new Intl.NumberFormat('en-US').format(value.price)}`;
  }

  propertyLocation(property: EpkasaProperty) {
    return [property.sectorOrNeighborhood, property.cityOrDelegation, property.stateOrProvince]
      .filter(Boolean)
      .map((value) => String(value).split('_').slice(1).join('_') || value)
      .join(', ');
  }

  propertyImages(property: EpkasaProperty) {
    return (property.images || []).map((image) => {
      const path = image.original || image.thumbnail || '';
      const filename = path.split('?')[0].split('/').filter(Boolean).pop();
      return filename ? `${this.epkasaImages}/${filename}` : 'assets/hero-property.webp';
    });
  }

  projects(limit = 100) {
    return this.http
      .get<EpkasaProperty[]>(`${this.epkasaApi}/api/properties/projects`)
      .pipe(map((items) => items.slice(0, limit)));
  }
  posts(limit = 100) {
    return this.http
      .get<EpkasaNews[]>(`${this.epkasaApi}/api/news`)
      .pipe(map((items) => items.slice(0, limit)));
  }
  project(id: string) {
    return this.http
      .get<EpkasaProperty[]>(`${this.epkasaApi}/api/properties/${id}`)
      .pipe(map((items) => items[0]));
  }
  post(id: string) {
    return this.http.get<EpkasaNews>(`${this.epkasaApi}/api/news/${id}`);
  }

  newsImage(post: EpkasaNews) {
    const filename = (post.img || '').split('?')[0].split('/').filter(Boolean).pop();
    return filename ? `${this.epkasaImages}/${filename}` : 'assets/hero-property.webp';
  }

  newsDate(post: EpkasaNews) {
    return new Intl.DateTimeFormat('es-DO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(post.creation_date));
  }

  plainText(html = '') {
    const element = document.createElement('div');
    element.innerHTML = html.replace(/\[\/?et_pb[^\]]*\]/g, ' ');
    return (element.textContent || '').replace(/\s+/g, ' ').trim();
  }

  private list(type: string, limit: number) {
    const params = new HttpParams().set('per_page', limit).set('_embed', '1');
    return this.http
      .get<WpContent[]>(`${this.api}/${type}`, { params })
      .pipe(map((items) => items.map((item) => this.withImage(item))));
  }

  private bySlug(type: string, slug: string, cleanProject: boolean) {
    const params = new HttpParams().set('slug', slug).set('_embed', '1');
    return this.http.get<WpContent[]>(`${this.api}/${type}`, { params }).pipe(
      map((items) => items[0]),
      map((item) => {
        const result = this.withImage(item);
        if (cleanProject && result?.content)
          result.content = { rendered: result.content.rendered.replace(/\[\/?et_pb[^\]]*\]/g, '') };
        return result;
      }),
    );
  }

  private withImage(item: WpContent) {
    return {
      ...item,
      image: item._embedded?.['wp:featuredmedia']?.[0]?.source_url || 'assets/hero-property.webp',
    };
  }
}

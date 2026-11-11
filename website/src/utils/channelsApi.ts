import { siteConfig } from "@/config/siteConfig";

const API_BASE_URL = siteConfig.apiUrl;

export interface XtreamCategory {
  category_id: string;
  category_name: string;
  parent_id?: number;
}

export interface XtreamStream {
  stream_id: number;
  name: string;
  stream_type?: string;
  stream_icon?: string;
  epg_channel_id?: string;
  added?: string;
  category_id: string;
  custom_sid?: string;
  tv_archive?: number;
  direct_source?: string;
  tv_archive_duration?: number;
  num?: number;
}

export async function fetchLiveCategories(): Promise<XtreamCategory[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/channels/categories`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return data;
      }
    }
  } catch {
    // API or network offline
  }
  return [];
}

export async function fetchLiveStreams(): Promise<XtreamStream[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/channels/streams`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return data;
      }
    }
  } catch {
    // API or network offline
  }
  return [];
}

export function getChannelLogoUrl(streamIcon?: string): string {
  if (!streamIcon || !streamIcon.trim()) return "";
  const icon = streamIcon.trim();

  // Relative path URL handling
  if (icon.startsWith("/images/")) return icon;
  if (!icon.startsWith("http://") && !icon.startsWith("https://")) return `/${icon}`;

  // External HTTP logo URLs route through backend proxy to avoid HTTP mixed-content blocking
  return `${API_BASE_URL}/channels/logo-proxy?url=${encodeURIComponent(icon)}`;
}
